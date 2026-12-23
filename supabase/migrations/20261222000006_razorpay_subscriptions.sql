-- Razorpay Subscriptions: provider bindings, durable webhook receipts, reconciliation.
-- Forward-only. Extends the provider-neutral core from 20261222000005; no existing file is edited.
-- The owner must take a backup before applying this to any shared environment.

---------------------------------------------------------------------------
-- 1. Subscriptions: environment, plan binding, attempt identity
---------------------------------------------------------------------------
alter table public.subscriptions
  add column mode text not null default 'test',
  add column provider_plan_id text,
  add column idempotency_key text,
  add column provider_attached_at timestamptz,
  add column checkout_verified_at timestamptz,
  add column recon_attempted_at timestamptz;

alter table public.subscriptions drop constraint subscriptions_status_check;
alter table public.subscriptions add constraint subscriptions_status_check
  check (status in ('created','pending','authenticated','active','past_due','cancelled','expired'));
alter table public.subscriptions add constraint subscriptions_mode_check check (mode in ('test','live'));

-- One open attempt per user per idempotency key; retries reuse the row.
create unique index subscriptions_one_attempt on public.subscriptions(user_id, idempotency_key)
  where idempotency_key is not null;
create index subscriptions_razorpay_due on public.subscriptions(provider, status, recon_attempted_at)
  where provider = 'razorpay';

---------------------------------------------------------------------------
-- 2. Event receipts: durable before processing, no PII in detail
---------------------------------------------------------------------------
alter table private.payment_events
  add column event_type text,
  add column detail jsonb not null default '{}'::jsonb;
alter table private.payment_events drop constraint payment_events_status_check;
alter table private.payment_events add constraint payment_events_status_check
  check (status in ('received','processed','ignored','failed'));

---------------------------------------------------------------------------
-- 3. Ledger: provider payment id (invoice uniqueness already exists)
---------------------------------------------------------------------------
alter table public.payment_ledger add column provider_payment_id text;
create unique index payment_ledger_one_payment on public.payment_ledger(provider, provider_payment_id)
  where provider_payment_id is not null;

