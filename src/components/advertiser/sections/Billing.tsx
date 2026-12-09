import { loadAdvertiserSnapshot } from "@/lib/advertiser/data";
import { Card, Empty, Rules, money } from "@/components/admin/ui";

/**
 * Subscription & Billing.
 *
 * Membership state is read from the provider-verified local record only. Checkout
 * and the customer portal require Dodo Payments credentials; until they are
 * configured the buttons are absent (not fake-disabled) and the requirement is
 * stated plainly.
 */
export default async function AdvertiserBilling({ userId }: { userId: string }) {
  const snapshot = await loadAdvertiserSnapshot(userId);
  const membership = snapshot.membership;
  const capacity = snapshot.capacity;
  const dodoConfigured = Boolean(process.env.DODO_PAYMENTS_API_KEY);
  const full = capacity.active >= capacity.capacity;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <div className="admin-eyebrow">ORINDLE / ADVERTISER</div>
          <h1 className="admin-heading">Subscription &amp; Billing</h1>
          <p className="admin-description">
            One membership, one price, one shared advertising pool.
          </p>
        </div>
        <span className="admin-chip">{membership ? membership.status : "Not subscribed"}</span>
      </div>

      <div className="admin-grid">
        <Card title="Orindle Advertising Membership" subtitle={`${money(capacity.priceCents, capacity.currency)} per month`}>
          <Rules
            items={[
              ["Price", `${money(capacity.priceCents, capacity.currency)} USD / month, recurring`],
              ["Status", membership ? membership.status : "No membership on record"],
              ["Paid through", membership?.periodEnd ? membership.periodEnd.slice(0, 10) : "—"],
              [
                "Renewal",
                membership?.cancelAtPeriodEnd
                  ? "Cancels at the end of the current period"
                  : membership
                    ? "Renews monthly until canceled"
                    : "—",
              ],
              ["Capacity", `${capacity.active} of ${capacity.capacity} memberships in use`],
            ]}
          />

          <div className="admin-space">
            {!dodoConfigured ? (
              <p className="advertiser-help">
                Card checkout is not enabled on this deployment yet: the Dodo Payments
                credentials have not been configured. No payment can be taken and no
                button is offered that would fail. Contact{" "}
                <a className="text-accent hover:underline" href="mailto:tejassutar.business@gmail.com">
                  tejassutar.business@gmail.com
                </a>{" "}
                to join the waitlist.
              </p>
            ) : full && !membership ? (
              <p className="advertiser-help">
                The launch capacity of {capacity.capacity} paid memberships is currently full.
                Checkout stays closed until a place frees up.
              </p>
            ) : (
              <p className="advertiser-help">
                Checkout is processed by Dodo Payments. Your membership activates only after a
                verified provider webhook confirms payment — returning from checkout does not
                activate it.
              </p>
            )}
          </div>
        </Card>

        <Card title="What the membership includes">
          <Rules
            items={[
              ["Rotation", "One approved banner in the shared pool"],
              ["Position", "Not selectable — delivery is balanced fairly"],
              ["Guarantee", "No impressions, clicks or position are guaranteed"],
              ["Cancellation", "Cancels at the end of the paid period"],
              ["Refunds", "Handled under Orindle's published terms"],
            ]}
          />
        </Card>
      </div>

      <div className="admin-space">
        <Card title="Payment history">
          <Empty
            title="No payment records to display"
            body="Invoices and receipts appear here once Dodo Payments is configured and verified subscription events exist for your account."
          />
        </Card>
      </div>
    </>
  );
}
