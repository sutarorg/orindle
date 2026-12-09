import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/** Fail closed; the service-role client is server-only and must never be serialized. */
export async function editorialClients() {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 const secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key||!secret) return null;
 const jar=await cookies();
 const user=createServerClient(url,key,{cookies:{getAll(){return jar.getAll()},setAll(values){for(const {name,value,options} of values)jar.set(name,value,options)}}});
 const privileged=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 return {user,privileged};
}
