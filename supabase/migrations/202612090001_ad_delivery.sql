-- Orindle ad delivery: eligible-inventory listing, atomic serve ledger, idempotent
-- render/viewable/click/skip events, and advertiser-facing aggregates.
--
-- Only the privileged server (service_role) may select inventory or write ledger
-- rows. Readers never receive creative ids, advertiser ids or another advertiser's
-- destination URL — clicks resolve server-side from the stored approved URL.

alter table public.ad_creative_versions
  add column if not exists public_asset_path text;

alter table public.ad_impressions
  add column if not exists placement text not null default 'rail-left'
    check (placement in ('rail-left','rail-right','inline-article')),
  add column if not exists slot_index int not null default 0 check (slot_index >= 0),
  add column if not exists session_key text,
  add column if not exists skipped_at timestamptz,
  add column if not exists page_key text;

create index if not exists ad_impressions_window_idx
  on public.ad_impressions (served_at desc, advertiser_id);
create index if not exists ad_impressions_page_idx
  on public.ad_impressions (page_key);

-- Eligible inventory: active paid membership + approved creative + a public asset
-- that actually exists. `delivered` is the window impression count used by the
-- deficit rotation.
create or replace function public.ad_delivery_candidates(p_window_days int default 7)
returns table (
  creative_id uuid,
  advertiser_id uuid,
  public_asset_path text,
  destination_url text,
  alt_text text,
  width int,
  height int,
  delivered bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id,
         c.advertiser_id,
         v.public_asset_path,
         v.destination_url,
         v.alt_text,
         v.width,
         v.height,
         coalesce(i.delivered, 0)::bigint
  from public.ad_creatives c
  join public.ad_creative_versions v
    on v.creative_id = c.id and v.version = c.current_version
  join public.advertiser_profiles p
    on p.id = c.advertiser_id and p.status = 'active'
  join public.advertiser_memberships m
    on m.advertiser_id = c.advertiser_id and m.status = 'active'
  left join lateral (
    select count(*) as delivered
    from public.ad_impressions imp
    where imp.creative_id = c.id
      and imp.served_at >= now() - make_interval(days => greatest(p_window_days, 1))
  ) i on true
  where c.status = 'approved'
    and v.public_asset_path is not null
    and (m.period_end is null or m.period_end > now())
$$;

-- Atomically record one served impression. Re-validates eligibility so a stale
-- client can never cause delivery for a suspended membership or paused creative.
create or replace function public.record_ad_serve(
  p_creative_id uuid,
  p_placement text,
  p_slot_index int,
  p_session_key text,
  p_page_key text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare v_impression uuid; v_version int; v_advertiser uuid; v_eligible boolean;
begin
  if p_placement not in ('rail-left','rail-right','inline-article') then
    raise exception 'invalid placement';
  end if;
  if p_slot_index < 0 or p_slot_index > 9 then
    raise exception 'invalid slot';
  end if;

  select c.current_version, c.advertiser_id
    into v_version, v_advertiser
  from public.ad_creatives c
  join public.advertiser_profiles p
    on p.id = c.advertiser_id and p.status = 'active'
  join public.advertiser_memberships m
    on m.advertiser_id = c.advertiser_id and m.status = 'active'
  where c.id = p_creative_id and c.status = 'approved';

  if v_version is null then
    return null;
  end if;

  -- Never repeat an advertiser inside one rendered page.
  select not exists (
    select 1 from public.ad_impressions
    where page_key = p_page_key and advertiser_id = v_advertiser
  ) into v_eligible;
  if not v_eligible then
    return null;
  end if;

  insert into public.ad_impressions (
    creative_id, creative_version, advertiser_id, placement, slot_index,
    session_key, page_key
  ) values (
    p_creative_id, v_version, v_advertiser, p_placement, p_slot_index,
    left(p_session_key, 64), left(p_page_key, 64)
  )
  returning id into v_impression;

  return v_impression;
end
$$;

-- Idempotent event recording. Viewable/click/skip only ever move forward in time,
-- so duplicated beacons and out-of-order retries cannot inflate delivery.
create or replace function public.record_ad_event(p_impression_id uuid, p_event text)
returns table (destination_url text)
language plpgsql
security definer
set search_path = ''
as $$
declare v_row public.ad_impressions%rowtype; v_url text;
begin
  select * into v_row from public.ad_impressions where id = p_impression_id;
  if not found then
    return;
  end if;

  if p_event = 'viewable' then
    update public.ad_impressions
      set viewable_at = coalesce(viewable_at, now())
      where id = p_impression_id;
  elsif p_event = 'skip' then
    update public.ad_impressions
      set skipped_at = coalesce(skipped_at, now())
      where id = p_impression_id;
  elsif p_event = 'click' then
    update public.ad_impressions
      set clicked_at = coalesce(clicked_at, now())
      where id = p_impression_id;
    select v.destination_url into v_url
    from public.ad_creative_versions v
    where v.creative_id = v_row.creative_id
      and v.version = v_row.creative_version;
    return query select v_url;
  else
    raise exception 'invalid event';
  end if;
end
$$;

revoke all on function public.ad_delivery_candidates(int) from public, anon, authenticated;
revoke all on function public.record_ad_serve(uuid,text,int,text,text) from public, anon, authenticated;
revoke all on function public.record_ad_event(uuid,text) from public, anon, authenticated;
grant execute on function public.ad_delivery_candidates(int) to service_role;
grant execute on function public.record_ad_serve(uuid,text,int,text,text) to service_role;
grant execute on function public.record_ad_event(uuid,text) to service_role;

-- Advertiser-facing aggregate. Served = rendered, viewable = 50% for 1s,
-- clicked = redirect followed, skipped = transition dismissed. Raw rows stay
-- server-only.
create or replace view public.advertiser_daily_stats
with (security_invoker = true) as
select i.advertiser_id,
       date_trunc('day', i.served_at) as day,
       i.placement,
       count(*)::bigint as served,
       count(i.viewable_at)::bigint as viewable,
       count(i.clicked_at)::bigint as clicked,
       count(i.skipped_at)::bigint as skipped
from public.ad_impressions i
group by i.advertiser_id, date_trunc('day', i.served_at), i.placement;

-- Reports are rendered by the server-side advertiser service, which filters by
-- the authenticated advertiser's id. The raw ledger is never exposed to clients.
revoke all on public.advertiser_daily_stats from public, anon, authenticated;