---------------------------------------------------------------------------
-- 4. apply_payment_event: plan binding, new lifecycle kinds, replay-friendly
---------------------------------------------------------------------------
drop function private.apply_payment_event(text,text,text,uuid,text,bigint,text,timestamptz,timestamptz,text);
create function private.apply_payment_event(p_provider text, p_event_id text, p_provider_sub text, p_user uuid, p_kind text,
  p_amount bigint, p_currency text, p_occurred timestamptz, p_period_end timestamptz, p_invoice text, p_plan text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare s public.subscriptions; v_prior text; v_error text; v_stale boolean := false; v_paid bigint; v_refunded bigint; v_end timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_provider || ':' || p_event_id, 0));
  if p_kind in ('payment_succeeded','refund_succeeded') and coalesce(p_invoice,'') <> '' then
    -- Serialise money movement per invoice: concurrent events cannot double-grant or over-refund.
    perform pg_advisory_xact_lock(hashtextextended(p_provider || ':inv:' || p_invoice, 0));
  end if;
  select status into v_prior from private.payment_events where provider = p_provider and provider_event_id = p_event_id;
  if v_prior in ('processed','ignored') then return 'duplicate'; end if;

  select * into s from public.subscriptions where provider = p_provider and provider_subscription_id = p_provider_sub for update;
  select coalesce(sum(amount_paise) filter (where kind = 'payment_succeeded'),0), coalesce(sum(amount_paise) filter (where kind = 'refund_succeeded'),0)
    into v_paid, v_refunded from public.payment_ledger where subscription_id = s.id and invoice_id = p_invoice;
  v_error := case
    when s.id is null then 'unknown_subscription'
    when s.user_id <> p_user then 'account_mismatch'
    when p_kind not in ('payment_succeeded','payment_failed','refund_succeeded','subscription_cancelled',
        'subscription_authenticated','subscription_past_due','subscription_resumed','subscription_ended') then 'unknown_kind'
    when s.provider_plan_id is not null and p_plan is distinct from s.provider_plan_id then 'plan_mismatch'
    when p_kind in ('payment_succeeded','payment_failed','refund_succeeded') and coalesce(p_invoice,'') = '' then 'missing_invoice'
    when p_kind in ('payment_succeeded','payment_failed') and (p_currency is distinct from 'INR' or p_amount is distinct from 49900) then 'amount_mismatch'
    when p_kind = 'payment_succeeded' and p_period_end is null then 'missing_period'
    when p_kind = 'payment_succeeded' and v_paid > 0 then 'duplicate_invoice'
    when p_kind = 'refund_succeeded' and v_paid = 0 then 'unknown_invoice'
    when p_kind = 'refund_succeeded' and (p_currency is distinct from 'INR' or p_amount is null or p_amount <= 0 or v_refunded + p_amount > v_paid) then 'amount_mismatch'
    when p_kind = 'subscription_authenticated' and s.status not in ('created','pending') then 'ignored_state'
    when p_kind = 'subscription_resumed' and s.status not in ('past_due','active') then 'ignored_state'
  end;
  if v_error is not null then
    -- Replays and out-of-state lifecycle events are evidence, not failures.
    insert into private.payment_events(provider, provider_event_id, status, error, occurred_at)
    values (p_provider, p_event_id, case when v_error in ('duplicate_invoice','ignored_state') then 'ignored' else 'failed' end, v_error, p_occurred)
    on conflict (provider, provider_event_id) do update set status = excluded.status, error = excluded.error, received_at = now();
    return case when v_error = 'duplicate_invoice' then 'duplicate' else v_error end;
  end if;

  if p_kind in ('payment_succeeded','payment_failed','refund_succeeded') then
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
        status = case p_kind
          when 'payment_succeeded' then 'active'
          when 'payment_failed' then
            case when status in ('active','past_due') then 'past_due' when status in ('cancelled','expired') then status else 'pending' end
          when 'subscription_cancelled' then 'cancelled'
          when 'subscription_authenticated' then 'authenticated'
          when 'subscription_past_due' then case when status in ('cancelled','expired') then status else 'past_due' end
          when 'subscription_resumed' then case when current_period_end > now() then 'active' else status end
          when 'subscription_ended' then 'expired'
          else status end,
        cancel_at_period_end = case when p_kind = 'subscription_cancelled' then true
          when p_kind = 'payment_succeeded' then false else cancel_at_period_end end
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
-- 5. Durable webhook receipt (before any processing), idempotent per event id
---------------------------------------------------------------------------
create function private.receive_payment_event(p_provider text, p_event_id text, p_type text, p_occurred timestamptz, p_detail jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare v_prior text;
begin
  if p_event_id is null or length(p_event_id) < 1 or length(p_event_id) > 128 then raise exception 'ORD:invalid_event'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_provider || ':recv:' || p_event_id, 0));
  select status into v_prior from private.payment_events where provider = p_provider and provider_event_id = p_event_id;
  -- processed/ignored/failed are settled; 'received' means a previous attempt crashed before finishing.
  if v_prior in ('processed','ignored','failed') then return 'duplicate'; end if;
  if v_prior = 'received' then return 'retry'; end if;
  insert into private.payment_events(provider, provider_event_id, status, event_type, detail, occurred_at)
  values (p_provider, p_event_id, 'received', left(p_type, 100), coalesce(p_detail, '{}'::jsonb), p_occurred);
  return 'received';
end $$;

