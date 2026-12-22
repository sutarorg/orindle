-- Private bucket, no client policies: Storage denies every anon/authenticated operation.
-- Only the server (secret key) reads and writes, after checking the database.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('listing-media', 'listing-media', false, 8388608, array['image/webp'])
    on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
  end if;
end $$;
