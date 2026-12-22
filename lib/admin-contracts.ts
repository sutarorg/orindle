/** Admin capability names and page metadata types. */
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
