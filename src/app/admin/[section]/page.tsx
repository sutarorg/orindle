import { notFound } from 'next/navigation';
import AdminPage from '@/components/admin/AdminPage';
import { SECTIONS, type SectionKey } from '@/components/admin/sections';
export default async function Page({params}:{params:Promise<{section:string}>}) { const {section}=await params; if (!SECTIONS.some(s=>s.key===section && section!=='overview')) notFound(); return <AdminPage section={section as SectionKey}/> }
export function generateStaticParams() { return SECTIONS.filter(s=>s.key!=='overview').map(s=>({section:s.key})); }
