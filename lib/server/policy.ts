import 'server-only';
import { createHash } from 'node:crypto';
import { policyDocuments } from '@/lib/policies';
import { asViewer } from './db';

/** Hash of the exact Terms and Privacy text in this build. Approval is bound to it. */
export const policyHash = () => createHash('sha256').update(JSON.stringify([policyDocuments.terms, policyDocuments.privacy])).digest('hex');

/** The approved version in force, or null when none is approved or the deployed text differs from it. */
export async function approvedPolicy() {
  const [row] = await asViewer(null, (q) => q<{ version: string; content_hash: string }>(
    'select version, content_hash from public.policy_versions where effective_at <= now() order by effective_at desc, version desc limit 1'));
  return row && row.content_hash === policyHash() ? row.version : null;
}
