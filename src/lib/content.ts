import type { Category, PublicSiteSettings, TopicCluster } from "./types";

/**
 * Static editorial metadata (site settings, categories, topics, navigation).
 * This is written editorial copy — never fake articles or fake statistics.
 */

export const SITE: PublicSiteSettings = {
  siteName: "Orindle News",
  domain: "https://orindle.com",
  byline: "Orindle Editorial Team",
  contactEmailPublic: "tejassutar.business@gmail.com",
  advertise: {
    monthlyPriceUsd: 99,
    maxActiveMemberships: 20,
    positionSelection: false,
    guarantees: false,
  },
};

export const SITE_TAGLINE =
  "Technology, AI and business developments shaping how people work, earn, build and innovate.";

export const CATEGORIES: Category[] = [
  {
    slug: "ai-technology",
    name: "AI & Technology",
    shortName: "AI & Tech",
    description:
      "Artificial intelligence, platforms, infrastructure and the people building them.",
    intro:
      "Artificial intelligence is reshaping software, work and business faster than any technology cycle in a generation. Our AI & Technology coverage tracks model releases, practical tooling, infrastructure economics and the real limits behind the headlines — written for readers who need to separate durable shifts from weekly noise.",
  },
  {
    slug: "software-productivity",
    name: "Software & Productivity",
    shortName: "Software",
    description:
      "Applications, workflows and systems that make individuals and teams faster.",
    intro:
      "Good software disappears into the work it supports. This section reviews the applications, automations and workflows that genuinely save time — and calls out the ones that only add subscription fatigue. Expect hands-on evaluations, honest limitations and setup guidance you can actually follow.",
  },
  {
    slug: "entrepreneurship",
    name: "Entrepreneurship & Making Money",
    shortName: "Business",
    description:
      "Building small businesses, online income and sustainable independent work.",
    intro:
      "From solo freelancers to small teams, this section covers how people actually earn online: service businesses, digital products, content ventures and the unglamorous operational work behind them. We focus on repeatable methods, realistic economics and the trade-offs every founder makes.",
  },
  {
    slug: "marketing-ecommerce",
    name: "Marketing & E-commerce",
    shortName: "Marketing",
    description:
      "Search, social, storefronts and the channels that move products.",
    intro:
      "Reach is rented; audiences are owned. Our Marketing & E-commerce reporting examines search strategy, paid channels, storefront platforms and retention tactics — with special attention to what changes when AI-generated content floods every channel and quality becomes the differentiator.",
  },
  {
    slug: "future-of-work",
    name: "Future of Work & Digital Economy",
    shortName: "Future of Work",
    description:
      "How automation, platforms and new models are changing careers and companies.",
    intro:
      "Automation, remote infrastructure and platform labour are rewriting the terms of careers and companies alike. This section follows the evidence — hiring data, policy shifts, tool adoption — to explain what is actually changing in how people work, and what remains stubbornly human.",
  },
];

export const TOPICS: TopicCluster[] = [
  {
    slug: "generative-ai-workflows",
    name: "Generative AI Workflows",
    intro:
      "A practical hub on putting generative models to work: prompting patterns that hold up in production, review steps that catch confident mistakes, and team workflows where AI accelerates drafts without lowering editorial or engineering standards.",
    relatedCategorySlugs: ["ai-technology", "software-productivity"],
  },
  {
    slug: "small-business-automation",
    name: "Small-Business Automation",
    intro:
      "A hub for owners and operators: which repetitive tasks — invoicing, support triage, inventory alerts, reporting — are worth automating first, how to evaluate tools on total cost rather than feature lists, and where manual judgement still beats a script.",
    relatedCategorySlugs: ["entrepreneurship", "software-productivity"],
  },
  {
    slug: "freelance-tech-careers",
    name: "Freelance Tech Careers",
    intro:
      "A hub for independent professionals: positioning, pricing and pipeline for technical freelancers, plus the operating basics — contracts, tooling, cash-flow buffers — that keep solo practices resilient through slow quarters.",
    relatedCategorySlugs: ["entrepreneurship", "future-of-work"],
  },
  {
    slug: "ecommerce-operations",
    name: "E-commerce Operations",
    intro:
      "A hub on the machinery behind online stores: catalogue quality, fulfilment choices, returns economics and the measurement stacks that tell you which channels actually contribute profit rather than vanity traffic.",
    relatedCategorySlugs: ["marketing-ecommerce", "entrepreneurship"],
  },
];

export interface NavLink {
  href: string;
  label: string;
}

export const PRIMARY_NAV: NavLink[] = [
  { href: "/", label: "Home" },
  ...CATEGORIES.map((c) => ({ href: `/category/${c.slug}`, label: c.shortName })),
];

export const FOOTER_COMPANY_LINKS: NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/advertise", label: "Advertise" },
  { href: "/editorial-policy", label: "Editorial Policy" },
  { href: "/fact-checking", label: "Fact Checking" },
  { href: "/corrections", label: "Corrections" },
];

export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/cookies", label: "Cookie Notice" },
  { href: "/advertising-disclosure", label: "Advertising Disclosure" },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getTopic(slug: string): TopicCluster | undefined {
  return TOPICS.find((t) => t.slug === slug);
}
