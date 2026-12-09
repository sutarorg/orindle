import { z } from 'zod';

/** This validator only checks structure and heuristics; it cannot verify factual truth,
 * copyright, asset existence or archive-wide uniqueness. Never auto-publish. */
const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const safeUrl = z.string().max(2048).refine(value => {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !!url.hostname && !url.username && !url.password; }
  catch { return false; }
}, 'Use a complete HTTP(S) URL without credentials.');
const isoDate = z.iso.date().refine(value => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
}, 'Use a valid date (YYYY-MM-DD).');
const slug = z.string().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase, hyphen-separated words.');
const category = z.enum(['ai-technology','software-productivity','entrepreneurship','marketing-ecommerce','future-of-work']);
const source = z.strictObject({title:text(3,300), publisher:text(2,200), url:safeUrl, publicationDate:isoDate, accessDate:isoDate, claimSupported:text(5,1000)});
const media = z.strictObject({type:z.enum(['image','illustration','video_embed']), assetReference:text(1,500), alt:text(1,250), caption:text(1,500), credit:text(1,300), rightsBasis:text(5,1000), sourceUrl:safeUrl.optional(), aiGenerated:z.boolean()});
const article = z.strictObject({
 title:text(5,180), slug, excerpt:text(20,500), categorySlug:category,
 contentMarkdown:text(1,100000).refine(s => s.trim().split(/\s+/).length >= 300, 'At least 300 words are required for the preliminary content check.').refine(s => !/<\/?[a-z][^>]*>/i.test(s) && !/\]\(\s*(?:javascript|data|vbscript):/i.test(s), 'Raw HTML and unsafe Markdown link schemes are not allowed.'),
 primaryKeyword:text(2,150), secondaryKeywords:z.array(text(2,150)).max(20), searchIntent:text(3,500), editorialAngle:text(10,1000), topicCluster:text(2,200),
 metaTitle:text(5,120), metaDescription:text(30,250), canonicalUrl:safeUrl.optional(), ogTitle:text(5,180), ogDescription:text(20,500), eventDate:isoDate.optional(),
 byline:z.literal('Orindle Editorial Team'), sources:z.array(source).min(1).max(30), media:z.array(media).max(10), internalLinkSlugs:z.array(slug).max(30), schemaType:z.enum(['Article','BlogPosting','NewsArticle']),
});
const batch = z.strictObject({articles:z.array(article).length(10, 'Exactly ten complete articles are required.')});
export type EditorialArticlePackage = z.infer<typeof article>;
export type EditorialBatch = z.infer<typeof batch>;
export type BatchIssue = { record: number | null; field: string; message: string };
export type BatchReport = { valid: boolean; recordCount: number; issues: BatchIssue[]; warnings: string[] };

function norm(value:string){return value.toLocaleLowerCase('en-US').normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ')}
export function validateEditorialBatch(input:unknown):BatchReport {
 const parsed=batch.safeParse(input);
 const raw=input && typeof input==='object' && 'articles' in input && Array.isArray(input.articles) ? input.articles : [];
 const issues:BatchIssue[]=parsed.success?[]:parsed.error.issues.map(issue=>({record:issue.path[0]==='articles' && typeof issue.path[1]==='number'?issue.path[1]+1:null, field:issue.path.join('.'),message:issue.message}));
 const seenSlugs=new Set<string>(); const titles=new Map<string,number>(); const warnings:string[]=[];
 raw.forEach((item:unknown,index:number)=>{if(!item || typeof item!=='object')return; const entry=item as Record<string,unknown>;
  if(typeof entry.slug==='string'){if(seenSlugs.has(entry.slug))issues.push({record:index+1,field:`articles.${index}.slug`,message:'Duplicate slug within batch.'});seenSlugs.add(entry.slug)}
  if(typeof entry.title==='string'){const key=norm(entry.title);if(key && titles.has(key)) warnings.push(`Article ${index+1} has a title similar to article ${titles.get(key)}; review for duplication.`);else if(key)titles.set(key,index+1)}
 });
 return {valid:issues.length===0,recordCount:raw.length,issues,warnings};
}
