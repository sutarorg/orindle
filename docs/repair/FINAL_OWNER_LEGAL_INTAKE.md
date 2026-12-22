# Owner and counsel intake

Put secrets only in provider dashboards. Items marked **env** are hosting variables.

## Operator (displayed on the site)
- Legal entity name, registration type, GSTIN if any (**env** `LEGAL_ENTITY_NAME`)
- Headquarters and every branch address (**env** `LEGAL_ENTITY_ADDRESS`)
- Customer care email and phone (**env**). The rules mention landline and mobile.
- Grievance officer name, email, phone (**env**)

## Counsel decisions
1. Is ORINDLE a marketplace e-commerce entity, and which duties apply to private sellers? (findings O-01)
2. Seller and goods disclosures: which fields are mandatory, for whom, and what is shown publicly?
3. Approve the exact Terms and Privacy text, then run `supabase/scripts/approve-policy.sql`. Any later text change needs a new approval.
4. Grievance timings (ceilings in the app: 48 hours, 30 days), listing duration, retention periods, erasure and legal-hold procedure.
5. Ranking explanation and "Sponsored" wording; dark-pattern self-audit and certificate.
6. National Consumer Helpline convergence registration.
7. DPDP readiness before 13 May 2027.
8. Premium: price incl. GST, renewal, cancellation, refund, invoices, e-mandate flow, written provider approval.
