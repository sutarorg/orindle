-- ORINDLE core schema. Forward-only.
-- Rule: clients (anon/authenticated) may only SELECT what RLS allows. Every write goes
-- through a SECURITY DEFINER function (next migrations) that checks the caller.

create schema if not exists private;

-- Supabase grants everything on new public objects to API roles. Remove that.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9-]{2,29}$'),
  display_name text not null default '' check (char_length(display_name) <= 60),
  bio text not null default '' check (char_length(bio) <= 500),
  state text check (char_length(state) <= 60),
  city text check (char_length(city) <= 60),
  status text not null default 'active' check (status in ('active','suspended','deactivated')),
  suspended_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.private_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text check (phone ~ '^\+91[6-9][0-9]{9}$'),
  show_call boolean not null default false,
  show_whatsapp boolean not null default false,
  enquiry_email boolean not null default true,
  marketing_consent boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('terms_privacy_notice','marketing')),
  version text not null,
  granted boolean not null,
  created_at timestamptz not null default now()
);
create index on public.consents(user_id);

create table public.staff_members (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('support','moderator','catalogue-manager','billing-operator','content-editor','analyst','administrator')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.role_capabilities (
  role text not null,
  capability text not null,
  primary key (role, capability)
);

create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 40),
  condition_applicable boolean not null default true,
  active boolean not null default true,
  sort_order int not null default 100
);

create type public.listing_status as enum
  ('draft','pending_review','published','rejected','paused','sold','removed','expired','archived');

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  title text not null default '' check (char_length(title) <= 100),
  description text not null default '' check (char_length(description) <= 4000),
  category_slug text not null references public.categories(slug),
  price_type text not null default 'fixed' check (price_type in ('fixed','negotiable','on_request')),
  price_paise bigint check (price_paise between 0 and 1000000000000),
  condition text check (condition in ('new','used')),
  state text check (char_length(state) <= 60),
  city text check (char_length(city) <= 60),
  city_slug text check (char_length(city_slug) <= 80),
  locality text check (char_length(locality) <= 80),
  pin_code text check (pin_code ~ '^[1-9][0-9]{5}$'),
  status public.listing_status not null default 'draft',
  status_reason text check (char_length(status_reason) <= 500),
  version int not null default 1,
  submitted_at timestamptz,
  published_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    setweight(to_tsvector('simple'::regconfig, coalesce(title,'')), 'A') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(description,'')), 'B')
  ) stored
);
create index listings_owner_idx on public.listings(owner_id, status);
create index listings_public_new_idx on public.listings(published_at desc, id) where status = 'published';
create index listings_public_cat_idx on public.listings(category_slug, city_slug, price_paise) where status = 'published';
create index listings_search_idx on public.listings using gin(search) where status = 'published';
create index listings_queue_idx on public.listings(status, submitted_at);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  path text not null unique,
  thumb_path text not null unique,
  width int not null check (width between 1 and 8000),
  height int not null check (height between 1 and 8000),
  bytes int not null check (bytes between 1 and 8388608),
  position int not null check (position between 0 and 4),
  created_at timestamptz not null default now(),
  -- position 0..4 plus uniqueness is the hard five-photo ceiling.
  constraint listing_images_position_key unique (listing_id, position) deferrable initially immediate
);

create table public.listing_events (
  id bigint generated always as identity primary key,
  listing_id uuid not null references public.listings(id) on delete cascade,
  actor_id uuid,
  from_status public.listing_status,
  to_status public.listing_status not null,
  reason text,
  created_at timestamptz not null default now()
);
create index on public.listing_events(listing_id, created_at);

create table public.favourites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  listing_title text not null,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1000),
  reply_preference text not null check (reply_preference in ('email','phone')),
  reply_contact text not null check (char_length(reply_contact) <= 254),
  status text not null default 'new' check (status in ('new','read','replied','closed')),
  created_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create index on public.enquiries(seller_id, created_at desc);
create index on public.enquiries(buyer_id, created_at desc);

