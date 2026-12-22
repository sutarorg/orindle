-- Domain rules. Errors are raised as 'ORD:<code>' and mapped to user messages by the app.

create function private.uid_required() returns uuid language plpgsql stable set search_path = '' as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'ORD:unauthenticated'; end if;
  return v;
end $$;

create function private.is_active_user(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles where id = p
    and (status = 'active' or (status = 'suspended' and suspended_until is not null and suspended_until <= now())))
$$;

-- Caller must be a signed-in, verified, active account.
create function private.actor() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid := private.uid_required();
begin
  if not exists(select 1 from auth.users where id = v and email_confirmed_at is not null) then raise exception 'ORD:unverified'; end if;
  if not private.is_active_user(v) then raise exception 'ORD:account_inactive'; end if;
  return v;
end $$;

create function private.hit_rate_limit(p_key text, p_limit int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds); v_hits int;
begin
  insert into private.rate_limits(key, window_start) values (p_key, v_window)
  on conflict (key, window_start) do update set hits = private.rate_limits.hits + 1
  returning hits into v_hits;
  return v_hits <= p_limit;
end $$;

create function private.limit_or_raise(p_key text, p_limit int, p_seconds int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.hit_rate_limit(p_key, p_limit, p_seconds) then raise exception 'ORD:rate_limited'; end if;
end $$;

create function private.plan_for(p uuid) returns text language sql stable security definer set search_path = '' as $$
  select case when exists(select 1 from public.subscriptions s where s.user_id = p
    and s.status in ('active','past_due','cancelled') and s.current_period_end > now())
  then 'premium' else 'free' end
$$;

create function private.quota_for(p uuid) returns int language sql stable security definer set search_path = '' as $$
  select case private.plan_for(p) when 'premium' then 30 else 10 end
$$;

-- "Active" for quota purposes = pending_review + published. Caller holds the per-owner lock.
create function private.assert_quota(p uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('quota:' || p::text, 0));
  if (select count(*) from public.listings where owner_id = p and status in ('pending_review','published')) >= private.quota_for(p)
  then raise exception 'ORD:quota_exceeded'; end if;
end $$;

create function public.my_plan() returns table(plan text, quota int, active_count int)
language sql stable security definer set search_path = '' as $$
  select private.plan_for(auth.uid()), private.quota_for(auth.uid()),
    (select count(*)::int from public.listings where owner_id = auth.uid() and status in ('pending_review','published'))
  where auth.uid() is not null
$$;

create function private.log_listing(p_id uuid, p_from public.listing_status, p_to public.listing_status, p_reason text)
returns void language sql security definer set search_path = '' as $$
  insert into public.listing_events(listing_id, actor_id, from_status, to_status, reason)
  values (p_id, auth.uid(), p_from, p_to, p_reason)
$$;

create function private.slugify(p text) returns text language sql immutable set search_path = '' as $$
  select coalesce(nullif(trim(both '-' from left(regexp_replace(lower(p), '[^a-z0-9]+', '-', 'g'), 60)), ''), 'listing')
$$;

create function public.save_listing(p_id uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.actor();
  v_old public.listings;
  v_title text := btrim(coalesce(p->>'title',''));
  v_desc text := btrim(coalesce(p->>'description',''));
  v_cat text := p->>'category';
  v_city text := nullif(btrim(coalesce(p->>'city','')),'');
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
    if (select count(*) from public.listings where owner_id = v_uid and status = 'draft') >= 20 then raise exception 'ORD:too_many_drafts'; end if;
    insert into public.listings(id, owner_id, slug, title, description, category_slug, price_type, price_paise, condition, state, city, city_slug, locality, pin_code)
    values (v_id, v_uid, private.slugify(v_title) || '-' || substr(replace(v_id::text,'-',''),1,10), v_title, v_desc, v_cat, v_type, v_price,
      nullif(p->>'condition',''), nullif(p->>'state',''), v_city, case when v_city is null then null else private.slugify(v_city) end,
      nullif(btrim(coalesce(p->>'locality','')),''), nullif(p->>'pin_code',''));
    perform private.log_listing(v_id, null, 'draft', null);
    return v_id;
  end if;

  select * into v_old from public.listings where id = p_id and owner_id = v_uid for update;
  if not found then raise exception 'ORD:not_found'; end if;
  if v_old.status in ('removed','sold','archived') then raise exception 'ORD:not_editable'; end if;
  if (p->>'version') is not null and (p->>'version')::int <> v_old.version then raise exception 'ORD:conflict'; end if;

  v_content_changed := v_old.title <> v_title or v_old.description <> v_desc or v_old.category_slug <> v_cat
    or v_old.condition is distinct from nullif(p->>'condition','')
    or v_old.city is distinct from v_city or v_old.locality is distinct from nullif(btrim(coalesce(p->>'locality','')),'');
  v_status := v_old.status;
  -- Changed content is never public before review.
  if v_content_changed and v_old.status = 'published' then v_status := 'pending_review';
  elsif v_content_changed and v_old.status in ('paused','expired','rejected') then v_status := 'draft';
  end if;

  update public.listings set title = v_title, description = v_desc, category_slug = v_cat, price_type = v_type, price_paise = v_price,
    condition = nullif(p->>'condition',''), state = nullif(p->>'state',''), city = v_city,
    city_slug = case when v_city is null then null else private.slugify(v_city) end,
    locality = nullif(btrim(coalesce(p->>'locality','')),''), pin_code = nullif(p->>'pin_code',''),
    status = v_status, version = version + 1, updated_at = now(),
    submitted_at = case when v_status = 'pending_review' and v_old.status <> 'pending_review' then now() else submitted_at end
  where id = p_id;
  if v_status <> v_old.status then perform private.log_listing(p_id, v_old.status, v_status, 'content edited'); end if;
  if v_status in ('pending_review','published') then perform private.assert_complete(p_id); end if;
  return p_id;
end $$;

create function private.assert_complete(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare l public.listings; c public.categories;
begin
  select * into l from public.listings where id = p_id;
  select * into c from public.categories where slug = l.category_slug;
  if char_length(l.title) < 5 or char_length(l.description) < 20 or l.city is null or l.state is null
     or (l.price_type <> 'on_request' and l.price_paise is null)
     or (c.condition_applicable and l.condition is null)
  then raise exception 'ORD:incomplete'; end if;
  if c.slug not in ('jobs','tools-services') and not exists(select 1 from public.listing_images where listing_id = p_id)
  then raise exception 'ORD:photo_required'; end if;
end $$;

create function public.listing_transition(p_id uuid, p_action text) returns public.listing_status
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
    when p_action = 'resume'   and l.status = 'paused' then 'published'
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

-- Service only: the server has validated and re-encoded the bytes before calling this.
create function private.attach_image(p_user uuid, p_listing uuid, p_path text, p_thumb text, p_w int, p_h int, p_bytes int)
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
  -- A new photo is never public before review: paused or expired listings must be submitted again.
  if l.status in ('published','paused','expired') then
    update public.listings set status = case when l.status = 'published' then 'pending_review'::public.listing_status else 'draft' end,
      submitted_at = case when l.status = 'published' then now() else submitted_at end, version = version + 1, updated_at = now() where id = p_listing;
    insert into public.listing_events(listing_id, actor_id, from_status, to_status, reason)
    values (p_listing, p_user, l.status, case when l.status = 'published' then 'pending_review'::public.listing_status else 'draft' end, 'photo added');
  end if;
  return v_id;
end $$;

-- Returns storage paths so the server can delete the objects.
create function public.remove_listing_image(p_image uuid) returns table(path text, thumb_path text)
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
  return query select i.path, i.thumb_path;
end $$;

create function public.make_cover_image(p_image uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); i public.listing_images;
begin
  select li.* into i from public.listing_images li join public.listings l on l.id = li.listing_id
   where li.id = p_image and l.owner_id = v_uid and l.status not in ('removed','sold','archived') for update of l;
  if not found then raise exception 'ORD:not_found'; end if;
  set constraints public.listing_images_position_key deferred;
  update public.listing_images x set position = case when x.id = p_image then 0 when x.position < i.position then x.position + 1 else x.position end
   where x.listing_id = i.listing_id;
end $$;

create function public.set_favourite(p_listing uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor();
begin
  perform private.limit_or_raise('fav:' || v_uid, 300, 3600);
  if p_on then
    if not exists(select 1 from public.listings where id = p_listing and status = 'published' and private.is_active_user(owner_id))
    then raise exception 'ORD:not_found'; end if;
    insert into public.favourites(user_id, listing_id) values (v_uid, p_listing) on conflict do nothing;
  else
    delete from public.favourites where user_id = v_uid and listing_id = p_listing;
  end if;
end $$;

-- Saved items keep their title even after a listing stops being public.
create function public.my_favourites() returns table(listing_id uuid, title text, slug text, available boolean, saved_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select l.id, case when l.status = 'published' then l.title else 'Unavailable listing' end, l.slug,
    l.status = 'published' and private.is_active_user(l.owner_id), f.created_at
  from public.favourites f join public.listings l on l.id = f.listing_id
  where f.user_id = auth.uid() order by f.created_at desc limit 200
$$;

create function private.enqueue_email(p_template text, p_to text, p_payload jsonb, p_dedupe text) returns void
language sql security definer set search_path = '' as $$
  insert into public.email_outbox(template, recipient, payload, dedupe_key) values (p_template, p_to, p_payload, p_dedupe)
  on conflict (dedupe_key) do nothing
$$;

create function public.create_enquiry(p_listing uuid, p_message text, p_preference text, p_phone text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); l public.listings; v_contact text; v_id uuid; v_msg text := btrim(p_message); v_seller_email text;
begin
  select * into l from public.listings where id = p_listing and status = 'published';
  if not found or not private.is_active_user(l.owner_id) then raise exception 'ORD:not_found'; end if;
  if l.owner_id = v_uid then raise exception 'ORD:own_listing'; end if;
  perform private.limit_or_raise('enquiry:' || v_uid, 20, 86400);
  perform pg_advisory_xact_lock(hashtextextended('enquiry:' || v_uid::text || p_listing::text, 0));
  if exists(select 1 from public.enquiries where buyer_id = v_uid and listing_id = p_listing and created_at > now() - interval '24 hours')
  then raise exception 'ORD:duplicate'; end if;
  if p_preference = 'phone' then
    if p_phone is null or p_phone !~ '^\+91[6-9][0-9]{9}$' then raise exception 'ORD:invalid_phone'; end if;
    v_contact := p_phone;
  else
    select email into v_contact from auth.users where id = v_uid;
  end if;
  insert into public.enquiries(listing_id, listing_title, buyer_id, seller_id, message, reply_preference, reply_contact)
  values (p_listing, l.title, v_uid, l.owner_id, v_msg, p_preference, v_contact) returning id into v_id;
  select u.email into v_seller_email from auth.users u join public.private_contacts c on c.user_id = u.id
   where u.id = l.owner_id and c.enquiry_email;
  if v_seller_email is not null then
    perform private.enqueue_email('new_enquiry', v_seller_email, jsonb_build_object('listingTitle', l.title), 'enquiry:' || v_id);
  end if;
  return v_id;
end $$;

create function public.set_enquiry_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor();
begin
  if p_status not in ('read','replied','closed') then raise exception 'ORD:invalid_transition'; end if;
  update public.enquiries set status = p_status where id = p_id and seller_id = v_uid;
  if not found then raise exception 'ORD:not_found'; end if;
end $$;

create function public.report_listing(p_listing uuid, p_reason text, p_details text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor();
begin
  perform private.limit_or_raise('report:' || v_uid, 10, 86400);
  if not exists(select 1 from public.listings where id = p_listing and status = 'published' and owner_id <> v_uid) then raise exception 'ORD:not_found'; end if;
  insert into public.listing_reports(listing_id, reporter_id, reason, details) values (p_listing, v_uid, p_reason, btrim(coalesce(p_details,'')));
exception when unique_violation then raise exception 'ORD:duplicate';
end $$;

create function public.update_profile(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor(); v_phone text := nullif(p->>'phone','');
  v_call boolean := coalesce((p->>'show_call')::boolean, false); v_wa boolean := coalesce((p->>'show_whatsapp')::boolean, false);
  v_marketing boolean := coalesce((p->>'marketing_consent')::boolean, false); v_prev boolean;
begin
  perform private.limit_or_raise('profile:' || v_uid, 30, 3600);
  if lower(p->>'username') in ('admin','orindle','support','help','official','staff','moderator','root','system') then raise exception 'ORD:username_taken'; end if;
  if v_phone is null and (v_call or v_wa) then raise exception 'ORD:phone_required'; end if;
  begin
    update public.profiles set username = lower(p->>'username'), display_name = btrim(coalesce(p->>'display_name','')),
      bio = btrim(coalesce(p->>'bio','')), state = nullif(p->>'state',''), city = nullif(btrim(coalesce(p->>'city','')),''), updated_at = now()
    where id = v_uid;
  exception when unique_violation then raise exception 'ORD:username_taken';
  end;
  select marketing_consent into v_prev from public.private_contacts where user_id = v_uid;
  update public.private_contacts set phone = v_phone, show_call = v_call, show_whatsapp = v_wa,
    enquiry_email = coalesce((p->>'enquiry_email')::boolean, true), marketing_consent = v_marketing, updated_at = now()
  where user_id = v_uid;
  if v_prev is distinct from v_marketing then
    insert into public.consents(user_id, kind, version, granted) values (v_uid, 'marketing', '2026-12-22', v_marketing);
  end if;
end $$;

create function public.deactivate_account() returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := private.actor();
begin
  update public.listings set status = case when status = 'pending_review' then 'draft'::public.listing_status else 'paused' end, updated_at = now(), version = version + 1 where owner_id = v_uid and status in ('published','pending_review');
  update public.private_contacts set show_call = false, show_whatsapp = false, marketing_consent = false where user_id = v_uid;
  update public.profiles set status = 'deactivated', updated_at = now() where id = v_uid;
end $$;

create function private.new_reference() returns text language sql volatile set search_path = '' as $$
  select 'ORD-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))
$$;

-- Service only, so the server's per-IP limits cannot be bypassed through the Data API.
create function private.submit_ticket(p_kind text, p_user uuid, p_name text, p_email text, p_subject text, p_message text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_ref text := private.new_reference(); v_ack int; v_res int;
begin
  perform private.limit_or_raise('ticket:' || lower(p_email), 5, 3600);
  if p_kind = 'grievance' then
    select (value #>> '{}')::int into v_ack from public.platform_settings where key = 'grievance_ack_hours';
    select (value #>> '{}')::int into v_res from public.platform_settings where key = 'grievance_resolve_days';
  end if;
  insert into public.support_tickets(reference, kind, user_id, name, email, subject, message, ack_due_at, resolve_due_at)
  values (v_ref, p_kind, p_user, btrim(p_name), lower(btrim(p_email)), btrim(p_subject), btrim(p_message),
    now() + make_interval(hours => v_ack), now() + make_interval(days => v_res));
  -- The confirmation carries a copy of what was recorded.
  perform private.enqueue_email('ticket_received', lower(btrim(p_email)),
    jsonb_build_object('reference', v_ref, 'kind', p_kind, 'subject', btrim(p_subject), 'message', btrim(p_message)), 'ticket:' || v_ref);
  return v_ref;
end $$;

create function private.record_view(p_listing uuid, p_visitor text, p_viewer uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.listings where id = p_listing and status = 'published' and owner_id is distinct from p_viewer) then return; end if;
  insert into private.view_dedupe(listing_id, day, visitor_hash) values (p_listing, current_date, p_visitor) on conflict do nothing;
  if found then
    insert into public.listing_view_daily(listing_id, day, views) values (p_listing, current_date, 1)
    on conflict (listing_id, day) do update set views = public.listing_view_daily.views + 1;
  end if;
end $$;

-- Phone numbers leave the database only through this, one listing at a time.
create function private.reveal_contact(p_listing uuid, p_visitor text) returns table(phone text, show_call boolean, show_whatsapp boolean)
language plpgsql security definer set search_path = '' as $$
begin
  perform private.limit_or_raise('reveal:' || p_visitor, 20, 3600);
  return query select c.phone, c.show_call, c.show_whatsapp from public.listings l
    join public.private_contacts c on c.user_id = l.owner_id
    where l.id = p_listing and l.status = 'published' and private.is_active_user(l.owner_id)
      and c.phone is not null and (c.show_call or c.show_whatsapp);
end $$;

create function private.expire_listings() returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  with x as (update public.listings set status = 'expired', version = version + 1, updated_at = now()
    where status = 'published' and expires_at <= now() returning id)
  insert into public.listing_events(listing_id, from_status, to_status, reason) select id, 'published', 'expired', 'expiry' from x;
  get diagnostics n = row_count;
  delete from private.rate_limits where window_start < now() - interval '2 days';
  delete from private.view_dedupe where day < current_date - 2;
  return n;
end $$;

-- Email outbox worker (service only).
create function private.claim_outbox(p_limit int) returns setof public.email_outbox
language sql security definer set search_path = '' as $$
  update public.email_outbox set status = 'sending', attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes', updated_at = now()
  where id in (select id from public.email_outbox where status in ('queued','sending') and next_attempt_at <= now()
    order by next_attempt_at limit p_limit for update skip locked)
  returning *
$$;

create function private.finish_outbox(p_id uuid, p_provider_id text, p_error text) returns void
language sql security definer set search_path = '' as $$
  update public.email_outbox set
    status = case when p_error is null then 'sent' when attempts >= 6 then 'dead' else 'queued' end,
    provider_id = coalesce(p_provider_id, provider_id), last_error = left(p_error, 300),
    next_attempt_at = now() + make_interval(mins => least(power(3, attempts)::int, 720)), updated_at = now()
  where id = p_id and status = 'sending'
$$;

create function private.apply_email_event(p_event_id text, p_type text, p_provider_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into private.email_events(provider_event_id, type, provider_id) values (p_event_id, p_type, p_provider_id) on conflict do nothing;
  if not found then return false; end if;
  update public.email_outbox set updated_at = now(), status = case p_type
      when 'email.delivered' then case when status in ('bounced','complained') then status else 'delivered' end
      when 'email.bounced' then 'bounced' when 'email.complained' then 'complained' else status end
  where provider_id = p_provider_id;
  return true;
end $$;

/*
 Payment lifecycle (service only). The caller MUST have verified the provider signature.
 Idempotent per (provider, event id). A failed attempt is retryable. Older events never
 roll state backwards. Ledger rows are append-only.
*/
create function private.apply_payment_event(p_provider text, p_event_id text, p_provider_sub text, p_user uuid, p_kind text,
  p_amount bigint, p_currency text, p_occurred timestamptz, p_period_end timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare s public.subscriptions; v_prior text; v_error text; v_stale boolean;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_provider || ':' || p_event_id, 0));
  select status into v_prior from private.payment_events where provider = p_provider and provider_event_id = p_event_id;
  if v_prior in ('processed','ignored') then return 'duplicate'; end if;

  select * into s from public.subscriptions where provider = p_provider and provider_subscription_id = p_provider_sub for update;
  v_error := case
    when s.id is null then 'unknown_subscription'
    when s.user_id <> p_user then 'account_mismatch'
    when p_kind not in ('payment_succeeded','payment_failed','subscription_cancelled','refund_succeeded') then 'unknown_kind'
    when p_kind <> 'subscription_cancelled' and (p_currency <> 'INR' or p_amount <> 49900) then 'amount_mismatch'
    when p_kind = 'payment_succeeded' and p_period_end is null then 'missing_period'
  end;
  if v_error is not null then
    insert into private.payment_events(provider, provider_event_id, status, error, occurred_at)
    values (p_provider, p_event_id, 'failed', v_error, p_occurred)
    on conflict (provider, provider_event_id) do update set error = excluded.error, received_at = now();
    return v_error;
  end if;

  v_stale := s.last_event_at is not null and p_occurred < s.last_event_at;
  if p_kind <> 'subscription_cancelled' then
    insert into public.payment_ledger(subscription_id, user_id, provider, provider_event_id, kind, amount_paise, currency, occurred_at)
    values (s.id, s.user_id, p_provider, p_event_id, p_kind, p_amount, p_currency, p_occurred);
  end if;

  if p_kind = 'refund_succeeded' then
    update public.subscriptions set status = 'expired', current_period_end = least(current_period_end, now()),
      last_event_at = greatest(last_event_at, p_occurred) where id = s.id;
  elsif not v_stale then
    update public.subscriptions set last_event_at = p_occurred,
      status = case p_kind when 'payment_succeeded' then 'active' when 'payment_failed' then
        case when status in ('active','past_due') then 'past_due' when status in ('cancelled','expired') then status else 'pending' end else 'cancelled' end,
      current_period_end = case when p_kind = 'payment_succeeded' then greatest(current_period_end, p_period_end) else current_period_end end,
      cancel_at_period_end = case p_kind when 'subscription_cancelled' then true when 'payment_succeeded' then false else cancel_at_period_end end
    where id = s.id;
  end if;

  insert into private.payment_events(provider, provider_event_id, status, occurred_at)
  values (p_provider, p_event_id, case when v_stale and p_kind <> 'refund_succeeded' then 'ignored' else 'processed' end, p_occurred)
  on conflict (provider, provider_event_id) do update set status = excluded.status, error = null, received_at = now();
  return case when v_stale and p_kind <> 'refund_succeeded' then 'stale' else 'processed' end;
end $$;
