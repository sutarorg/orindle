export const advertiserNav = [
  { key: "overview", label: "Overview", href: "/advertiser", icon: "◫" },
  { key: "profile", label: "Business Profile", href: "/advertiser/profile", icon: "▤" },
  { key: "creatives", label: "My Advertisement", href: "/advertiser/creatives", icon: "▧" },
  { key: "reports", label: "Performance", href: "/advertiser/reports", icon: "◷" },
  { key: "billing", label: "Subscription & Billing", href: "/advertiser/billing", icon: "◈" },
  { key: "account", label: "Account Settings", href: "/advertiser/account", icon: "⚙" },
] as const;
export type AdvertiserSection = (typeof advertiserNav)[number]["key"];
