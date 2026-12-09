/** Stage 4 must enforce authorization for every operation. No data source exists in Stage 2. */
export type AdminResult<T> = { status: 'ready'; data: T } | { status: 'not_connected'; source: string } | { status: 'error'; message: string };
export type AdminArticleStatus = 'draft' | 'needs_review' | 'approved' | 'published' | 'archived';
export interface AdminArticle { id: string; title: string; slug: string; category: string; status: AdminArticleStatus; updatedAt: string; publishedAt?: string }
export interface AdminMetric { value: number; source: 'supabase' | 'dodo' | 'ga4' | 'ledger' | 'search-console'; period?: string }
export interface AdminIntegration { name: string; state: 'connected' | 'disconnected' | 'unknown'; checkedAt?: string }
export interface AdminService {
  overview(): Promise<AdminResult<Record<string, AdminMetric>>>;
  articles(filters: { query?: string; status?: AdminArticleStatus; page: number }): Promise<AdminResult<{ records: AdminArticle[]; total: number }>>;
  importBatch(file: File): Promise<AdminResult<{ batchId: string }>>;
  integrationStates(): Promise<AdminResult<AdminIntegration[]>>;
}
export const adminService: AdminService = {
  async overview() { return { status: 'not_connected', source: 'Reporting sources' }; },
  async articles() { return { status: 'not_connected', source: 'Supabase editorial data' }; },
  async importBatch() { return { status: 'not_connected', source: 'Editorial import service' }; },
  async integrationStates() { return { status: 'not_connected', source: 'Integration checks' }; },
};