create table public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('prohibited','fraud','duplicate','wrong_category','offensive','ip','other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  resolution text,
  resolved_by uuid,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index listing_reports_one_open on public.listing_reports(listing_id, reporter_id) where status = 'open';

create table public.listing_view_daily (
  listing_id uuid not null references public.listings(id) on delete cascade,
  day date not null,
  views int not null default 0,
  primary key (listing_id, day)
);
create table private.view_dedupe (
  listing_id uuid not null references public.listings(id) on delete cascade,
  day date not null,
  visitor_hash text not null,
  primary key (listing_id, day, visitor_hash)
);

create table public.featured_grants (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  ends_at timestamptz not null,
  reason text not null,
  granted_by uuid not null,
  created_at timestamptz not null default now()
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null check (kind in ('contact','grievance','appeal','privacy')),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254),
  subject text not null check (char_length(subject) between 1 and 160),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  assigned_to uuid,
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  ack_due_at timestamptz,
  resolve_due_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.support_tickets(status, created_at);
create index on public.support_tickets(user_id);

create table public.ticket_notes (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  staff_id uuid not null,
  body text not null check (char_length(body) between 1 and 4000),
  is_reply boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  template text not null,
  recipient text not null,
  payload jsonb not null default '{}',
  dedupe_key text not null unique,
  status text not null default 'queued' check (status in ('queued','sending','sent','delivered','bounced','complained','dead')),
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  provider_id text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.email_outbox(next_attempt_at) where status in ('queued','sending');
create index on public.email_outbox(provider_id);

create table private.email_events (
  provider_event_id text primary key,
  type text not null,
  provider_id text not null,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null default 'premium' check (plan = 'premium'),
  provider text not null,
  provider_subscription_id text,
  status text not null default 'created' check (status in ('created','pending','active','past_due','cancelled','expired')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  last_event_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, provider_subscription_id)
);
create index on public.subscriptions(user_id);

create table private.payment_events (
  provider text not null,
  provider_event_id text not null,
  status text not null check (status in ('processed','ignored','failed')),
  error text,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  primary key (provider, provider_event_id)
);

create table public.payment_ledger (
  id bigint generated always as identity primary key,
  subscription_id uuid not null references public.subscriptions(id),
  user_id uuid not null,
  provider text not null,
  provider_event_id text not null,
  kind text not null check (kind in ('payment_succeeded','payment_failed','refund_succeeded')),
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null check (currency = 'INR'),
  occurred_at timestamptz not null,
  unique (provider, provider_event_id)
);
create index on public.payment_ledger(user_id, occurred_at desc);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  capability text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  reason text,
  before jsonb,
  after jsonb,
  request_id text,
  created_at timestamptz not null default now()
);

create table public.platform_settings (
  key text primary key check (key in ('listing_duration_days','grievance_ack_hours','grievance_resolve_days','contact_response_target')),
  value jsonb not null,
  updated_by uuid,
  updated_at timestamptz not null default now()
);

create table private.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (key, window_start)
);

-- Append-only records.
create function private.forbid_change() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'ORD:append_only'; end $$;
create trigger audit_log_immutable before update or delete on public.audit_log for each row execute function private.forbid_change();
create trigger payment_ledger_immutable before update or delete on public.payment_ledger for each row execute function private.forbid_change();

-- Every auth user gets a profile and private contact row in the same transaction.
create function private.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_name text := left(coalesce(new.raw_user_meta_data->>'display_name',''), 60);
begin
  insert into public.profiles(id, username, display_name)
  values (new.id, 'user-' || substr(replace(new.id::text,'-',''),1,20), v_name)
  on conflict (id) do nothing;
  insert into public.private_contacts(user_id) values (new.id) on conflict do nothing;
  if new.raw_user_meta_data->>'notice_version' is not null then
    insert into public.consents(user_id, kind, version, granted)
    values (new.id, 'terms_privacy_notice', left(new.raw_user_meta_data->>'notice_version',40), true);
  end if;
  return new;
end $$;
create trigger orindle_on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

insert into public.categories(slug,name,condition_applicable,sort_order) values
  ('mobiles','Mobiles',true,10),('electronics','Electronics',true,20),('vehicles','Vehicles',true,30),
  ('furniture','Furniture',true,40),('home-living','Home & Living',true,50),('jobs','Jobs',false,60),
  ('kids','Kids',true,70),('fashion','Fashion',true,80),('sports-hobbies','Sports & Hobbies',true,90),
  ('tools-services','Tools & Services',false,100);

insert into public.role_capabilities(role,capability)
select 'administrator', unnest(array[
  'admin.overview.read','admin.listings.read','admin.listings.review','admin.listings.remove','admin.listings.restore','admin.listings.feature',
  'admin.users.read','admin.users.suspend','admin.users.reactivate','admin.categories.read','admin.categories.manage',
  'admin.subscriptions.read','admin.payments.read','admin.featured.read','admin.featured.manage',
  'admin.reports.read','admin.reports.resolve','admin.support.read','admin.support.assign','admin.support.respond',
  'admin.contact.read','admin.contact.retry-delivery','admin.content.read','admin.seo.read',
  'admin.settings.read','admin.settings.manage','admin.audit.read','admin.health.read'])
union all select 'moderator', unnest(array['admin.overview.read','admin.listings.read','admin.listings.review','admin.listings.remove','admin.listings.restore','admin.reports.read','admin.reports.resolve','admin.users.read'])
union all select 'support', unnest(array['admin.overview.read','admin.support.read','admin.support.assign','admin.support.respond','admin.contact.read','admin.contact.retry-delivery','admin.users.read'])
union all select 'catalogue-manager', unnest(array['admin.overview.read','admin.categories.read','admin.categories.manage','admin.listings.read','admin.featured.read','admin.featured.manage','admin.listings.feature','admin.seo.read'])
union all select 'billing-operator', unnest(array['admin.overview.read','admin.subscriptions.read','admin.payments.read'])
union all select 'content-editor', unnest(array['admin.overview.read','admin.content.read','admin.seo.read'])
union all select 'analyst', unnest(array['admin.overview.read']);
