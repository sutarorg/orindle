export const SECTIONS = [
  {key:'overview',label:'Overview', href:'/admin', icon:'◫'},
  {key:'articles',label:'Articles', href:'/admin/articles', icon:'▤'},
  {key:'ai-studio',label:'AI Publishing Studio', href:'/admin/ai-studio', icon:'✦'},
  {key:'advertising',label:'Advertising', href:'/admin/advertising', icon:'▧'},
  {key:'analytics',label:'Analytics', href:'/admin/analytics', icon:'◷'},
  {key:'seo',label:'SEO Management', href:'/admin/seo', icon:'⌕'},
  {key:'earnings',label:'Earnings & Payments', href:'/admin/earnings', icon:'◈'},
  {key:'settings',label:'Settings', href:'/admin/settings', icon:'⚙'},
] as const;
export type SectionKey = typeof SECTIONS[number]['key'];
