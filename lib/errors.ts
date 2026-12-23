/** Messages for 'ORD:<code>' errors raised by SQL and server code. */
const MESSAGES: Record<string, string> = {
  unauthenticated: 'Sign in to continue.',
  unverified: 'Verify your email address before doing this.',
  account_inactive: 'This account is suspended or deactivated.',
  forbidden: 'You do not have permission to do this.',
  mfa_required: 'This action requires a second sign-in factor.',
  not_found: 'That item was not found or is no longer available.',
  not_editable: 'This listing can no longer be edited.',
  conflict: 'This record changed since you opened it. Reload and try again.',
  invalid_transition: 'That action is not available in the current state.',
  quota_exceeded: 'You have reached your plan’s active listing limit. Pause or sell a listing first.',
  photo_limit: 'A listing can have at most five photos.',
  photo_required: 'Add at least one photo before submitting.',
  incomplete: 'Complete the title (5+ characters), description (20+ characters), price, condition, state and city first.',
  invalid_category: 'Choose an available category.',
  too_many_drafts: 'You have too many unfinished drafts. Delete some first.',
  duplicate: 'You already sent this. Please wait before sending it again.',
  own_listing: 'You cannot send an enquiry on your own listing.',
  invalid_phone: 'Enter a 10-digit Indian mobile number.',
  phone_required: 'Add a phone number before showing Call or WhatsApp.',
  username_taken: 'That username is not available.',
  reason_required: 'Write a reason of at least five characters.',
  invalid_value: 'That value is not allowed.',
  rate_limited: 'Too many attempts. Please wait and try again.',
  invalid_image: 'Upload a JPEG, PNG or WebP photo between 200 and 8000 pixels, up to 8 MB.',
  not_configured: 'This cannot be done until an administrator configures the required setting (listing duration).',
  consent_required: 'Accept the current Terms and Privacy notice in Settings before doing this.',
  legal_hold: 'This account is under a legal hold and cannot be erased.',
  active_subscription: 'This account has an active paid period. Resolve it before erasing.',
  no_request: 'There is no open privacy request from this account.',
  body_too_large: 'Each photo must be 8 MB or smaller.',
  unavailable: 'This service is temporarily unavailable. Nothing was changed.',
  subscription_open: 'You already have a Premium subscription or checkout in progress.',
  subscription_state: 'This checkout is no longer open. Reload the page and try again.',
  subscription_conflict: 'This checkout was already started elsewhere. Reload the page to continue.',
  invalid_event: 'The event could not be accepted.',
  plan_mismatch: 'The payment plan does not match this service. Nothing was changed.',
};

export function errorCode(error: unknown): string {
  const match = error instanceof Error ? /ORD:([a-z_0-9]+)/.exec(error.message) : null;
  return match?.[1] ?? 'unknown';
}

export function errorMessage(error: unknown): string {
  return MESSAGES[errorCode(error)] ?? 'Something went wrong. Nothing was confirmed; please try again.';
}
export const messageFor = (code: string) => MESSAGES[code] ?? MESSAGES.unavailable;
