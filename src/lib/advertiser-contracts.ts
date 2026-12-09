/** Advertiser-safe DTOs only. Stage 4 enforces identity, ownership and all validations server-side. */
export type ServiceResult<T> = { status:'ready'; data:T } | { status:'not_connected'; message:string } | { status:'error'; message:string };
export type MembershipStatus = 'pending_setup' | 'awaiting_payment' | 'creative_review' | 'active' | 'past_due' | 'paused' | 'canceled' | 'expired';
export type CreativeApprovalStatus = 'not_uploaded' | 'pending_review' | 'approved' | 'rejected' | 'paused' | 'archived';
export interface AdvertiserProfile { businessName:string; website:string; description:string; industry:string; contactName:string; contactEmail:string; country:string; publicLabel?:string }
export interface MembershipSummary { productName:string; currency:'USD'; monthlyPriceCents:number; status:MembershipStatus; paidThrough?:string; nextRenewal?:string }
export interface AdvertiserCreative { status:CreativeApprovalStatus; imageUrl?:string; destinationUrl:string; displayName:string; altText:string; rejectionReason?:string }
export interface CreativeUploadRequest { file:File; destinationUrl:string; displayName:string; altText:string }
export interface AdvertiserReport { from:string; to:string; served:number; viewable:number; clicks:number; servedCtr:number | null; viewableCtr:number | null }
export interface BillingRecord { date:string; amountCents:number; currency:string; state:string; description:string }
export interface AdvertiserService {
 getProfile():Promise<ServiceResult<AdvertiserProfile>>;
 saveProfile(profile:AdvertiserProfile):Promise<ServiceResult<AdvertiserProfile>>;
 getMembership():Promise<ServiceResult<MembershipSummary>>;
 getCreative():Promise<ServiceResult<AdvertiserCreative>>;
 uploadCreative(input:CreativeUploadRequest):Promise<ServiceResult<AdvertiserCreative>>;
 getReport(from:string,to:string):Promise<ServiceResult<AdvertiserReport>>;
 billingHistory():Promise<ServiceResult<BillingRecord[]>>;
 checkout():Promise<ServiceResult<{url:string}>>;
 portal():Promise<ServiceResult<{url:string}>>;
}
const disconnected = {status:'not_connected',message:'This service is not connected yet. Nothing has been saved or sent.'} as const;
export const advertiserService:AdvertiserService = {
 async getProfile(){return disconnected}, async saveProfile(){return disconnected}, async getMembership(){return disconnected},
 async getCreative(){return disconnected}, async uploadCreative(){return disconnected}, async getReport(){return disconnected},
 async billingHistory(){return disconnected}, async checkout(){return disconnected}, async portal(){return disconnected},
};
