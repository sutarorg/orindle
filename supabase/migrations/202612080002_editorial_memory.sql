-- Offline foundation: requires server-side authorization and full validation before
-- invocation. Do not apply to production until real Supabase integration QA passes.
create table public.editorial_batches (
 id uuid primary key default gen_random_uuid(), created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(), article_count int not null default 10 check(article_count=10)
);
create table public.editorial_memory (
 article_id uuid primary key references public.articles(id) on delete cascade,
 batch_id uuid not null references public.editorial_batches(id),
 normalized_title text not null, topic_cluster text not null, primary_keyword text not null,
 secondary_keywords text[] not null default '{}', search_intent text not null, editorial_angle text not null,
 created_at timestamptz not null default now()
);
create index editorial_memory_title_idx on public.editorial_memory(normalized_title);
create index editorial_memory_keyword_idx on public.editorial_memory(primary_keyword);
create table public.article_sources (
 id uuid primary key default gen_random_uuid(), article_id uuid not null references public.articles(id) on delete cascade,
 title text not null, publisher text not null, url text not null, publication_date date not null,
 access_date date not null, claim_supported text not null
);
create index article_sources_article_idx on public.article_sources(article_id);
create table public.article_media (
 id uuid primary key default gen_random_uuid(), article_id uuid not null references public.articles(id) on delete cascade,
 media_type text not null check(media_type in ('image','illustration','video_embed')),
 asset_reference text not null, alt text not null, caption text not null, credit text not null,
 rights_basis text not null, source_url text, ai_generated boolean not null
);
create index article_media_article_idx on public.article_media(article_id);
create table public.article_internal_link_requests (
 article_id uuid not null references public.articles(id) on delete cascade,
 target_slug text not null, primary key(article_id,target_slug)
);
alter table public.editorial_batches enable row level security;
alter table public.editorial_memory enable row level security;
alter table public.article_sources enable row level security;
alter table public.article_media enable row level security;
alter table public.article_internal_link_requests enable row level security;
revoke all on public.editorial_batches,public.editorial_memory,public.article_sources,public.article_media,public.article_internal_link_requests from public,anon,authenticated;

-- Only callable by the privileged backend, which MUST verify the caller's admin
-- identity, validate the entire package using the shared validator, and audit the
-- operation. The DB checks below are defense in depth, not its replacement.
-- A single transaction plus the advisory lock prevents partial batches and races
-- between imports. Publication is never performed here.
create function public.import_editorial_batch(p_admin uuid,p_articles jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_batch uuid; v_article uuid; v_category uuid; v_record jsonb; v_source jsonb; v_media jsonb; v_slug text; v_title text; v_links text[]; v_keywords text[];
begin
 perform pg_catalog.pg_advisory_xact_lock(70176234120001);
 if not exists(select 1 from public.user_roles where user_id=p_admin and role='admin') then raise exception 'not authorized'; end if;
 if jsonb_typeof(p_articles) is distinct from 'array' then raise exception 'invalid batch'; end if;
 if jsonb_array_length(p_articles) <> 10 then raise exception 'exactly ten articles required'; end if;
 insert into public.editorial_batches(created_by) values(p_admin) returning id into v_batch;
 for v_record in select value from jsonb_array_elements(p_articles) loop
  v_slug:=v_record->>'slug'; v_title:=v_record->>'title';
  if v_slug is null or v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(v_slug)>120 then raise exception 'invalid slug'; end if;
  if v_title is null or length(trim(v_title))<5 or length(v_title)>180 then raise exception 'invalid title'; end if;
  if length(trim(coalesce(v_record->>'contentMarkdown','')))<300 or length(trim(coalesce(v_record->>'excerpt','')))<20 then raise exception 'missing full content'; end if;
  if coalesce(v_record->>'byline','') <> 'Orindle Editorial Team' then raise exception 'invalid byline'; end if;
  if jsonb_typeof(v_record->'sources') is distinct from 'array' or jsonb_typeof(v_record->'media') is distinct from 'array' or jsonb_typeof(v_record->'secondaryKeywords') is distinct from 'array' or jsonb_typeof(v_record->'internalLinkSlugs') is distinct from 'array' then raise exception 'invalid arrays'; end if;
  if jsonb_array_length(v_record->'sources')<1 or jsonb_array_length(v_record->'sources')>30 or jsonb_array_length(v_record->'media')>10 then raise exception 'invalid source or media count'; end if;
  if exists(select 1 from public.articles where slug=v_slug) then raise exception 'slug already exists'; end if;
  if exists(select 1 from public.editorial_memory where normalized_title=lower(regexp_replace(trim(v_title),'[^[:alnum:]]+',' ','g'))) then raise exception 'title already exists'; end if;
  select id into v_category from public.categories where slug=v_record->>'categorySlug' and is_active;
  if v_category is null then raise exception 'unknown category'; end if;
  select coalesce(array_agg(value),'{}') into v_keywords from jsonb_array_elements_text(v_record->'secondaryKeywords');
  select coalesce(array_agg(value),'{}') into v_links from jsonb_array_elements_text(v_record->'internalLinkSlugs');
  insert into public.articles(title,slug,excerpt,content_markdown,category_id,status,byline,meta_title,meta_description,canonical_url,og_title,og_description,primary_keyword,secondary_keywords,search_intent,editorial_angle,schema_type,event_occurred_at)
  values(v_title,v_slug,v_record->>'excerpt',v_record->>'contentMarkdown',v_category,'draft',v_record->>'byline',v_record->>'metaTitle',v_record->>'metaDescription',v_record->>'canonicalUrl',v_record->>'ogTitle',v_record->>'ogDescription',v_record->>'primaryKeyword',v_keywords,v_record->>'searchIntent',v_record->>'editorialAngle',v_record->>'schemaType',(v_record->>'eventDate')::date::timestamptz) returning id into v_article;
  insert into public.editorial_memory(article_id,batch_id,normalized_title,topic_cluster,primary_keyword,secondary_keywords,search_intent,editorial_angle)
  values(v_article,v_batch,lower(regexp_replace(trim(v_title),'[^[:alnum:]]+',' ','g')),v_record->>'topicCluster',v_record->>'primaryKeyword',v_keywords,v_record->>'searchIntent',v_record->>'editorialAngle');
  for v_source in select value from jsonb_array_elements(v_record->'sources') loop
   insert into public.article_sources(article_id,title,publisher,url,publication_date,access_date,claim_supported)
   values(v_article,v_source->>'title',v_source->>'publisher',v_source->>'url',(v_source->>'publicationDate')::date,(v_source->>'accessDate')::date,v_source->>'claimSupported');
  end loop;
  for v_media in select value from jsonb_array_elements(v_record->'media') loop
   insert into public.article_media(article_id,media_type,asset_reference,alt,caption,credit,rights_basis,source_url,ai_generated)
   values(v_article,v_media->>'type',v_media->>'assetReference',v_media->>'alt',v_media->>'caption',v_media->>'credit',v_media->>'rightsBasis',v_media->>'sourceUrl',(v_media->>'aiGenerated')::boolean);
  end loop;
  insert into public.article_internal_link_requests(article_id,target_slug) select v_article,unnest(v_links);
 end loop;
 return v_batch;
end $$;
revoke all on function public.import_editorial_batch(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.import_editorial_batch(uuid,jsonb) to service_role;
