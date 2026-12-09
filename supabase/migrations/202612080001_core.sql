-- Core foundation only. Requires Supabase Auth and service-role execution.
-- Do not deploy until full Stage 4 migration, security and integration QA is complete.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','advertiser')),
  created_at timestamptz not null default now(),
  primary key(user_id,role)
);
alter table public.user_roles enable row level security;
revoke all on public.user_roles from public, anon, authenticated;
grant select on public.user_roles to authenticated;
create policy own_role_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

-- Trusted helper avoids policy recursion. Only identity from verified JWT context is used.
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.user_roles where user_id = (select auth.uid()) and role = 'admin');
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, avatar_path text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, update on public.profiles to authenticated;
create policy profile_read on public.profiles for select to authenticated using (id=(select auth.uid()) or (select private.is_admin()));
create policy profile_update on public.profiles for update to authenticated using (id=(select auth.uid()) or (select private.is_admin())) with check (id=(select auth.uid()) or (select private.is_admin()));

create table public.advertiser_profiles (
 id uuid primary key default gen_random_uuid(), user_id uuid not null unique references auth.users(id) on delete cascade,
 company_name text not null, website_url text not null, description text not null, industry text not null,
 contact_name text not null, contact_email text not null, country_code text not null, public_label text,
 status text not null default 'pending' check(status in ('pending','active','suspended')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.advertiser_profiles enable row level security;
revoke all on public.advertiser_profiles from public, anon, authenticated;
-- Status cannot be written by an advertiser; bootstrap/creation is a privileged server action.
grant select on public.advertiser_profiles to authenticated;
grant update(company_name,website_url,description,industry,contact_name,contact_email,country_code,public_label) on public.advertiser_profiles to authenticated;
create policy advertiser_read on public.advertiser_profiles for select to authenticated using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy advertiser_update on public.advertiser_profiles for update to authenticated using(user_id=(select auth.uid()) or (select private.is_admin())) with check(user_id=(select auth.uid()) or (select private.is_admin()));

create table public.categories (
 id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
 description text not null, seo_title text, seo_description text, sort_order int not null default 0,
 is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
insert into public.categories(name,slug,description,sort_order) values
 ('AI & Technology','ai-technology','Artificial intelligence and technology developments.',1),
 ('Software & Productivity','software-productivity','Software and approaches to productive work.',2),
 ('Entrepreneurship & Making Money','entrepreneurship','Building businesses and making a living.',3),
 ('Marketing & E-commerce','marketing-ecommerce','Marketing and commerce in a digital economy.',4),
 ('Future of Work & Digital Economy','future-of-work','Changes to work and the digital economy.',5);
alter table public.categories enable row level security;
revoke all on public.categories from public, anon, authenticated;
grant select on public.categories to anon, authenticated;
create policy category_public_read on public.categories for select to anon, authenticated using(is_active);

create table public.articles (
 id uuid primary key default gen_random_uuid(), title text not null, slug text not null unique,
 excerpt text not null, content_markdown text not null, category_id uuid not null references public.categories(id),
 status text not null default 'draft' check(status in ('draft','needs_review','approved','published','archived')),
 byline text not null default 'Orindle Editorial Team' check(byline='Orindle Editorial Team'),
 featured_image_path text, featured_image_alt text, featured_image_caption text, featured_image_credit text,
 meta_title text, meta_description text, canonical_url text, og_title text, og_description text, og_image_path text,
 primary_keyword text, secondary_keywords text[] not null default '{}', search_intent text, editorial_angle text,
 schema_type text not null default 'Article' check(schema_type in ('Article','BlogPosting','NewsArticle')),
 event_occurred_at timestamptz, first_published_at timestamptz, published_at timestamptz, materially_updated_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 reading_time_minutes integer check(reading_time_minutes>0), is_featured boolean not null default false,
 check(status <> 'published' or (published_at is not null and first_published_at is not null))
);
create index articles_published_idx on public.articles(status,published_at desc);
create index articles_category_idx on public.articles(category_id,status,published_at desc);
alter table public.articles enable row level security;
revoke all on public.articles from public, anon, authenticated;
-- Public clients get only public-safe columns, not internal keywords and planning data.
grant select(id,title,slug,excerpt,content_markdown,category_id,status,byline,featured_image_path,featured_image_alt,featured_image_caption,featured_image_credit,meta_title,meta_description,canonical_url,og_title,og_description,og_image_path,schema_type,event_occurred_at,first_published_at,published_at,materially_updated_at,created_at,updated_at,reading_time_minutes,is_featured) on public.articles to anon,authenticated;
create policy article_public_read on public.articles for select to anon,authenticated using(status='published' and published_at<=now());

create table public.advertising_settings (
 id boolean primary key default true check(id), capacity integer not null default 20 check(capacity>0),
 monthly_price_cents integer not null default 9900 check(monthly_price_cents>0), currency text not null default 'USD' check(currency='USD'), updated_at timestamptz not null default now()
);
insert into public.advertising_settings(id) values(true);
alter table public.advertising_settings enable row level security;
revoke all on public.advertising_settings from public, anon, authenticated;

create table public.advertiser_memberships (
 id uuid primary key default gen_random_uuid(), advertiser_id uuid not null references public.advertiser_profiles(id),
 dodo_customer_id text, dodo_subscription_id text unique, amount_cents integer not null check(amount_cents>0), currency text not null check(currency='USD'),
 status text not null check(status in ('active','past_due','on_hold','paused','canceled','expired','failed')),
 period_start timestamptz, period_end timestamptz, cancel_at_period_end boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index memberships_one_active on public.advertiser_memberships(advertiser_id) where status='active';
create index memberships_status_idx on public.advertiser_memberships(status,advertiser_id);
alter table public.advertiser_memberships enable row level security;
revoke all on public.advertiser_memberships from public, anon, authenticated;
grant select(id,advertiser_id,amount_cents,currency,status,period_start,period_end,cancel_at_period_end,created_at,updated_at) on public.advertiser_memberships to authenticated;
create policy membership_owner_read on public.advertiser_memberships for select to authenticated using(exists(select 1 from public.advertiser_profiles p where p.id=advertiser_id and p.user_id=(select auth.uid())) or (select private.is_admin()));

create table public.capacity_reservations (
 id uuid primary key default gen_random_uuid(), advertiser_id uuid not null references public.advertiser_profiles(id),
 idempotency_key uuid not null unique, status text not null default 'pending' check(status in ('pending','converted','expired','released')),
 expires_at timestamptz not null, created_at timestamptz not null default now(), converted_at timestamptz
);
create unique index reservations_one_pending on public.capacity_reservations(advertiser_id) where status='pending';
create index reservations_expiry_idx on public.capacity_reservations(status,expires_at);
alter table public.capacity_reservations enable row level security;
revoke all on public.capacity_reservations from public, anon, authenticated;

-- Callable only by server service_role, never directly by a client. Caller must
-- authorize ownership and use server-generated idempotency keys before execution.
create function public.reserve_ad_capacity(p_advertiser_id uuid,p_key uuid,p_ttl_seconds integer default 900)
returns table(outcome text,reservation_id uuid,expires_at timestamptz)
language plpgsql security definer set search_path='' as $$
declare v_cap integer; v_active integer; v_pending integer; v_existing public.capacity_reservations%rowtype; v_id uuid; v_expires timestamptz;
begin
 if p_ttl_seconds < 60 or p_ttl_seconds > 1800 then raise exception 'invalid reservation duration'; end if;
 select capacity into v_cap from public.advertising_settings where id=true for update;
 if v_cap is null then raise exception 'capacity configuration missing'; end if;
 update public.capacity_reservations set status='expired' where status='pending' and capacity_reservations.expires_at<=now();
 select * into v_existing from public.capacity_reservations where idempotency_key=p_key;
 if found then
   if v_existing.advertiser_id<>p_advertiser_id then raise exception 'invalid idempotency key'; end if;
   return query select v_existing.status,v_existing.id,v_existing.expires_at; return;
 end if;
 if exists(select 1 from public.advertiser_memberships where advertiser_id=p_advertiser_id and status='active') then return query select 'already_active'::text,null::uuid,null::timestamptz; return; end if;
 select * into v_existing from public.capacity_reservations where advertiser_id=p_advertiser_id and status='pending';
 if found then return query select 'pending'::text,v_existing.id,v_existing.expires_at; return; end if;
 select count(*) into v_active from public.advertiser_memberships where status='active';
 select count(*) into v_pending from public.capacity_reservations where status='pending' and capacity_reservations.expires_at>now();
 if v_active+v_pending>=v_cap then return query select 'full'::text,null::uuid,null::timestamptz; return; end if;
 v_expires:=now()+make_interval(secs=>p_ttl_seconds);
 insert into public.capacity_reservations(advertiser_id,idempotency_key,expires_at) values(p_advertiser_id,p_key,v_expires) returning id into v_id;
 return query select 'pending'::text,v_id,v_expires;
end $$;
revoke all on function public.reserve_ad_capacity(uuid,uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_ad_capacity(uuid,uuid,integer) to service_role;
