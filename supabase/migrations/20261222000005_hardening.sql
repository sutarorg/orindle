-- Production hardening. Forward-only: earlier migrations are unchanged.

---------------------------------------------------------------------------
-- 1. Least-privilege database roles
---------------------------------------------------------------------------
-- orindle_worker: the only role server-owned operations run as. No table access,
-- no BYPASSRLS; it can execute exactly the functions granted at the end of this file.
-- orindle_app: recommended DATABASE_URL principal. It holds nothing itself (noinherit)
-- and can only switch into the three roles. The owner enables login out of band.
do $$
begin
  if not exists(select 1 from pg_roles where rolname = 'orindle_worker') then
    create role orindle_worker nologin noinherit;
  end if;
  if not exists(select 1 from pg_roles where rolname = 'orindle_app') then
    create role orindle_app nologin noinherit;
  end if;
  execute format('grant orindle_worker to %I', current_user);
end $$;
grant anon, authenticated, orindle_worker to orindle_app;
grant usage on schema private to orindle_worker;

---------------------------------------------------------------------------
-- 2. Listing liveness: expiry applies immediately, not only when the job runs
---------------------------------------------------------------------------
alter table public.listings add constraint listings_published_has_expiry
  check (status <> 'published' or expires_at is not null) not valid;

drop policy listings_public on public.listings;
create policy listings_public on public.listings for select to anon, authenticated
  using (status = 'published' and coalesce(expires_at > now(), true) and private.is_active_user(owner_id));

create function private.is_live(p_listing uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.listings l where l.id = p_listing and l.status = 'published'
    and coalesce(l.expires_at > now(), true) and private.is_active_user(l.owner_id))
$$;

create function private.require_live_listing() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_live(new.listing_id) then raise exception 'ORD:not_found'; end if;
  return new;
end $$;
create trigger enquiries_live before insert on public.enquiries for each row execute function private.require_live_listing();
create trigger favourites_live before insert on public.favourites for each row execute function private.require_live_listing();
create trigger reports_live before insert on public.listing_reports for each row execute function private.require_live_listing();

