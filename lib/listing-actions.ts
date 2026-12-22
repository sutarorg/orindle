/** Buttons offered per status. The database enforces the real state machine. */
export const ACTIONS: Record<string, [string, string][]> = {
  draft: [['submit', 'Submit for review'], ['archive', 'Delete']], rejected: [['submit', 'Resubmit'], ['archive', 'Delete']],
  pending_review: [['withdraw', 'Withdraw'], ['archive', 'Delete']], published: [['pause', 'Pause'], ['sold', 'Mark sold'], ['archive', 'Delete']],
  paused: [['resume', 'Resume'], ['sold', 'Mark sold'], ['archive', 'Delete']], expired: [['renew', 'Renew'], ['archive', 'Delete']], sold: [['archive', 'Delete']],
};
export const label = (s: string) => (s === '' ? 'All' : s.replace('_', ' ').replace(/^./, (c) => c.toUpperCase()));
