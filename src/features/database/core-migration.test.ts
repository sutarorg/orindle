import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

// PostgreSQL-compatible local simulation only. This does not replace Supabase pgTAP,
// real Auth JWT verification, storage policies, or concurrent multi-session testing.
let db:PGlite;
const a='00000000-0000-4000-8000-000000000001';
const b='00000000-0000-4000-8000-000000000002';
const admin='00000000-0000-4000-8000-000000000003';
const profileA='10000000-0000-4000-8000-000000000001';
const profileB='10000000-0000-4000-8000-000000000002';
async function asUser(id:string){await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${id}',false);`)}
beforeAll(async()=>{
 db=await PGlite.create();
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated,service_role; grant execute on function auth.uid() to anon,authenticated,service_role;`);
 await db.exec(readFileSync('supabase/migrations/202612080001_core.sql','utf8'));
 await db.exec(`insert into auth.users(id) values ('${a}'),('${b}'),('${admin}');
 insert into public.user_roles(user_id,role) values('${a}','advertiser'),('${b}','advertiser'),('${admin}','admin');
 insert into public.advertiser_profiles(id,user_id,company_name,website_url,description,industry,contact_name,contact_email,country_code) values ('${profileA}','${a}','A','https://a.invalid','A','A','A','a@example.invalid','IN'),('${profileB}','${b}','B','https://b.invalid','B','B','B','b@example.invalid','IN');
 insert into public.articles(title,slug,excerpt,content_markdown,category_id,status,published_at,first_published_at) select 'Public','public','x','x',id,'published',now(),now() from public.categories limit 1;
 insert into public.articles(title,slug,excerpt,content_markdown,category_id,status) select 'Private','private','x','x',id,'draft' from public.categories limit 1;`);
},30000);
afterAll(async()=>{await db?.close()});
describe('core migration RLS simulation',()=>{
 it('anonymous reads only published article columns',async()=>{await db.exec('reset role; set role anon');const r=await db.query<{slug:string}>('select slug from public.articles');expect(r.rows.map(x=>x.slug)).toEqual(['public']);await expect(db.query('select primary_keyword from public.articles')).rejects.toThrow();await expect(db.query('select * from public.user_roles')).rejects.toThrow()});
 it('advertiser sees and changes own profile, not other profiles or protected status',async()=>{await asUser(a);const r=await db.query<{id:string}>('select id from public.advertiser_profiles');expect(r.rows.map(x=>x.id)).toEqual([profileA]);await db.exec(`update public.advertiser_profiles set company_name='Changed' where id='${profileB}'`);await expect(db.query(`update public.advertiser_profiles set status='active' where id='${profileA}'`)).rejects.toThrow();await expect(db.query(`insert into public.user_roles(user_id,role) values('${a}','admin')`)).rejects.toThrow()});
 it('verified admin role can view advertiser profiles but cannot assign roles through client grant',async()=>{await asUser(admin);expect((await db.query('select id from public.advertiser_profiles')).rows).toHaveLength(2);await expect(db.query(`insert into public.user_roles(user_id,role) values('${a}','admin')`)).rejects.toThrow()});
 it('clients cannot call capacity reservation RPC',async()=>{await asUser(a);await expect(db.query(`select * from public.reserve_ad_capacity('${profileA}','20000000-0000-4000-8000-000000000001',900)`)).rejects.toThrow()});
 it('serial reservation and retry enforce cap and idempotency',async()=>{await db.exec('reset role; update public.advertising_settings set capacity=1');const key='20000000-0000-4000-8000-000000000001';const first=await db.query<{outcome:string;reservation_id:string}>(`select * from public.reserve_ad_capacity('${profileA}','${key}',900)`);const retry=await db.query<{outcome:string;reservation_id:string}>(`select * from public.reserve_ad_capacity('${profileA}','${key}',900)`);const other=await db.query<{outcome:string}>(`select * from public.reserve_ad_capacity('${profileB}','20000000-0000-4000-8000-000000000002',900)`);expect(first.rows[0].outcome).toBe('pending');expect(retry.rows[0].reservation_id).toBe(first.rows[0].reservation_id);expect(other.rows[0].outcome).toBe('full')});
});
