import { NextResponse, type NextRequest } from 'next/server';
import { editorialClients } from '@/lib/server/supabase';
import { validateEditorialBatch } from '@/features/editorial/batch-validation';

const LIMIT=5*1024*1024;
const headers={'Cache-Control':'private, no-store, max-age=0','Vary':'Cookie, Origin'};
function result(body:unknown,status:number){return NextResponse.json(body,{status,headers})}
async function readLimited(request:NextRequest):Promise<string|null>{
 if(!request.body)return null;
 const reader=request.body.getReader();const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>LIMIT){await reader.cancel();return null}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
 return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
}
export async function POST(request:NextRequest){
 // Explicit configured canonical origin, never derived from attacker-controlled Host.
 const origin=process.env.ORINDLE_SITE_ORIGIN;
 if(!origin || request.headers.get('origin')!==origin)return result({status:'forbidden'},403);
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return result({status:'unsupported_media_type'},415);
 const clients=await editorialClients();if(!clients)return result({status:'not_connected'},503);
 try{
  const {data,error}=await clients.user.auth.getClaims();
  const subject=data?.claims?.sub;
  if(error||typeof subject!=='string')return result({status:'unauthorized'},401);
  const role=await clients.user.from('user_roles').select('role').eq('user_id',subject).eq('role','admin').maybeSingle();
  if(role.error)return result({status:'authorization_unavailable'},503);
  if(!role.data)return result({status:'forbidden'},403);
  const raw=await readLimited(request);if(raw===null)return result({status:'invalid_or_oversize'},413);
  let input:unknown;try{input=JSON.parse(raw)}catch{return result({status:'invalid_json'},400)}
  const report=validateEditorialBatch(input);if(!report.valid)return result({status:'validation_error',report},422);
  const articles=(input as {articles:unknown[]}).articles;
  const imported=await clients.privileged.rpc('import_editorial_batch',{p_admin:subject,p_articles:articles});
  // Do not leak database errors or claim success if a response was ambiguous.
  if(imported.error || typeof imported.data!=='string')return result({status:'import_failed',message:'The batch could not be imported. Check for duplicates and retry after review.'},409);
  return result({status:'imported_as_drafts',batchId:imported.data,warnings:report.warnings},201);
 }catch{return result({status:'service_error'},503)}
}
