import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { resolveSupabaseConfig } from './env';

/** Fail closed; the service-role client is server-only and must never be serialized. */
export async function editorialClients() {
 const {url,anonKey:key,serviceRoleKey:secret}=resolveSupabaseConfig();
 if(!url||!key||!secret) return null;
 const jar=await cookies();
 const user=createServerClient(url,key,{cookies:{getAll(){return jar.getAll()},setAll(values){for(const {name,value,options} of values)jar.set(name,value,options)}}});
 const privileged=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 return {user,privileged};
}
