-- Staff operations, row level security and grants.

create function private.has_cap(p_cap text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.staff_members s join public.role_capabilities r on r.role = s.role
    where s.user_id = auth.uid() and s.active and r.capability = p_cap and private.is_active_user(s.user_id))
$$;

create function public.my_capabilities() returns setof text language sql stable security definer set search_path = '' as $$
  select r.capability from public.staff_members s join public.role_capabilities r on r.role = s.role
  where s.user_id = auth.uid() and s.active and private.is_active_user(s.user_id)
$$;

create function private.require_cap(p_cap text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.actor();
begin
  if not private.has_cap(p_cap) then raise exception 'ORD:forbidden'; end if;
  -- Set app.require_aal2 = 'on' (database setting) to demand a second factor for staff writes.
  if current_setting('app.require_aal2', true) = 'on' and coalesce(auth.jwt()->>'aal','') <> 'aal2' then raise exception 'ORD:mfa_required'; end if;
  return v;
end $$;

create function private.audit(p_cap text, p_action text, p_type text, p_id text, p_reason text, p_before jsonb, p_after jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log(actor_id, capability, action, entity_type, entity_id, reason, before, after, request_id)
  values (auth.uid(), p_cap, p_action, p_type, p_id, p_reason, p_before, p_after, nullif(current_setting('app.request_id', true), ''))
$$;

create function private.need_reason(p text) returns text language plpgsql immutable set search_path = '' as $$
begin
  if char_length(btrim(coalesce(p,''))) < 5 then raise exception 'ORD:reason_required'; end if;
  return left(btrim(p), 500);
end $$;

create function public.admin_moderate(p_listing uuid, p_action text, p_reason text, p_version int) returns public.listing_status
language plpgsql security definer set search_path = '' as $$
declare v_cap text := case p_action when 'approve' then 'admin.listings.review' when 'reject' then 'admin.listings.review'
    when 'remove' then 'admin.listings.remove' when 'reinstate' then 'admin.listings.restore' end;
  l public.listings; v_to public.listing_status; v_reason text; v_days int; v_email text; v_owner uuid;
begin
  if v_cap is null then raise exception 'ORD:invalid_transition'; end if;
  perform private.require_cap(v_cap);
  v_reason := case when p_action = 'approve' then nullif(btrim(coalesce(p_reason,'')),'') else private.need_reason(p_reason) end;
  select owner_id into v_owner from public.listings where id = p_listing;
  if v_owner is null then raise exception 'ORD:not_found'; end if;
  if v_owner = auth.uid() then raise exception 'ORD:forbidden'; end if;
  perform pg_advisory_xact_lock(hashtextextended('quota:' || v_owner::text, 0));
  select * into l from public.listings where id = p_listing for update;
  if l.version <> p_version then raise exception 'ORD:conflict'; end if;
  v_to := case
    when p_action = 'approve' and l.status = 'pending_review' then 'published'
    when p_action = 'reject' and l.status = 'pending_review' then 'rejected'
    when p_action = 'remove' and l.status in ('published','paused','pending_review') then 'removed'
    when p_action = 'reinstate' and l.status = 'removed' then 'draft'
  end;
  if v_to is null then raise exception 'ORD:invalid_transition'; end if;
  select (value #>> '{}')::int into v_days from public.platform_settings where key = 'listing_duration_days';
  update public.listings set status = v_to, status_reason = v_reason, version = version + 1, updated_at = now(),
    published_at = case when v_to = 'published' then coalesce(published_at, now()) else published_at end,
    expires_at = case when v_to = 'published' then now() + make_interval(days => v_days) else expires_at end
  where id = p_listing;
  perform private.log_listing(p_listing, l.status, v_to, v_reason);
  perform private.audit(v_cap, 'listing.' || p_action, 'listing', p_listing::text, v_reason,
    jsonb_build_object('status', l.status), jsonb_build_object('status', v_to));
  select email into v_email from auth.users where id = l.owner_id;
  if v_email is not null then
    perform private.enqueue_email('listing_decision', v_email,
      jsonb_build_object('title', l.title, 'status', v_to, 'reason', v_reason), 'decision:' || p_listing || ':' || (l.version + 1));
  end if;
  return v_to;
end $$;

create function public.admin_resolve_report(p_id uuid, p_outcome text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text;
begin
  perform private.require_cap('admin.reports.resolve');
  if p_outcome not in ('actioned','dismissed') then raise exception 'ORD:invalid_transition'; end if;
  v_reason := private.need_reason(p_reason);
  update public.listing_reports set status = p_outcome, resolution = v_reason, resolved_by = auth.uid(), resolved_at = now()
   where id = p_id and status = 'open';
  if not found then raise exception 'ORD:not_found'; end if;
  perform private.audit('admin.reports.resolve', 'report.' || p_outcome, 'report', p_id::text, v_reason, null, null);
end $$;

create function public.admin_set_user_status(p_user uuid, p_status text, p_reason text, p_until timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
declare v_cap text := case when p_status = 'suspended' then 'admin.users.suspend' else 'admin.users.reactivate' end; v_reason text; v_before text;
begin
  perform private.require_cap(v_cap);
  if p_status not in ('active','suspended') then raise exception 'ORD:invalid_transition'; end if;
  if p_user = auth.uid() or exists(select 1 from public.staff_members where user_id = p_user) then raise exception 'ORD:forbidden'; end if;
  v_reason := private.need_reason(p_reason);
  select status into v_before from public.profiles where id = p_user for update;
  if not found then raise exception 'ORD:not_found'; end if;
  update public.profiles set status = p_status, suspended_until = case when p_status = 'suspended' then p_until end, updated_at = now() where id = p_user;
  if p_status = 'suspended' then
    update public.listings set status = case when status = 'pending_review' then 'draft'::public.listing_status else 'paused' end,
      version = version + 1, updated_at = now() where owner_id = p_user and status in ('published','pending_review');
  end if;
  perform private.audit(v_cap, 'user.' || p_status, 'user', p_user::text, v_reason, jsonb_build_object('status', v_before), jsonb_build_object('status', p_status, 'until', p_until));
end $$;

create function public.admin_log_user_view(p_user uuid) returns table(email text, phone text)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_cap('admin.users.read');
  perform private.audit('admin.users.read', 'user.view', 'user', p_user::text, null, null, null);
  return query select u.email::text, c.phone from auth.users u left join public.private_contacts c on c.user_id = u.id where u.id = p_user;
end $$;

create function public.admin_update_ticket(p_id uuid, p_status text, p_note text, p_reply boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t public.support_tickets; v_note text := nullif(btrim(coalesce(p_note,'')),''); v_note_id bigint;
begin
  perform private.require_cap('admin.support.respond');
  if p_status not in ('open','in_progress','resolved','closed') then raise exception 'ORD:invalid_transition'; end if;
  select * into t from public.support_tickets where id = p_id for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if p_status in ('resolved','closed') and v_note is null and t.resolved_at is null then raise exception 'ORD:reason_required'; end if;
  if v_note is not null then
    insert into public.ticket_notes(ticket_id, staff_id, body, is_reply) values (p_id, auth.uid(), v_note, coalesce(p_reply,false)) returning id into v_note_id;
    if p_reply then
      perform private.enqueue_email('ticket_reply', t.email, jsonb_build_object('reference', t.reference, 'body', v_note), 'reply:' || v_note_id);
    end if;
  end if;
  update public.support_tickets set status = p_status, assigned_to = auth.uid(), acknowledged_at = coalesce(acknowledged_at, now()),
    resolved_at = case when p_status in ('resolved','closed') then coalesce(resolved_at, now()) end where id = p_id;
  perform private.audit('admin.support.respond', 'ticket.update', 'ticket', p_id::text, null,
    jsonb_build_object('status', t.status), jsonb_build_object('status', p_status, 'replied', coalesce(p_reply,false)));
end $$;

create function public.admin_upsert_category(p_slug text, p_name text, p_active boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text; v_before jsonb;
begin
  perform private.require_cap('admin.categories.manage');
  v_reason := private.need_reason(p_reason);
  select to_jsonb(c) into v_before from public.categories c where slug = p_slug;
  insert into public.categories(slug, name, active) values (p_slug, btrim(p_name), p_active)
  on conflict (slug) do update set name = excluded.name, active = excluded.active;
  perform private.audit('admin.categories.manage', 'category.save', 'category', p_slug, v_reason, v_before, jsonb_build_object('name', p_name, 'active', p_active));
end $$;

create function public.admin_set_setting(p_key text, p_value int, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text; v_before jsonb;
begin
  perform private.require_cap('admin.settings.manage');
  v_reason := private.need_reason(p_reason);
  if p_value is not null and p_value not between 1 and 3650 then raise exception 'ORD:invalid_value'; end if;
  select value into v_before from public.platform_settings where key = p_key;
  if p_value is null then delete from public.platform_settings where key = p_key;
  else
    insert into public.platform_settings(key, value, updated_by) values (p_key, to_jsonb(p_value), auth.uid())
    on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform private.audit('admin.settings.manage', 'setting.save', 'setting', p_key, v_reason, v_before, to_jsonb(p_value));
end $$;

create function public.admin_retry_email(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text;
begin
  perform private.require_cap('admin.contact.retry-delivery');
  v_reason := private.need_reason(p_reason);
  update public.email_outbox set status = 'queued', attempts = 0, next_attempt_at = now(), updated_at = now() where id = p_id and status in ('dead','queued');
  if not found then raise exception 'ORD:invalid_transition'; end if;
  perform private.audit('admin.contact.retry-delivery', 'email.retry', 'email', p_id::text, v_reason, null, null);
end $$;

create function public.admin_set_featured(p_listing uuid, p_days int, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text;
begin
  perform private.require_cap('admin.featured.manage');
  v_reason := private.need_reason(p_reason);
  if p_days = 0 then delete from public.featured_grants where listing_id = p_listing;
  else
    if p_days not between 1 and 90 or not exists(select 1 from public.listings where id = p_listing and status = 'published') then raise exception 'ORD:invalid_value'; end if;
    insert into public.featured_grants(listing_id, ends_at, reason, granted_by) values (p_listing, now() + make_interval(days => p_days), v_reason, auth.uid())
    on conflict (listing_id) do update set ends_at = excluded.ends_at, reason = excluded.reason, granted_by = excluded.granted_by;
  end if;
  perform private.audit('admin.featured.manage', 'featured.set', 'listing', p_listing::text, v_reason, null, jsonb_build_object('days', p_days));
end $$;

-- Sponsored placement ids: Premium entitlement or a current staff grant. Exposes no billing data.
create function public.featured_listing_ids() returns setof uuid language sql stable security definer set search_path = '' as $$
  select l.id from public.listings l where l.status = 'published' and private.is_active_user(l.owner_id)
    and (private.plan_for(l.owner_id) = 'premium' or exists(select 1 from public.featured_grants g where g.listing_id = l.id and g.ends_at > now()))
$$;

-- Safe public projection. No email, phone, status reason or preferences.
create view public.public_profiles as
  select p.id, p.username, p.display_name, p.bio, p.city, p.state, p.created_at, private.plan_for(p.id) = 'premium' as storefront
  from public.profiles p where private.is_active_user(p.id);

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname in ('public','private') loop
    execute format('alter table %I.%I enable row level security', (select schemaname from pg_tables where tablename = t and schemaname in ('public','private')), t);
  end loop;
end $$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all tables in schema private from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema private to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all tables in schema private to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
grant execute on all functions in schema private to service_role;

-- Policy helpers (boolean only) must be executable by the querying role.
grant execute on function private.is_active_user(uuid), private.has_cap(text), private.plan_for(uuid) to anon, authenticated;

grant select on public.categories, public.public_profiles to anon, authenticated;
grant select on public.listings, public.listing_images to anon, authenticated;
grant select on public.profiles, public.private_contacts, public.consents, public.staff_members, public.role_capabilities,
  public.listing_events, public.favourites, public.enquiries, public.listing_reports, public.listing_view_daily, public.featured_grants,
  public.support_tickets, public.ticket_notes, public.email_outbox, public.subscriptions, public.payment_ledger, public.audit_log,
  public.platform_settings to authenticated;

grant execute on function public.featured_listing_ids() to anon, authenticated;
grant execute on function public.my_plan(), public.my_capabilities(), public.my_favourites(), public.save_listing(uuid,jsonb),
  public.listing_transition(uuid,text), public.remove_listing_image(uuid), public.make_cover_image(uuid), public.set_favourite(uuid,boolean),
  public.create_enquiry(uuid,text,text,text), public.set_enquiry_status(uuid,text), public.report_listing(uuid,text,text),
  public.update_profile(jsonb), public.deactivate_account(), public.admin_moderate(uuid,text,text,int),
  public.admin_resolve_report(uuid,text,text), public.admin_set_user_status(uuid,text,text,timestamptz), public.admin_log_user_view(uuid),
  public.admin_update_ticket(uuid,text,text,boolean), public.admin_upsert_category(text,text,boolean,text),
  public.admin_set_setting(text,int,text), public.admin_retry_email(uuid,text), public.admin_set_featured(uuid,int,text)
  to authenticated;

create policy categories_read on public.categories for select to anon, authenticated using (active or private.has_cap('admin.categories.read'));

create policy listings_public on public.listings for select to anon, authenticated
  using (status = 'published' and private.is_active_user(owner_id));
create policy listings_owner on public.listings for select to authenticated using (owner_id = auth.uid());
create policy listings_staff on public.listings for select to authenticated using (private.has_cap('admin.listings.read'));
-- Visibility follows the parent listing's own policies.
create policy images_follow_listing on public.listing_images for select to anon, authenticated
  using (exists(select 1 from public.listings l where l.id = listing_id));

create policy profiles_own on public.profiles for select to authenticated using (id = auth.uid() or private.has_cap('admin.users.read'));
create policy contacts_own on public.private_contacts for select to authenticated using (user_id = auth.uid());
create policy consents_own on public.consents for select to authenticated using (user_id = auth.uid());
create policy staff_self on public.staff_members for select to authenticated using (user_id = auth.uid() or private.has_cap('admin.users.read'));
create policy caps_staff on public.role_capabilities for select to authenticated using (exists(select 1 from public.staff_members s where s.user_id = auth.uid()));
create policy events_visible on public.listing_events for select to authenticated
  using (private.has_cap('admin.listings.read') or exists(select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()));
create policy favourites_own on public.favourites for select to authenticated using (user_id = auth.uid());
create policy enquiries_party on public.enquiries for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid());
create policy reports_own_or_staff on public.listing_reports for select to authenticated using (reporter_id = auth.uid() or private.has_cap('admin.reports.read'));
create policy views_owner on public.listing_view_daily for select to authenticated
  using (private.plan_for(auth.uid()) = 'premium' and exists(select 1 from public.listings l where l.id = listing_id and l.owner_id = auth.uid()));
create policy featured_staff on public.featured_grants for select to authenticated using (private.has_cap('admin.featured.read'));
create policy tickets_own_or_staff on public.support_tickets for select to authenticated using (
  user_id = auth.uid() or private.has_cap('admin.support.read') or (kind = 'contact' and private.has_cap('admin.contact.read')));
create policy notes_staff on public.ticket_notes for select to authenticated using (private.has_cap('admin.support.read'));
create policy outbox_staff on public.email_outbox for select to authenticated using (private.has_cap('admin.contact.read'));
create policy subs_own_or_staff on public.subscriptions for select to authenticated using (user_id = auth.uid() or private.has_cap('admin.subscriptions.read'));
create policy ledger_own_or_staff on public.payment_ledger for select to authenticated using (user_id = auth.uid() or private.has_cap('admin.payments.read'));
create policy audit_staff on public.audit_log for select to authenticated using (private.has_cap('admin.audit.read'));
create policy settings_staff on public.platform_settings for select to authenticated using (private.has_cap('admin.settings.read'));
