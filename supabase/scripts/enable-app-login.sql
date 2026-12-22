-- Run by the database owner. Makes orindle_app the least-privilege DATABASE_URL principal.
-- Set the password interactively so it is never written to a file or shell history:
--   psql "$OWNER_DATABASE_URL" -f supabase/scripts/enable-app-login.sql
--   then in psql:  \password orindle_app
alter role orindle_app login;
