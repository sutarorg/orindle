-- Run by the database owner only, after counsel has approved the exact text.
-- Get the hash of the deployed text from /admin/system-health ("Policy text hash").
-- Usage: psql "$DATABASE_URL" -v version='2027-01' -v hash='<sha256>' -v effective='2027-01-01T00:00:00+05:30' \
--          -v approver='Name, role' -f supabase/scripts/approve-policy.sql
insert into public.policy_versions (version, content_hash, effective_at, approved_by)
values (:'version', :'hash', :'effective', :'approver')
returning version, effective_at;
