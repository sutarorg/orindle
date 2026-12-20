import type { MetadataRoute } from 'next';
export default function sitemap():MetadataRoute.Sitemap{const base='https://orindle.com';const routes=['/','/categories','/pricing','/how-it-works','/about','/help','/safety-tips','/contact'];return routes.map(route=>({url:`${base}${route}`,lastModified:new Date('2026-12-20'),changeFrequency:route==='/'?'weekly':'monthly',priority:route==='/'?1:0.7}));}
