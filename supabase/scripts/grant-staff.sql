-- One-time, out-of-band staff provisioning by the database owner. Never exposed to the app.
-- Usage: psql "$DATABASE_URL" -v email='owner@example.com' -v role='administrator' -f supabase/scripts/grant-staff.sql
insert into public.staff_members (user_id, role)
select id, :'role' from auth.users where email = lower(:'email') and email_confirmed_at is not null
on conflict (user_id) do update set role = excluded.role, active = true
returning user_id, role;
