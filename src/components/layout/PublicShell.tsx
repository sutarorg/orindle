import { RAILS_INLINE_SCRIPT } from "@/lib/rails";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";
import OfflineIndicator from "./OfflineIndicator";
import FixtureBanner from "./FixtureBanner";
import DesktopAdRails from "@/components/ads/DesktopAdRails";

export default function PublicShell({ children }: { children: React.ReactNode }) {
  return <><script dangerouslySetInnerHTML={{ __html: RAILS_INLINE_SCRIPT }} />
    <a href="#main" className="skip-link">Skip to content</a>
    <div className="orindle-shell"><DesktopAdRails side="left" /><div className="orindle-panel">
      <FixtureBanner /><PublicHeader /><main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main><PublicFooter />
    </div><DesktopAdRails side="right" /></div><OfflineIndicator />
    <JsonLd data={websiteJsonLd()} /><JsonLd data={organizationJsonLd()} />
  </>;
}
