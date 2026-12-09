-- Contact submissions. Stored in Supabase, readable only by administrators.
-- No email provider is used: the public contact page also offers a plain mailto:
-- link to the published address as an alternative.

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  email text not null check (position('@' in email) > 1 and length(email) <= 254),
  subject text not null check (length(trim(subject)) between 3 and 200),
  message text not null check (length(trim(message)) between 20 and 5000),
  status text not null default 'new' check (status in ('new','read','archived')),
  -- Coarse provenance for abuse triage only; no address, fingerprint or cookie.
  source_path text,
  created_at timestamptz not null default now()
);
create index if not exists contact_submissions_time_idx
  on public.contact_submissions (created_at desc);

alter table public.contact_submissions enable row level security;
revoke all on public.contact_submissions from public, anon, authenticated;

-- Administrators may read and update triage status. Nobody else can read rows,
-- and no client can insert: submissions are written by the server route only.
grant select on public.contact_submissions to authenticated;
grant update (status) on public.contact_submissions to authenticated;

create policy contact_admin_read on public.contact_submissions
  for select to authenticated
  using ((select private.is_admin()));

create policy contact_admin_update on public.contact_submissions
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
