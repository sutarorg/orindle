-- Versioned Master Prompt (AI Publishing Studio) + admin activity log.
--
-- The prompt body is stored here so every run is reproducible: the active version
-- plus its timestamp are appended to the generated prompt. Only a verified admin
-- may create a version; only the privileged server reads the table.

create table if not exists public.prompt_templates (
  id uuid primary key default gen_random_uuid(),
  prompt_key text not null default 'master' check (prompt_key in ('master')),
  version integer not null check (version > 0),
  body text not null check (length(trim(body)) >= 50),
  is_active boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (prompt_key, version)
);

create unique index if not exists prompt_templates_one_active
  on public.prompt_templates (prompt_key) where is_active;

alter table public.prompt_templates enable row level security;
revoke all on public.prompt_templates from public, anon, authenticated;

create table if not exists public.admin_activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users(id),
  action text not null,
  target_table text,
  target_id text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_activity_log_time_idx
  on public.admin_activity_log (created_at desc);
alter table public.admin_activity_log enable row level security;
revoke all on public.admin_activity_log from public, anon, authenticated;

-- Creates the next version and makes it the single active one. Atomic: the
-- advisory lock serialises concurrent saves so two admins cannot produce the
-- same version number.
create or replace function public.save_prompt_version(p_admin uuid, p_body text)
returns table (version integer, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare v_next int;
begin
  if not exists (
    select 1 from public.user_roles where user_id = p_admin and role = 'admin'
  ) then
    raise exception 'not authorized';
  end if;
  if length(trim(coalesce(p_body, ''))) < 50 then
    raise exception 'prompt body too short';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(70176234120002);

  select coalesce(max(version), 0) + 1 into v_next
  from public.prompt_templates where prompt_key = 'master';

  update public.prompt_templates set is_active = false
  where prompt_key = 'master' and is_active;

  insert into public.prompt_templates (prompt_key, version, body, is_active, created_by)
  values ('master', v_next, p_body, true, p_admin);

  insert into public.admin_activity_log (actor_id, action, target_table, target_id, detail)
  values (p_admin, 'prompt.version.create', 'prompt_templates', v_next::text,
          jsonb_build_object('version', v_next, 'length', length(p_body)));

  return query select v_next, now();
end
$$;

revoke all on function public.save_prompt_version(uuid,text) from public, anon, authenticated;
grant execute on function public.save_prompt_version(uuid,text) to service_role;
