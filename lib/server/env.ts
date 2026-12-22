import 'server-only';

/** All values are server-side. Nothing here is exposed to browser bundles. */
export type AppEnv = 'development' | 'test' | 'staging' | 'production';
const read = (name: string) => process.env[name]?.trim() || undefined;

export const REQUIRED = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'DATABASE_URL', 'SITE_URL', 'APP_SECRET'] as const;

export function env() {
  return {
    appEnv: (read('APP_ENV') ?? (process.env.NODE_ENV === 'production' ? 'production' : 'development')) as AppEnv,
    supabaseUrl: read('SUPABASE_URL'),
    publishableKey: read('SUPABASE_PUBLISHABLE_KEY'),
    serviceKey: read('SUPABASE_SERVICE_ROLE_KEY'),
    databaseUrl: read('DATABASE_URL'),
    siteUrl: read('SITE_URL')?.replace(/\/$/, ''),
    appSecret: read('APP_SECRET'),
    cronSecret: read('CRON_SECRET'),
    trustedIpHeader: read('TRUSTED_IP_HEADER')?.toLowerCase() ?? (process.env.VERCEL ? 'x-real-ip' : undefined),
    resendKey: read('RESEND_API_KEY'),
    resendFrom: read('RESEND_FROM_EMAIL'),
    resendWebhookSecret: read('RESEND_WEBHOOK_SECRET'),
    resendApiUrl: read('RESEND_API_URL') ?? 'https://api.resend.com',
    legal: {
      name: read('LEGAL_ENTITY_NAME'), address: read('LEGAL_ENTITY_ADDRESS'), careEmail: read('CUSTOMER_CARE_EMAIL'),
      carePhone: read('CUSTOMER_CARE_PHONE'), officerName: read('GRIEVANCE_OFFICER_NAME'), officerEmail: read('GRIEVANCE_OFFICER_EMAIL'),
      officerPhone: read('GRIEVANCE_OFFICER_PHONE'),
    },
  };
}

export const missingConfig = () => REQUIRED.filter((name) => !read(name) || (name === 'APP_SECRET' && read(name)!.length < 32));
export const isConfigured = () => missingConfig().length === 0;
/** Independent gates: one capability being configured says nothing about another. Names only, never values. */
export function readiness() {
  const e = env();
  const url = (value?: string) => { try { return Boolean(value && ['http:', 'https:'].includes(new URL(value).protocol)); } catch { return false; } };
  const strict = e.appEnv === 'production' || e.appEnv === 'staging';
  return {
    core: isConfigured() && url(e.supabaseUrl) && url(e.siteUrl) && (!strict || e.siteUrl!.startsWith('https:')),
    emailSending: Boolean(e.resendKey && e.resendFrom),
    emailWebhook: Boolean(e.resendWebhookSecret),
    scheduler: (e.cronSecret?.length ?? 0) >= 32,
    operatorDetails: Object.values(e.legal).every(Boolean),
    trustedProxy: Boolean(e.trustedIpHeader),
    payments: false, // No provider adapter exists.
  };
}

export const emailConfigured = () => Boolean(env().resendKey && env().resendFrom);
