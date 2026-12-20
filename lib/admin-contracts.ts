/** Proposed typed admin data and action contracts. No admin API or staff session exists in this frontend stage. */
export type AdminCapability =
  | 'admin.overview.read'
  | 'admin.listings.read' | 'admin.listings.review' | 'admin.listings.remove' | 'admin.listings.restore' | 'admin.listings.feature'
  | 'admin.users.read' | 'admin.users.suspend' | 'admin.users.reactivate'
  | 'admin.categories.read' | 'admin.categories.manage'
  | 'admin.subscriptions.read' | 'admin.payments.read' | 'admin.payments.refund'
  | 'admin.featured.read' | 'admin.featured.manage'
  | 'admin.reports.read' | 'admin.reports.resolve'
  | 'admin.support.read' | 'admin.support.assign' | 'admin.support.respond'
  | 'admin.contact.read' | 'admin.contact.retry-delivery'
  | 'admin.content.read' | 'admin.content.manage'
  | 'admin.seo.read' | 'admin.seo.manage'
  | 'admin.settings.read' | 'admin.settings.manage'
  | 'admin.audit.read' | 'admin.health.read';

export type AdminRole = 'support' | 'moderator' | 'catalogue-manager' | 'billing-operator' | 'content-editor' | 'analyst' | 'administrator';
export type SortDirection = 'asc' | 'desc';
export interface AdminListQuery { q?: string; filters?: Record<string, string[]>; sort?: string; direction?: SortDirection; cursor?: string; limit?: number; }
export interface Freshness { asOf: string; source: string; }

/** Each resource view must distinguish a real authorized empty result from integration/access failure. */
export type AdminResourceState<T> =
  | { status: 'loading'; requestId?: string }
  | { status: 'ready'; data: T; freshness: Freshness }
  | { status: 'empty'; freshness: Freshness }
  | { status: 'partial'; data: T; unavailableSections: string[]; freshness: Freshness }
  | { status: 'unavailable'; reason: 'not-configured' | 'service-error'; incidentRef?: string }
  | { status: 'unauthenticated'; reason: 'signed-out' | 'expired' | 'revoked' }
  | { status: 'forbidden'; requiredCapability: AdminCapability }
  | { status: 'not-found' };

export type AdminActionResult<T> =
  | { status: 'succeeded'; data: T; auditId: string }
  | { status: 'validation-error'; fieldErrors: Record<string, string[]> }
  | { status: 'conflict'; currentVersion: string; message: string }
  | { status: 'forbidden'; requiredCapability: AdminCapability }
  | { status: 'unavailable'; incidentRef?: string };

export type ListingStatus = 'draft' | 'pending_review' | 'active' | 'sold' | 'expired' | 'rejected' | 'archived' | 'removed';
export interface AdminListingRow { id: string; title: string; sellerDisplayName: string; sellerId: string; categoryPath: string[]; locality: string | null; city: string | null; priceAmount: number; currency: 'INR'; status: ListingStatus; createdAt: string; updatedAt: string; }
export interface AdminListingDetail extends AdminListingRow { description: string; priceType: 'fixed' | 'negotiable' | 'free' | 'contact'; condition: 'new' | 'used' | null; photoUrls: string[]; sellerPublicState: string; reportIds: string[]; moderationHistory: Array<{ action: string; actorDisplay: string; reason: string | null; createdAt: string }>; version: string; }
export interface AdminReportRow { id: string; targetType: 'listing' | 'account' | 'complaint'; targetId: string; category: string; status: 'open' | 'in_review' | 'resolved' | 'dismissed' | 'appealed'; severity: 'low' | 'normal' | 'high' | 'urgent'; createdAt: string; reporterCount?: number; }
export interface AdminUserRow { id: string; displayName: string | null; roleLabels: string[]; accountStatus: 'active' | 'suspended' | 'deactivated' | 'pending'; joinedAt: string; listingCount: number; subscriptionStatus: string | null; }
export interface AdminUserDetail extends AdminUserRow { safeContactSummary?: string; listings: AdminListingRow[]; reportIds: string[]; subscriptionSummary?: string; supportCaseIds: string[]; auditRefs: string[]; }
export interface AdminCategoryRow { id: string; parentId: string | null; name: string; slug: string; active: boolean; sortOrder: number; supportedAttributes: string[]; publishedListingCount: number; version: string; }
export interface AdminSubscriptionRow { id: string; userId: string; plan: 'free' | 'premium'; provider: string | null; status: string; currentPeriodStart: string | null; currentPeriodEnd: string | null; renewalState: string | null; cancellationState: string | null; currency: 'INR'; amount: number; }
export interface AdminPaymentRow { id: string; userId: string; provider: string; externalReference: string; amount: number; currency: 'INR'; status: string; refundState: string | null; chargebackState: string | null; createdAt: string; settledAt: string | null; }
export interface AdminSupportCaseRow { id: string; subject: string; status: string; priority: string; assignedStaffId: string | null; requesterId: string; createdAt: string; updatedAt: string; responseSlaAt: string | null; }
export interface AdminContactMessageRow { id: string; name: string; email: string; subject: string; message: string; receivedAt: string; persistenceState: string; emailDeliveryState: 'not-attempted' | 'queued' | 'accepted' | 'delivered' | 'bounced' | 'failed'; retryCount: number; }
export interface AdminAuditEvent { id: string; occurredAt: string; actorId: string; actorRole: string; action: string; targetType: string; targetId: string; reason: string | null; result: 'succeeded' | 'denied' | 'failed'; correlationId: string; }
export interface AdminSystemProbe { service: 'database' | 'storage' | 'email' | 'payment-webhook' | 'scheduled-tasks'; state: 'unknown' | 'not-configured' | 'degraded' | 'healthy'; checkedAt: string | null; durationMs: number | null; incidentRef: string | null; }

export type AdminPageKey =
  | 'overview' | 'listings' | 'listing-detail' | 'pending-moderation' | 'reported-listings' | 'removed-listings'
  | 'users' | 'user-detail' | 'categories' | 'subscriptions' | 'payments' | 'featured-listings'
  | 'reports' | 'support' | 'contact-messages' | 'content' | 'seo-pages' | 'settings' | 'audit-logs' | 'system-health';

export interface AdminPageDefinition {
  key: AdminPageKey;
  title: string;
  route: string;
  summary: string;
  capability: AdminCapability;
  fieldLabels: string[];
  sensitivity: 'operational' | 'user-content' | 'personal-data' | 'financial' | 'security';
}
