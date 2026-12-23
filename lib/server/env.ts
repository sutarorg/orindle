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
    razorpay: {
      keyId: read('RAZORPAY_KEY_ID'), keySecret: read('RAZORPAY_KEY_SECRET'), webhookSecret: read('RAZORPAY_WEBHOOK_SECRET'),
      planId: read('RAZORPAY_PLAN_ID'), mode: read('RAZORPAY_MODE')?.toLowerCase(), approvalRef: read('RAZORPAY_APPROVAL_REF'),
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
    // Distinct payment states; booleans only, never values or identifiers. See RAZORPAY_IMPLEMENTATION_PLAN.md.
    payments: paymentsReadiness(),
  };
}

/**
 * Payment readiness as separate facts. `credentials` alone never opens checkout:
 * `live` additionally requires the recorded written approval, and mode must agree with the environment.
 */
export function paymentsReadiness() {
  const e = env();
  const mode = e.razorpay.mode === 'live' || e.razorpay.mode === 'test' ? e.razorpay.mode : null;
  const credentials = Boolean(e.razorpay.keyId && e.razorpay.keySecret && e.razorpay.webhookSecret && e.razorpay.planId);
  // test keys must never run in production; live keys only in production.
  const modeConsistent = mode === 'live' ? e.appEnv === 'production' : mode === 'test' && e.appEnv !== 'production';
  const approvalRecorded = Boolean(e.razorpay.approvalRef?.trim());
  return {
    code: true,
    credentials,
    modeConsistent,
    approvalRecorded,
    // Stays false here: only a succeeded reconciliation run (worker_runs, shown on the health page) proves reachability.
    providerReachable: false,
    webhookConfigured: Boolean(e.razorpay.webhookSecret),
    liveEnabled: mode === 'live' && e.appEnv === 'production' && credentials && approvalRecorded,
  };
}

export type PaymentsReadiness = ReturnType<typeof paymentsReadiness>;

/** Fail-closed checkout gate: credentials, mode consistency, and approval before any live charge. */
export function paymentsGate(): { open: boolean; mode: 'test' | 'live' | null; reason: string } {
  const r = paymentsReadiness();
  const mode = env().razorpay.mode === 'live' ? 'live' : env().razorpay.mode === 'test' ? 'test' : null;
  if (!r.credentials || mode === null) return { open: false, mode, reason: 'not_configured' };
  if (!r.modeConsistent) return { open: false, mode, reason: 'mode_mismatch' };
  if (mode === 'live' && !r.approvalRecorded) return { open: false, mode, reason: 'approval_missing' };
  if (mode === 'live' && env().appEnv !== 'production') return { open: false, mode, reason: 'not_production' };
  return { open: true, mode, reason: 'ok' };
}

export const emailConfigured = () => Boolean(env().resendKey && env().resendFrom);