create function private.finish_payment_event(p_provider text, p_event_id text, p_status text, p_error text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('ignored','failed') then raise exception 'ORD:invalid_value'; end if;
  update private.payment_events set status = p_status, error = left(coalesce(p_error,''), 100)
  where provider = p_provider and provider_event_id = p_event_id and status in ('received','failed');
end $$;

-- Narrow read for the webhook path: the worker has no table access.
create function private.subscription_target(p_provider text, p_provider_sub text)
returns table(user_id uuid, mode text, plan text)
language sql stable security definer set search_path = '' as $$
  select s.user_id, s.mode, s.provider_plan_id from public.subscriptions s
  where s.provider = p_provider and s.provider_subscription_id = p_provider_sub
$$;

---------------------------------------------------------------------------
-- 6. Attempt lifecycle for the authenticated app path
---------------------------------------------------------------------------
create function public.start_subscription_attempt(p_idem uuid, p_mode text, p_plan text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id uuid;
begin
  if v_uid is null then raise exception 'ORD:unauthenticated'; end if;
  if p_mode not in ('test','live') or p_plan is null or length(p_plan) < 1 or length(p_plan) > 100 then raise exception 'ORD:invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended('subscription:' || v_uid::text, 0));
  select id into v_id from public.subscriptions where user_id = v_uid and idempotency_key = p_idem::text;
  if v_id is not null then return v_id; end if;
  if exists(select 1 from public.subscriptions where user_id = v_uid and (
      status in ('pending','authenticated')
      or (status = 'created' and provider_subscription_id is not null)
      or (status in ('active','past_due') and current_period_end > now())
      or (status = 'cancelled' and current_period_end > now())
      or (status = 'created' and provider_subscription_id is null and created_at > now() - interval '30 minutes')))
  then raise exception 'ORD:subscription_open'; end if;
  insert into public.subscriptions(user_id, plan, provider, provider_plan_id, mode, status, idempotency_key)
  values (v_uid, 'premium', 'razorpay', p_plan, p_mode, 'created', p_idem::text) returning id into v_id;
  return v_id;
end $$;

create function public.attach_provider_subscription(p_attempt uuid, p_provider_sub text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'ORD:unauthenticated'; end if;
  if p_provider_sub is null or length(p_provider_sub) < 3 or length(p_provider_sub) > 100
     or p_provider_sub !~ '^[A-Za-z0-9_]+$' then raise exception 'ORD:invalid'; end if;
  update public.subscriptions
    set provider_subscription_id = p_provider_sub, status = 'pending', provider_attached_at = now()
  where id = p_attempt and user_id = auth.uid() and provider = 'razorpay'
    and status = 'created' and provider_subscription_id is null;
  if not found then raise exception 'ORD:subscription_state'; end if;
exception when unique_violation then raise exception 'ORD:subscription_conflict';
end $$;

create function public.mark_checkout_verified(p_attempt uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'ORD:unauthenticated'; end if;
  update public.subscriptions set checkout_verified_at = coalesce(checkout_verified_at, now())
  where id = p_attempt and user_id = auth.uid() and provider_subscription_id is not null
    and status in ('pending','authenticated','active','past_due');
  if not found then raise exception 'ORD:not_found'; end if;
end $$;

create function public.request_subscription_cancel(p_attempt uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'ORD:unauthenticated'; end if;
  update public.subscriptions set cancel_at_period_end = true
  where id = p_attempt and user_id = auth.uid() and provider_subscription_id is not null
    and status in ('pending','authenticated','active','past_due');
  if not found then raise exception 'ORD:not_found'; end if;
end $$;

create function public.my_subscription()
returns table (id uuid, status text, current_period_end timestamptz, cancel_at_period_end boolean,
  checkout_verified_at timestamptz, provider text, mode text, created_at timestamptz, has_provider_subscription boolean,
  provider_subscription_id text, idempotency_key text)
language sql stable security definer set search_path = '' as $$
  select s.id, s.status, s.current_period_end, s.cancel_at_period_end, s.checkout_verified_at,
    s.provider, s.mode, s.created_at, s.provider_subscription_id is not null,
    s.provider_subscription_id, s.idempotency_key
  from public.subscriptions s where s.user_id = auth.uid()
  order by case when s.status in ('active','past_due','authenticated','pending')
                  or (s.status = 'cancelled' and s.current_period_end > now()) then 0
                when s.status = 'created' then 1 else 2 end,
           s.created_at desc
  limit 1
$$;

---------------------------------------------------------------------------
-- 7. Reconciliation: claim work, apply provider truth (never shortens a period)
---------------------------------------------------------------------------
create function private.claim_payment_recon(p_limit int)
returns setof public.subscriptions language plpgsql security definer set search_path = '' as $$
begin
  -- Attempts that never reached the provider are abandoned, not billable; keep them out of the way.
  update public.subscriptions set status = 'expired', last_event_at = now()
  where provider = 'razorpay' and status = 'created' and provider_subscription_id is null
    and created_at < now() - interval '24 hours';
  return query
  with due as (
    select id from public.subscriptions
    where provider = 'razorpay'
      and provider_subscription_id is not null
      and status in ('pending','authenticated','active','past_due')
      and (recon_attempted_at is null or recon_attempted_at < now() - interval '15 minutes')
    order by recon_attempted_at nulls first, created_at
    limit greatest(p_limit, 1)
    for update skip locked
  )
  update public.subscriptions s set recon_attempted_at = now()
  from due where s.id = due.id returning s.*;
end $$;

-- Refund reconciliation reads only its own invoice totals (worker has no table access).
create function private.invoice_refunded(p_invoice text)
returns bigint language sql stable security definer set search_path = '' as $$
  select coalesce(sum(l.amount_paise), 0)::bigint from public.payment_ledger l
  where l.kind = 'refund_succeeded' and l.invoice_id = p_invoice
$$;

create function private.sync_razorpay_state(p_provider_sub text, p_mode text, p_state text, p_period_end timestamptz, p_occurred timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare s public.subscriptions; v_status text;
begin
  select * into s from public.subscriptions where provider = 'razorpay' and provider_subscription_id = p_provider_sub for update;
  if s.id is null then return 'unknown_subscription'; end if;
  if s.mode <> p_mode then return 'mode_mismatch'; end if;
  v_status := case p_state
    when 'created' then 'pending' when 'authenticated' then 'authenticated' when 'active' then 'active'
    when 'pending' then 'past_due' when 'halted' then 'past_due' when 'paused' then 'past_due'
    when 'cancelled' then 'cancelled' when 'expired' then 'expired' when 'completed' then 'expired'
    else null end;
  if v_status is null then return 'unknown_state'; end if;
  update public.subscriptions
    set status = v_status,
        current_period_end = case when p_period_end is not null and (current_period_end is null or p_period_end > current_period_end) then p_period_end else current_period_end end,
        last_event_at = greatest(coalesce(last_event_at, p_occurred), p_occurred)
  where id = s.id and (status <> v_status or (p_period_end is not null and (current_period_end is null or p_period_end > current_period_end)));
  return case when found then 'synced' else 'unchanged' end;
end $$;

---------------------------------------------------------------------------
-- 8. Health: payment queue facts for the staff system-health page
---------------------------------------------------------------------------
create or replace function public.admin_health() returns jsonb language plpgsql security definer set search_path = '' as $$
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
    'worker_last_success', (select last_succeeded_at from public.worker_runs where job = 'maintenance'),
    'payment_receipts_stuck', (select count(*) from private.payment_events where status = 'received' and received_at < now() - interval '15 minutes'),
    'payment_events_failed', (select count(*) from private.payment_events where status = 'failed'),
    'payment_attempts_abandoned', (select count(*) from public.subscriptions
      where provider = 'razorpay' and status = 'created' and provider_subscription_id is null and created_at < now() - interval '24 hours'),
    'razorpay_recon_last_success', (select last_succeeded_at from public.worker_runs where job = 'razorpay_recon'));
end $$;

---------------------------------------------------------------------------
-- 9. Grants: new functions start with none; everything is explicit
---------------------------------------------------------------------------
revoke execute on function
  private.apply_payment_event(text,text,text,uuid,text,bigint,text,timestamptz,timestamptz,text,text),
  private.receive_payment_event(text,text,text,timestamptz,jsonb),
  private.finish_payment_event(text,text,text,text),
  private.subscription_target(text,text),
  private.claim_payment_recon(int),
  private.invoice_refunded(text),
  private.sync_razorpay_state(text,text,text,timestamptz,timestamptz)
  from public, anon, authenticated;
revoke execute on function
  public.start_subscription_attempt(uuid,text,text),
  public.attach_provider_subscription(uuid,text),
  public.mark_checkout_verified(uuid),
  public.request_subscription_cancel(uuid),
  public.my_subscription()
  from public, anon;

grant execute on function
  private.apply_payment_event(text,text,text,uuid,text,bigint,text,timestamptz,timestamptz,text,text),
  private.receive_payment_event(text,text,text,timestamptz,jsonb),
  private.finish_payment_event(text,text,text,text),
  private.subscription_target(text,text),
  private.claim_payment_recon(int),
  private.invoice_refunded(text),
  private.sync_razorpay_state(text,text,text,timestamptz,timestamptz)
  to orindle_worker, service_role;

grant execute on function
  public.start_subscription_attempt(uuid,text,text),
  public.attach_provider_subscription(uuid,text),
  public.mark_checkout_verified(uuid),
  public.request_subscription_cancel(uuid),
  public.my_subscription()
  to authenticated, service_role;