create or replace function private.record_view(p_listing uuid, p_visitor text, p_viewer uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_live(p_listing) or exists(select 1 from public.listings where id = p_listing and owner_id = p_viewer) then return; end if;
  insert into private.view_dedupe(listing_id, day, visitor_hash) values (p_listing, current_date, p_visitor) on conflict do nothing;
  if found then
    insert into public.listing_view_daily(listing_id, day, views) values (p_listing, current_date, 1)
    on conflict (listing_id, day) do update set views = public.listing_view_daily.views + 1;
  end if;
end $$;

create or replace function private.reveal_contact(p_listing uuid, p_visitor text) returns table(phone text, show_call boolean, show_whatsapp boolean)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.limit_or_raise('reveal:' || p_visitor, 20, 3600);
  return query select c.phone, c.show_call, c.show_whatsapp from public.listings l
    join public.private_contacts c on c.user_id = l.owner_id
    where l.id = p_listing and private.is_live(l.id) and c.phone is not null and (c.show_call or c.show_whatsapp);
end $$;

-- A deactivated category stops new submissions but must not break existing pages.
drop policy categories_read on public.categories;
create policy categories_read on public.categories for select to anon, authenticated using (true);

---------------------------------------------------------------------------
-- 3. Approved policy versions and consent
---------------------------------------------------------------------------
-- Rows are inserted only by the database owner (supabase/scripts/approve-policy.sql).
create table public.policy_versions (
  version text primary key check (version !~* 'draft' and char_length(version) between 4 and 40),
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  effective_at timestamptz not null,
  approved_by text not null check (char_length(btrim(approved_by)) >= 3),
  created_at timestamptz not null default now()
);
alter table public.policy_versions enable row level security;
revoke all on public.policy_versions from anon, authenticated;
grant select on public.policy_versions to anon, authenticated;
create policy policy_versions_read on public.policy_versions for select to anon, authenticated using (true);

create function private.current_policy() returns text language sql stable security definer set search_path = '' as $$
  select version from public.policy_versions where effective_at <= now() order by effective_at desc, version desc limit 1
$$;

-- With no approved version (pre-launch) there is nothing to accept.
create function private.consent_current(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select private.current_policy() is null or exists(select 1 from public.consents
    where user_id = p and kind = 'terms_privacy_notice' and granted and version = private.current_policy())
$$;

create function public.my_consent_state() returns table(current_version text, accepted boolean)
language sql stable security definer set search_path = '' as $$
  select private.current_policy(), private.consent_current(auth.uid()) where auth.uid() is not null
$$;

create function public.accept_policy(p_version text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor();
begin
  if p_version is distinct from private.current_policy() or p_version is null then raise exception 'ORD:conflict'; end if;
  if not private.consent_current(v_uid) then
    insert into public.consents(user_id, kind, version, granted) values (v_uid, 'terms_privacy_notice', p_version, true);
  end if;
end $$;

create function private.require_consent() returns trigger language plpgsql security definer set search_path = '' as $$
declare v uuid := auth.uid();
begin
  if v is not null and not private.consent_current(v) then raise exception 'ORD:consent_required'; end if;
  return new;
end $$;
create trigger listings_consent before insert on public.listings for each row execute function private.require_consent();
create trigger listings_submit_consent before update of status on public.listings for each row
  when (new.status = 'pending_review' and old.status in ('draft','rejected','expired')) execute function private.require_consent();
create trigger enquiries_consent before insert on public.enquiries for each row execute function private.require_consent();

---------------------------------------------------------------------------
-- 4. Object deletion queue (orphan prevention with retry)
---------------------------------------------------------------------------
create table private.storage_deletions (
  path text primary key,
  not_before timestamptz not null default now(),
  attempts int not null default 0
);
alter table private.storage_deletions enable row level security;

create function private.queue_image_objects() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into private.storage_deletions(path) values (old.path), (old.thumb_path)
  on conflict (path) do update set not_before = now();
  return old;
end $$;
create trigger listing_images_cleanup after delete on public.listing_images for each row execute function private.queue_image_objects();

-- Called before bytes are written: if the upload never completes, the sweeper removes them.
create function private.reserve_upload(p_path text, p_thumb text) returns void language sql security definer set search_path = '' as $$
  insert into private.storage_deletions(path, not_before) values (p_path, now() + interval '1 hour'), (p_thumb, now() + interval '1 hour')
  on conflict (path) do nothing
$$;

create function private.release_upload(p_path text, p_thumb text) returns void language sql security definer set search_path = '' as $$
  update private.storage_deletions set not_before = now() where path in (p_path, p_thumb)
$$;

create function private.claim_deletions(p_limit int) returns table(path text) language sql security definer set search_path = '' as $$
  update private.storage_deletions d set attempts = d.attempts + 1, not_before = now() + make_interval(mins => least(5 * d.attempts + 5, 720))
  where d.path in (select s.path from private.storage_deletions s where s.not_before <= now()
      and not exists(select 1 from public.listing_images i where i.path = s.path or i.thumb_path = s.path)
    order by s.not_before limit p_limit for update skip locked)
  returning d.path
$$;

create function private.finish_deletions(p_paths text[]) returns void language sql security definer set search_path = '' as $$
  delete from private.storage_deletions where path = any(p_paths)
$$;

---------------------------------------------------------------------------
-- 5. Re-review: nothing a buyer sees changes without moderation
---------------------------------------------------------------------------
-- Bumps the version (so an in-flight approval of the old content conflicts) and unpublishes.
create function private.content_changed(p_listing uuid, p_actor uuid, p_why text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_from public.listing_status; v_to public.listing_status;
begin
  select status into v_from from public.listings where id = p_listing for update;
  v_to := case when v_from = 'published' then 'pending_review'::public.listing_status
    when v_from in ('paused','expired','rejected') then 'draft'::public.listing_status else v_from end;
  update public.listings set status = v_to, version = version + 1, updated_at = now(),
    submitted_at = case when v_to = 'pending_review' and v_from <> 'pending_review' then now() else submitted_at end
  where id = p_listing;
  if v_to <> v_from then
    insert into public.listing_events(listing_id, actor_id, from_status, to_status, reason) values (p_listing, p_actor, v_from, v_to, p_why);
  end if;
end $$;

create or replace function private.attach_image(p_user uuid, p_listing uuid, p_path text, p_thumb text, p_w int, p_h int, p_bytes int)
returns uuid language plpgsql security definer set search_path = '' as $$
declare l public.listings; v_pos int; v_id uuid;
begin
  if not private.is_active_user(p_user) then raise exception 'ORD:account_inactive'; end if;
  select * into l from public.listings where id = p_listing and owner_id = p_user for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if l.status in ('removed','sold','archived') then raise exception 'ORD:not_editable'; end if;
  if p_path not like p_user::text || '/' || p_listing::text || '/%' or p_thumb not like p_user::text || '/' || p_listing::text || '/%'
  then raise exception 'ORD:invalid_path'; end if;
  select count(*) into v_pos from public.listing_images where listing_id = p_listing;
  if v_pos >= 5 then raise exception 'ORD:photo_limit'; end if;
  insert into public.listing_images(listing_id, path, thumb_path, width, height, bytes, position)
  values (p_listing, p_path, p_thumb, p_w, p_h, p_bytes, v_pos) returning id into v_id;
  delete from private.storage_deletions where path in (p_path, p_thumb);
  perform private.content_changed(p_listing, p_user, 'photo added');
  return v_id;
end $$;

create or replace function public.remove_listing_image(p_image uuid) returns table(path text, thumb_path text)
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); i public.listing_images; l public.listings;
begin
  select * into i from public.listing_images where id = p_image;
  select * into l from public.listings where id = i.listing_id and owner_id = v_uid for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if l.status in ('removed','sold','archived') then raise exception 'ORD:not_editable'; end if;
  if l.status in ('published','pending_review') and l.category_slug not in ('jobs','tools-services')
     and (select count(*) from public.listing_images x where x.listing_id = l.id) = 1
  then raise exception 'ORD:photo_required'; end if;
  delete from public.listing_images x where x.id = p_image;
  set constraints public.listing_images_position_key deferred;
  update public.listing_images x set position = x.position - 1 where x.listing_id = i.listing_id and x.position > i.position;
  perform private.content_changed(l.id, v_uid, 'photo removed');
  return query select i.path, i.thumb_path;
end $$;

create or replace function public.make_cover_image(p_image uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); i public.listing_images;
begin
  select li.* into i from public.listing_images li join public.listings l on l.id = li.listing_id
   where li.id = p_image and l.owner_id = v_uid and l.status not in ('removed','sold','archived') for update of l;
  if not found then raise exception 'ORD:not_found'; end if;
  if i.position = 0 then return; end if;
  set constraints public.listing_images_position_key deferred;
  update public.listing_images x set position = case when x.id = p_image then 0 when x.position < i.position then x.position + 1 else x.position end
   where x.listing_id = i.listing_id;
  perform private.content_changed(i.listing_id, v_uid, 'cover photo changed');
end $$;

create or replace function private.assert_complete(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare l public.listings; c public.categories;
begin
  select * into l from public.listings where id = p_id;
  select * into c from public.categories where slug = l.category_slug;
  if not c.active then raise exception 'ORD:invalid_category'; end if;
  if char_length(l.title) < 5 or char_length(l.description) < 20 or l.city is null or l.state is null
     or (l.price_type <> 'on_request' and l.price_paise is null)
     or (c.condition_applicable and l.condition is null)
  then raise exception 'ORD:incomplete'; end if;
  if c.slug not in ('jobs','tools-services') and not exists(select 1 from public.listing_images where listing_id = p_id)
  then raise exception 'ORD:photo_required'; end if;
end $$;

create or replace function public.save_listing(p_id uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.actor();
  v_old public.listings;
  v_title text := btrim(coalesce(p->>'title',''));
  v_desc text := btrim(coalesce(p->>'description',''));
  v_cat text := p->>'category';
  v_city text := nullif(btrim(coalesce(p->>'city','')),'');
  v_locality text := nullif(btrim(coalesce(p->>'locality','')),'');
  v_state text := nullif(p->>'state','');
  v_pin text := nullif(p->>'pin_code','');
  v_cond text := nullif(p->>'condition','');
  v_id uuid := gen_random_uuid();
  v_type text := coalesce(p->>'price_type','fixed');
  v_price bigint := nullif(p->>'price_paise','')::bigint;
  v_status public.listing_status;
  v_content_changed boolean;
begin
  perform private.limit_or_raise('save:' || v_uid, 120, 3600);
  if not exists(select 1 from public.categories where slug = v_cat and active) then raise exception 'ORD:invalid_category'; end if;
  if v_type = 'on_request' then v_price := null; end if;

  if p_id is null then
    -- Serialise per owner so parallel requests cannot pass the draft ceiling.
    perform pg_advisory_xact_lock(hashtextextended('quota:' || v_uid::text, 0));
    if (select count(*) from public.listings where owner_id = v_uid and status = 'draft') >= 20 then raise exception 'ORD:too_many_drafts'; end if;
    insert into public.listings(id, owner_id, slug, title, description, category_slug, price_type, price_paise, condition, state, city, city_slug, locality, pin_code)
    values (v_id, v_uid, private.slugify(v_title) || '-' || substr(replace(v_id::text,'-',''),1,10), v_title, v_desc, v_cat, v_type, v_price,
      v_cond, v_state, v_city, case when v_city is null then null else private.slugify(v_city) end, v_locality, v_pin);
    perform private.log_listing(v_id, null, 'draft', null);
    return v_id;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('quota:' || v_uid::text, 0));
  select * into v_old from public.listings where id = p_id and owner_id = v_uid for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if v_old.status in ('removed','sold','archived') then raise exception 'ORD:not_editable'; end if;
  if (p->>'version') is not null and (p->>'version')::int <> v_old.version then raise exception 'ORD:conflict'; end if;

  v_content_changed := v_old.title <> v_title or v_old.description <> v_desc or v_old.category_slug <> v_cat
    or v_old.price_type <> v_type or v_old.price_paise is distinct from v_price
    or v_old.condition is distinct from v_cond or v_old.state is distinct from v_state
    or v_old.city is distinct from v_city or v_old.locality is distinct from v_locality or v_old.pin_code is distinct from v_pin;
  v_status := v_old.status;
  if v_content_changed and v_old.status = 'published' then v_status := 'pending_review';
  elsif v_content_changed and v_old.status in ('paused','expired','rejected') then v_status := 'draft';
  end if;

  update public.listings set title = v_title, description = v_desc, category_slug = v_cat, price_type = v_type, price_paise = v_price,
    condition = v_cond, state = v_state, city = v_city,
    city_slug = case when v_city is null then null else private.slugify(v_city) end,
    locality = v_locality, pin_code = v_pin,
    status = v_status, version = version + 1, updated_at = now(),
    submitted_at = case when v_status = 'pending_review' and v_old.status <> 'pending_review' then now() else submitted_at end
  where id = p_id;
  if v_status <> v_old.status then perform private.log_listing(p_id, v_old.status, v_status, 'content edited'); end if;
  if v_status in ('pending_review','published') then perform private.assert_complete(p_id); end if;
  return p_id;
end $$;

create or replace function public.listing_transition(p_id uuid, p_action text) returns public.listing_status
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); l public.listings; v_to public.listing_status;
begin
  perform private.limit_or_raise('transition:' || v_uid, 200, 3600);
  -- Lock order is always: owner quota lock, then listing row.
  perform pg_advisory_xact_lock(hashtextextended('quota:' || v_uid::text, 0));
  select * into l from public.listings where id = p_id and owner_id = v_uid for update;
  if not found then raise exception 'ORD:not_found'; end if;

  v_to := case
    when p_action = 'submit'   and l.status in ('draft','rejected') then 'pending_review'
    when p_action = 'withdraw' and l.status = 'pending_review' then 'draft'
    when p_action = 'pause'    and l.status = 'published' then 'paused'
    when p_action = 'resume'   and l.status = 'paused' and l.expires_at > now() then 'published'
    -- A pause that outlived the listing period goes back through review.
    when p_action = 'resume'   and l.status = 'paused' then 'pending_review'
    when p_action = 'renew'    and l.status = 'expired' then 'pending_review'
    when p_action = 'sold'     and l.status in ('published','paused') then 'sold'
    when p_action = 'archive'  and l.status not in ('removed','archived') then 'archived'
  end;
  if v_to is null then raise exception 'ORD:invalid_transition'; end if;

  if v_to in ('pending_review','published') then
    perform private.assert_complete(p_id);
    perform private.assert_quota(v_uid);
  end if;

  update public.listings set status = v_to, status_reason = null, version = version + 1, updated_at = now(),
    submitted_at = case when v_to = 'pending_review' then now() else submitted_at end
  where id = p_id;
  perform private.log_listing(p_id, l.status, v_to, null);
  return v_to;
end $$;

create or replace function public.admin_moderate(p_listing uuid, p_action text, p_reason text, p_version int) returns public.listing_status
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
  if v_to = 'published' then
    select (value #>> '{}')::int into v_days from public.platform_settings where key = 'listing_duration_days';
    if v_days is null then raise exception 'ORD:not_configured'; end if;
    if not private.is_active_user(v_owner) then raise exception 'ORD:account_inactive'; end if;
    perform private.assert_complete(p_listing);
  end if;
  update public.listings set status = v_to, status_reason = v_reason, version = version + 1, updated_at = now(),
    published_at = case when v_to = 'published' then coalesce(published_at, now()) else published_at end,
    -- Re-approving an edit does not extend an unexpired listing period.
    expires_at = case when v_to <> 'published' then expires_at when expires_at > now() then expires_at
      else now() + make_interval(days => v_days) end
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

---------------------------------------------------------------------------
-- 6. Staff: second factor is mandatory
---------------------------------------------------------------------------
create or replace function private.has_cap(p_cap text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal','') = 'aal2' and exists(
    select 1 from public.staff_members s join public.role_capabilities r on r.role = s.role
    where s.user_id = auth.uid() and s.active and r.capability = p_cap and private.is_active_user(s.user_id))
$$;

create or replace function private.require_cap(p_cap text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.actor();
begin
  if not exists(select 1 from public.staff_members s join public.role_capabilities r on r.role = s.role
    where s.user_id = v and s.active and r.capability = p_cap) then raise exception 'ORD:forbidden'; end if;
  if coalesce(auth.jwt()->>'aal','') <> 'aal2' then raise exception 'ORD:mfa_required'; end if;
  return v;
end $$;

create or replace function public.admin_set_setting(p_key text, p_value int, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text; v_before jsonb;
  v_max int := case p_key when 'listing_duration_days' then 365 when 'grievance_ack_hours' then 48
    when 'grievance_resolve_days' then 30 when 'contact_response_target' then 720 end;
begin
  perform private.require_cap('admin.settings.manage');
  v_reason := private.need_reason(p_reason);
  if v_max is null or (p_value is not null and p_value not between 1 and v_max) then raise exception 'ORD:invalid_value'; end if;
  select value into v_before from public.platform_settings where key = p_key;
  if p_value is null then delete from public.platform_settings where key = p_key;
  else
    insert into public.platform_settings(key, value, updated_by) values (p_key, to_jsonb(p_value), auth.uid())
    on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform private.audit('admin.settings.manage', 'setting.save', 'setting', p_key, v_reason, v_before, to_jsonb(p_value));
end $$;

create or replace function public.admin_upsert_category(p_slug text, p_name text, p_active boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text; v_before jsonb; v_live int;
begin
  perform private.require_cap('admin.categories.manage');
  v_reason := private.need_reason(p_reason);
  select to_jsonb(c) into v_before from public.categories c where slug = p_slug;
  select count(*) into v_live from public.listings where category_slug = p_slug and status in ('published','pending_review','paused');
  insert into public.categories(slug, name, active) values (p_slug, btrim(p_name), p_active)
  on conflict (slug) do update set name = excluded.name, active = excluded.active;
  perform private.audit('admin.categories.manage', 'category.save', 'category', p_slug, v_reason, v_before,
    jsonb_build_object('name', p_name, 'active', p_active, 'affected_listings', v_live));
end $$;

---------------------------------------------------------------------------
-- 7. Legal hold and account erasure
---------------------------------------------------------------------------
create table public.legal_holds (
  user_id uuid primary key references public.profiles(id),
  reason text not null,
  placed_by uuid not null,
  created_at timestamptz not null default now()
);
alter table public.legal_holds enable row level security;
revoke all on public.legal_holds from anon, authenticated;
grant select on public.legal_holds to authenticated;
insert into public.role_capabilities(role, capability) values
  ('administrator','admin.users.hold'), ('administrator','admin.users.erase');
create policy legal_holds_staff on public.legal_holds for select to authenticated using (private.has_cap('admin.users.hold'));

create function public.admin_set_legal_hold(p_user uuid, p_on boolean, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text;
begin
  perform private.require_cap('admin.users.hold');
  v_reason := private.need_reason(p_reason);
  if not exists(select 1 from public.profiles where id = p_user for update) then raise exception 'ORD:not_found'; end if;
  if p_on then insert into public.legal_holds(user_id, reason, placed_by) values (p_user, v_reason, auth.uid()) on conflict (user_id) do nothing;
  else delete from public.legal_holds where user_id = p_user; end if;
  perform private.audit('admin.users.hold', case when p_on then 'hold.place' else 'hold.release' end, 'user', p_user::text, v_reason, null, null);
end $$;

-- Anonymises personal data. Support records, audit entries and the payment ledger are kept:
-- their retention periods are a legal decision (see docs/repair/FINAL_OWNER_LEGAL_INTAKE.md).
create function public.admin_erase_account(p_user uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_reason text; v_email text;
begin
  perform private.require_cap('admin.users.erase');
  v_reason := private.need_reason(p_reason);
  if p_user = auth.uid() or exists(select 1 from public.staff_members where user_id = p_user) then raise exception 'ORD:forbidden'; end if;
  perform 1 from public.profiles where id = p_user for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if exists(select 1 from public.legal_holds where user_id = p_user) then raise exception 'ORD:legal_hold'; end if;
  if private.plan_for(p_user) = 'premium' then raise exception 'ORD:active_subscription'; end if;
  if not exists(select 1 from public.support_tickets where user_id = p_user and kind = 'privacy' and status in ('open','in_progress'))
  then raise exception 'ORD:no_request'; end if;
  select email into v_email from auth.users where id = p_user;

  delete from public.listing_images where listing_id in (select id from public.listings where owner_id = p_user);
  update public.listings set title = 'Removed listing', slug = 'removed-' || replace(id::text,'-',''), description = '', price_paise = null,
    price_type = 'on_request', locality = null, pin_code = null, city = null, city_slug = null, state = null, status_reason = null,
    status = 'archived', version = version + 1, updated_at = now() where owner_id = p_user;
  update public.enquiries set listing_title = 'Removed listing' where seller_id = p_user;
  update public.enquiries set message = '[erased on request]', reply_contact = '[erased]' where buyer_id = p_user;
  delete from public.favourites where user_id = p_user;
  update public.listing_reports set details = '' where reporter_id = p_user;
  update public.profiles set username = 'deleted-' || substr(replace(id::text,'-',''),1,20), display_name = '', bio = '', city = null, state = null,
    status = 'deactivated', updated_at = now() where id = p_user;
  update public.private_contacts set phone = null, show_call = false, show_whatsapp = false, enquiry_email = false, marketing_consent = false where user_id = p_user;
  update public.email_outbox set recipient = 'erased@invalid', payload = '{}', status = case when status in ('queued','sending') then 'dead' else status end
    where recipient = v_email;
  perform private.audit('admin.users.erase', 'user.erase', 'user', p_user::text, v_reason, null, null);
end $$;

---------------------------------------------------------------------------
-- 8. Email delivery: order-independent, negative states are sticky
---------------------------------------------------------------------------
create function private.delivery_rank(p text) returns int language sql immutable set search_path = '' as $$
  select case p when 'complained' then 4 when 'bounced' then 3 when 'delivered' then 2 when 'sent' then 1 else 0 end
$$;

create function private.event_status(p_type text) returns text language sql immutable set search_path = '' as $$
  select case p_type when 'email.delivered' then 'delivered' when 'email.bounced' then 'bounced' when 'email.failed' then 'bounced'
    when 'email.suppressed' then 'bounced' when 'email.complained' then 'complained' end
$$;

create function private.reconcile_email(p_provider_id text) returns void language sql security definer set search_path = '' as $$
  update public.email_outbox o set status = e.status, updated_at = now()
  from (select private.event_status(type) as status from private.email_events where provider_id = p_provider_id
        and private.event_status(type) is not null order by private.delivery_rank(private.event_status(type)) desc limit 1) e
  where o.provider_id = p_provider_id and private.delivery_rank(e.status) > private.delivery_rank(o.status)
$$;

create or replace function private.apply_email_event(p_event_id text, p_type text, p_provider_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into private.email_events(provider_event_id, type, provider_id) values (p_event_id, p_type, p_provider_id) on conflict do nothing;
  if not found then return false; end if;
  perform private.reconcile_email(p_provider_id);
  return true;
end $$;

create or replace function private.finish_outbox(p_id uuid, p_provider_id text, p_error text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_error text := coalesce(p_error, case when coalesce(p_provider_id,'') = '' then 'missing_provider_id' end);
begin
  update public.email_outbox set
    status = case when v_error is null then 'sent' when attempts >= 6 then 'dead' else 'queued' end,
    provider_id = coalesce(nullif(p_provider_id,''), provider_id), last_error = left(v_error, 300),
    next_attempt_at = now() + make_interval(mins => least(power(3, attempts)::int, 720)), updated_at = now()
  where id = p_id and status = 'sending';
  if found and v_error is null then perform private.reconcile_email(p_provider_id); end if;
end $$;

create or replace function private.claim_outbox(p_limit int) returns setof public.email_outbox
language plpgsql security definer set search_path = '' as $$
begin
  -- A message whose worker died on its last attempt is not retried for ever.
  update public.email_outbox set status = 'dead', last_error = 'attempts_exhausted', updated_at = now()
    where status = 'sending' and attempts >= 6 and next_attempt_at <= now();
  return query update public.email_outbox set status = 'sending', attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes', updated_at = now()
    where id in (select id from public.email_outbox where status in ('queued','sending') and next_attempt_at <= now()
      order by next_attempt_at limit p_limit for update skip locked)
    returning *;
end $$;

---------------------------------------------------------------------------
-- 9. Payments: entitlement is tied to the invoice that paid for it
---------------------------------------------------------------------------
-- No provider is enabled; this is the provider-neutral core and is not executable by the app.
alter table public.payment_ledger add column invoice_id text, add column period_end timestamptz;
create unique index payment_ledger_one_success on public.payment_ledger(provider, invoice_id) where kind = 'payment_succeeded';

drop function private.apply_payment_event(text,text,text,uuid,text,bigint,text,timestamptz,timestamptz);
create function private.apply_payment_event(p_provider text, p_event_id text, p_provider_sub text, p_user uuid, p_kind text,
  p_amount bigint, p_currency text, p_occurred timestamptz, p_period_end timestamptz, p_invoice text)
returns text language plpgsql security definer set search_path = '' as $$
declare s public.subscriptions; v_prior text; v_error text; v_stale boolean := false; v_paid bigint; v_refunded bigint; v_end timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_provider || ':' || p_event_id, 0));
  select status into v_prior from private.payment_events where provider = p_provider and provider_event_id = p_event_id;
  if v_prior in ('processed','ignored') then return 'duplicate'; end if;

  select * into s from public.subscriptions where provider = p_provider and provider_subscription_id = p_provider_sub for update;
  select coalesce(sum(amount_paise) filter (where kind = 'payment_succeeded'),0), coalesce(sum(amount_paise) filter (where kind = 'refund_succeeded'),0)
    into v_paid, v_refunded from public.payment_ledger where subscription_id = s.id and invoice_id = p_invoice;
  v_error := case
    when s.id is null then 'unknown_subscription'
    when s.user_id <> p_user then 'account_mismatch'
    when p_kind not in ('payment_succeeded','payment_failed','subscription_cancelled','refund_succeeded') then 'unknown_kind'
    when p_kind <> 'subscription_cancelled' and coalesce(p_invoice,'') = '' then 'missing_invoice'
    when p_kind in ('payment_succeeded','payment_failed') and (p_currency is distinct from 'INR' or p_amount is distinct from 49900) then 'amount_mismatch'
    when p_kind = 'payment_succeeded' and p_period_end is null then 'missing_period'
    when p_kind = 'payment_succeeded' and v_paid > 0 then 'duplicate_invoice'
    when p_kind = 'refund_succeeded' and v_paid = 0 then 'unknown_invoice'
    when p_kind = 'refund_succeeded' and (p_currency is distinct from 'INR' or p_amount is null or p_amount <= 0 or v_refunded + p_amount > v_paid) then 'amount_mismatch'
  end;
  if v_error is not null then
    insert into private.payment_events(provider, provider_event_id, status, error, occurred_at)
    values (p_provider, p_event_id, 'failed', v_error, p_occurred)
    on conflict (provider, provider_event_id) do update set error = excluded.error, received_at = now();
    return v_error;
  end if;

  if p_kind <> 'subscription_cancelled' then
    insert into public.payment_ledger(subscription_id, user_id, provider, provider_event_id, kind, amount_paise, currency, occurred_at, invoice_id, period_end)
    values (s.id, s.user_id, p_provider, p_event_id, p_kind, p_amount, p_currency, p_occurred, p_invoice, p_period_end);
  end if;

  if p_kind = 'refund_succeeded' then
    -- Only a fully refunded invoice loses its period; other paid periods stand.
    if v_refunded + p_amount >= v_paid then
      select max(x.period_end) into v_end from public.payment_ledger x where x.subscription_id = s.id and x.kind = 'payment_succeeded'
        and coalesce((select sum(r.amount_paise) from public.payment_ledger r where r.subscription_id = s.id and r.kind = 'refund_succeeded' and r.invoice_id = x.invoice_id),0) < x.amount_paise;
      update public.subscriptions set current_period_end = coalesce(v_end, now()),
        status = case when coalesce(v_end, now()) <= now() then 'expired' else status end where id = s.id;
    end if;
  else
    v_stale := s.last_event_at is not null and p_occurred < s.last_event_at;
    if p_kind = 'payment_succeeded' then
      -- A verified payment always grants its period, even when it arrives late.
      update public.subscriptions set current_period_end = greatest(current_period_end, p_period_end) where id = s.id;
    end if;
    if not v_stale then
      update public.subscriptions set last_event_at = p_occurred,
        status = case p_kind when 'payment_succeeded' then 'active' when 'payment_failed' then
          case when status in ('active','past_due') then 'past_due' when status in ('cancelled','expired') then status else 'pending' end else 'cancelled' end,
        cancel_at_period_end = case p_kind when 'subscription_cancelled' then true when 'payment_succeeded' then false else cancel_at_period_end end
      where id = s.id;
    elsif p_kind = 'payment_succeeded' then
      update public.subscriptions set status = 'active' where id = s.id and status in ('created','pending','expired');
    end if;
  end if;

  insert into private.payment_events(provider, provider_event_id, status, occurred_at)
  values (p_provider, p_event_id, case when v_stale and p_kind <> 'payment_succeeded' then 'ignored' else 'processed' end, p_occurred)
  on conflict (provider, provider_event_id) do update set status = excluded.status, error = null, received_at = now();
  return case when v_stale and p_kind <> 'payment_succeeded' then 'stale' else 'processed' end;
end $$;

---------------------------------------------------------------------------
-- 10. Scheduled worker record
---------------------------------------------------------------------------
create table public.worker_runs (
  job text primary key,
  last_started_at timestamptz not null,
  last_succeeded_at timestamptz,
  detail jsonb not null default '{}'
);
alter table public.worker_runs enable row level security;
revoke all on public.worker_runs from anon, authenticated;
grant select on public.worker_runs to authenticated;
create policy worker_runs_staff on public.worker_runs for select to authenticated using (private.has_cap('admin.health.read'));

-- A lease: a second scheduler call while one is running does nothing.
create function private.begin_run(p_job text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.worker_runs(job, last_started_at) values (p_job, now())
  on conflict (job) do update set last_started_at = now()
    where public.worker_runs.last_started_at < now() - interval '5 minutes'
       or public.worker_runs.last_succeeded_at >= public.worker_runs.last_started_at;
  return found;
end $$;

create function private.finish_run(p_job text, p_detail jsonb) returns void language sql security definer set search_path = '' as $$
  update public.worker_runs set last_succeeded_at = clock_timestamp(), detail = p_detail where job = p_job
$$;

---------------------------------------------------------------------------
-- Grants. New functions start with no grants; everything here is explicit.
---------------------------------------------------------------------------
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.my_consent_state(), public.accept_policy(text), public.admin_set_legal_hold(uuid,boolean,text),
  public.admin_erase_account(uuid,text) from public, anon, authenticated;
grant execute on function private.is_active_user(uuid), private.has_cap(text), private.plan_for(uuid) to anon, authenticated;
grant execute on function public.my_consent_state(), public.accept_policy(text), public.admin_set_legal_hold(uuid,boolean,text),
  public.admin_erase_account(uuid,text) to authenticated;
grant execute on all functions in schema private to service_role;
grant execute on function public.my_consent_state(), public.accept_policy(text), public.admin_set_legal_hold(uuid,boolean,text),
  public.admin_erase_account(uuid,text) to service_role;
grant all on public.policy_versions, public.legal_holds, public.worker_runs to service_role;
grant all on private.storage_deletions to service_role;

grant execute on function
  private.hit_rate_limit(text,int,int), private.attach_image(uuid,uuid,text,text,int,int,int),
  private.submit_ticket(text,uuid,text,text,text,text), private.record_view(uuid,text,uuid), private.reveal_contact(uuid,text),
  private.expire_listings(), private.claim_outbox(int), private.finish_outbox(uuid,text,text), private.apply_email_event(text,text,text),
  private.reserve_upload(text,text), private.release_upload(text,text), private.claim_deletions(int), private.finish_deletions(text[]),
  private.begin_run(text), private.finish_run(text,jsonb)
  to orindle_worker;

---------------------------------------------------------------------------
-- 11. Reads the app needs without table access
---------------------------------------------------------------------------
-- The only setting visitors may see. Null means no target has been approved.
create function public.contact_response_target() returns int language sql stable security definer set search_path = '' as $$
  select (value #>> '{}')::int from public.platform_settings where key = 'contact_response_target'
$$;

create function public.admin_health() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_cap('admin.health.read');
  return jsonb_build_object(
    'login_bypasses_rls', (select rolsuper or rolbypassrls from pg_catalog.pg_roles where rolname = session_user),
    'email_queued', (select count(*) from public.email_outbox where status = 'queued'),
    'email_dead', (select count(*) from public.email_outbox where status = 'dead'),
    'email_oldest_queued', (select min(created_at) from public.email_outbox where status = 'queued'),
    'deletions_stuck', (select count(*) from private.storage_deletions where attempts >= 6),
    'listing_duration_days', (select value from public.platform_settings where key = 'listing_duration_days'),
    'grievance_ack_hours', (select value from public.platform_settings where key = 'grievance_ack_hours'),
    'grievance_resolve_days', (select value from public.platform_settings where key = 'grievance_resolve_days'),
    'approved_policy', private.current_policy(),
    'worker_last_success', (select last_succeeded_at from public.worker_runs where job = 'maintenance'));
end $$;

revoke execute on function public.contact_response_target(), public.admin_health() from public, anon, authenticated;
grant execute on function public.contact_response_target() to anon, authenticated, service_role;
grant execute on function public.admin_health() to authenticated, service_role;

-- Aggregates only. Read as a function so roles with partial table access never see false zeros.
create function public.admin_overview() returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_cap('admin.overview.read');
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'published', (select count(*) from public.listings where status = 'published' and coalesce(expires_at > now(), true)),
    'pending', (select count(*) from public.listings where status = 'pending_review'),
    'reports', (select count(*) from public.listing_reports where status = 'open'),
    'tickets', (select count(*) from public.support_tickets where status in ('open','in_progress')),
    'subscriptions', (select count(*) from public.subscriptions where status = 'active'),
    'failed_email', (select count(*) from public.email_outbox where status in ('dead','bounced','complained')));
end $$;
revoke execute on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to authenticated, service_role;

-- Set-based: start from the few paid accounts and grants instead of testing every published listing.
create or replace function public.featured_listing_ids() returns setof uuid language sql stable security definer set search_path = '' as $$
  select x.id from (
    select l.id, l.owner_id from public.subscriptions s join public.listings l on l.owner_id = s.user_id
      where s.status in ('active','past_due','cancelled') and s.current_period_end > now() and l.status = 'published' and coalesce(l.expires_at > now(), true)
    union
    select l.id, l.owner_id from public.featured_grants g join public.listings l on l.id = g.listing_id
      where g.ends_at > now() and l.status = 'published' and coalesce(l.expires_at > now(), true)
  ) x where private.is_active_user(x.owner_id)
$$;
