import type { AdvertiserProfile } from './advertiser-contracts';
export const MAX_CREATIVE_BYTES = 500 * 1024;
export function isSafeWebUrl(value:string):boolean { try { const url=new URL(value); return (url.protocol==='https:' || url.protocol==='http:') && !!url.hostname && !url.username && !url.password; } catch { return false; } }
export function validateProfile(p:AdvertiserProfile):Partial<Record<keyof AdvertiserProfile,string>> {
 const errors:Partial<Record<keyof AdvertiserProfile,string>>={};
 if(!p.businessName.trim()) errors.businessName='Enter your business name.';
 if(!isSafeWebUrl(p.website.trim())) errors.website='Enter a complete http or https website URL.';
 if(!p.description.trim()) errors.description='Describe your business.';
 if(!p.industry.trim()) errors.industry='Enter your industry or category.';
 if(!p.contactName.trim()) errors.contactName='Enter a contact name.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.contactEmail.trim())) errors.contactEmail='Enter a valid contact email.';
 if(!p.country.trim()) errors.country='Enter a country or region.';
 return errors;
}
export function validateCreativeFile(file:Pick<File,'size'|'type'>):string | null {
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)) return 'Choose a PNG, JPEG or WebP image.';
 if(file.size === 0 || file.size > MAX_CREATIVE_BYTES) return 'Choose an image no larger than 500 KB.';
 return null;
}
