import { describe, expect, it } from 'vitest';
import { isSafeWebUrl, validateCreativeFile, validateProfile } from './advertiser-validation';
const profile={businessName:'Example',website:'https://example.com',description:'Company',industry:'Software',contactName:'Reader',contactEmail:'reader@example.com',country:'India'};
describe('advertiser local validation',()=>{
 it('accepts complete profile',()=>expect(validateProfile(profile)).toEqual({}));
 it('rejects missing required fields',()=>expect(Object.keys(validateProfile({...profile,businessName:'',website:'',contactEmail:''}))).toEqual(['businessName','website','contactEmail']));
 it('permits web protocols and excludes credentials',()=>{expect(isSafeWebUrl('https://example.com/path')).toBe(true);expect(isSafeWebUrl('javascript:alert(1)')).toBe(false);expect(isSafeWebUrl('https://user:pass@example.com')).toBe(false)});
 it('checks file type and size',()=>{expect(validateCreativeFile({type:'image/png',size:500})).toBeNull();expect(validateCreativeFile({type:'image/svg+xml',size:50})).toBeTruthy();expect(validateCreativeFile({type:'image/jpeg',size:512001})).toBeTruthy()});
});
