-- Private creative moderation and first-party event foundation. Not yet wired
-- to delivery; do not expose this as an endpoint before authorization and QA.
create table public.ad_creatives (
 id uuid primary key default gen_random_uuid(), advertiser_id uuid not null references public.advertiser_profiles(id),
 status text not null default 'pending_review' check(status in ('pending_review','approved','rejected','paused','archived')),
 current_version integer not null default 1 check(current_version>0),
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz, rejection_reason text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id,advertiser_id)
);
create index ad_creatives_advertiser_idx on public.ad_creatives(advertiser_id,status);
create table public.ad_creative_versions (
 creative_id uuid not null references public.ad_creatives(id) on delete cascade, version integer not null check(version>0),
 private_asset_path text not null, destination_url text not null, display_name text not null,
 alt_text text not null, mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp')),
 width integer not null check(width>0), height integer not null check(height>0),
 created_at timestamptz not null default now(), primary key(creative_id,version)
);
create table public.ad_impressions (
 id uuid primary key default gen_random_uuid(), creative_id uuid not null, creative_version integer not null,
 advertiser_id uuid not null references public.advertiser_profiles(id),
 served_at timestamptz not null default now(), viewable_at timestamptz, clicked_at timestamptz,
 -- Only an opaque per-impression token; no IP, device fingerprint or user identifier.
 foreign key(creative_id,creative_version) references public.ad_creative_versions(creative_id,version),
 foreign key(creative_id,advertiser_id) references public.ad_creatives(id,advertiser_id),
 check(viewable_at is null or viewable_at>=served_at), check(clicked_at is null or clicked_at>=served_at)
);
create index ad_impressions_advertiser_time_idx on public.ad_impressions(advertiser_id,served_at);
alter table public.ad_creatives enable row level security;
alter table public.ad_creative_versions enable row level security;
alter table public.ad_impressions enable row level security;
revoke all on public.ad_creatives,public.ad_creative_versions,public.ad_impressions from public,anon,authenticated;
-- Owner can inspect moderation status; only the backend can write moderation or
-- raw ledger records. Raw impressions are not directly available to advertisers.
grant select on public.ad_creatives,public.ad_creative_versions to authenticated;
create policy creative_owner_read on public.ad_creatives for select to authenticated
 using(exists(select 1 from public.advertiser_profiles p where p.id=advertiser_id and p.user_id=(select auth.uid())) or (select private.is_admin()));
create policy creative_version_owner_read on public.ad_creative_versions for select to authenticated
 using(exists(select 1 from public.ad_creatives c join public.advertiser_profiles p on p.id=c.advertiser_id where c.id=creative_id and p.user_id=(select auth.uid())) or (select private.is_admin()));
