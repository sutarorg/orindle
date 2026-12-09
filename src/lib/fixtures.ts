/**
 * TEST FIXTURES — NOT PRODUCTION CONTENT.
 *
 * These sample articles exist solely so automated QA can exercise populated UI states
 * (grids, article template, search, pagination, related stories). They are served only
 * when ORINDLE_ENABLE_TEST_FIXTURES=1 (test/QA environments), never in production, and
 * the shell renders a visible test banner whenever they are active.
 *
 * Slugs are prefixed "fixture-" so they can never be confused with published articles.
 */

import type { Article } from "./types";

export const FIXTURE_ARTICLES: Article[] = [
  {
    slug: "fixture-small-models-move-onto-devices",
    title: "Small language models are moving onto everyday devices",
    dek: "A look at why compact models running locally are becoming the default for routine productivity tasks — and where they still fall short of cloud systems.",
    categorySlug: "ai-technology",
    topicSlugs: ["generative-ai-workflows"],
    tags: ["on-device-ai", "models", "privacy"],
    status: "published",
    publishedAt: "2026-12-02T09:00:00.000Z",
    readingTimeMinutes: 6,
    heroImage: {
      src: "/art/editorial-abstract.jpg",
      alt: "Abstract illustration of grey editorial columns connected by thin blue lines",
      caption: "Illustration — abstract editorial artwork (AI-generated, decorative).",
      width: 1536,
      height: 1024,
    },
    body: [
      {
        type: "paragraph",
        text: "For two years the default assumption was simple: serious language model work happens in the cloud, on someone else's accelerators. That assumption is quietly eroding. Compact models tuned for narrow tasks now run comfortably on laptops and phones, handling drafting, summarisation and classification without a round trip to a data centre.",
      },
      {
        type: "heading",
        level: 2,
        text: "Why local beats round-trip",
      },
      {
        type: "paragraph",
        text: "Latency is the most visible benefit, but it is not the only one. Local inference keeps sensitive drafts on the device, works on a plane, and removes a per-token cost from workflows that run hundreds of times a day. For a small business owner rewriting invoice emails, the cloud's extra fluency rarely justifies the friction.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "No network dependency for routine drafting and extraction tasks",
          "Sensitive text never leaves the device by default",
          "Predictable cost: one download instead of metered tokens",
          "Works with the operating system's own permissions model",
        ],
      },
      {
        type: "heading",
        level: 2,
        text: "Where local models still struggle",
      },
      {
        type: "paragraph",
        text: "Long-context reasoning, tool use and consistent instruction-following remain stronger in larger hosted systems. The practical pattern emerging is a split: local models absorb high-volume, low-risk work, while cloud models are reserved for the occasional task that genuinely needs them.",
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-1",
      },
      {
        type: "paragraph",
        text: "The interesting question for readers is not which side wins, but how quickly the boundary moves. Every quarter, tasks that used to require a cloud call fit comfortably inside a thermal budget.",
      },
      {
        type: "quote",
        text: "The best model for a task is the smallest one that finishes it reliably.",
        attribution: "Fixture attribution for QA",
      },
      {
        type: "paragraph",
        text: "Teams evaluating the shift should start with a task inventory: what runs daily, what touches private data, and what actually fails when the model is smaller. The answers usually define the migration order.",
      },
    ],
    sources: [
      {
        title: "Fixture source entry for QA rendering",
        url: "https://example.com/fixture-source",
        publisher: "Example Publisher",
        accessedAt: "2026-12-01",
      },
    ],
  },
  {
    slug: "fixture-guide-evaluate-ai-vendors",
    title: "How to evaluate an AI vendor without a data-science team",
    dek: "A procurement checklist for small teams: data handling, exit costs, evaluation discipline and the questions that reveal more than a demo.",
    categorySlug: "ai-technology",
    topicSlugs: ["generative-ai-workflows", "small-business-automation"],
    tags: ["procurement", "guide", "ai-tools"],
    status: "published",
    publishedAt: "2026-11-24T10:30:00.000Z",
    readingTimeMinutes: 8,
    body: [
      {
        type: "paragraph",
        text: "Demos are designed to impress; due diligence is designed to inform. Before a small organisation commits to an AI vendor, a handful of structured questions will surface most of the real risk without requiring an in-house research team.",
      },
      {
        type: "heading",
        level: 2,
        text: "Start with the data boundary",
      },
      {
        type: "paragraph",
        text: "Ask exactly what leaves your environment, where it is stored, how long it is retained and whether your inputs are used to train shared models. Vendors with crisp answers publish them; vague answers are themselves information.",
      },
      {
        type: "heading",
        level: 2,
        text: "Test with your own tasks",
      },
      {
        type: "paragraph",
        text: "Run a two-week evaluation on a representative slice of real work — not the vendor's showcase set. Score outputs for accuracy, revision rate and time saved. If nobody on the team can articulate the failure modes after two weeks, the trial was too small.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Define five recurring tasks and their acceptable error rates",
          "Run the same tasks with and without the tool",
          "Log every human correction as a cost, not a footnote",
          "Price the full year, including implementation and review time",
          "Document an exit path before signing",
        ],
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-2",
      },
      {
        type: "paragraph",
        text: "Exit costs deserve special attention. Export formats, contract length and the fate of retained data determine whether a pilot can become a permanent workflow — or a hostage situation with a monthly invoice.",
      },
      {
        type: "table",
        caption: "Fixture evaluation rubric for QA",
        headers: ["Dimension", "Weight", "What to record"],
        rows: [
          ["Accuracy on your tasks", "40%", "Correction rate per task type"],
          ["Time saved", "25%", "Median minutes before/after"],
          ["Data handling", "20%", "Written answers, retention terms"],
          ["Exit cost", "15%", "Export format, notice period"],
        ],
      },
      {
        type: "paragraph",
        text: "The goal is not a perfect score. It is a written record that makes the renewal conversation — six months from now, with different people in the room — an evidence-based decision.",
      },
    ],
  },
  {
    slug: "fixture-review-note-taking-apps",
    title: "Three note-taking apps, tested for a month of real work",
    dek: "Capture speed, search quality and export freedom compared across a working month of meetings, research and drafts.",
    categorySlug: "software-productivity",
    topicSlugs: ["freelance-tech-careers"],
    tags: ["review", "notes", "productivity"],
    status: "published",
    publishedAt: "2026-12-05T08:15:00.000Z",
    readingTimeMinutes: 7,
    body: [
      {
        type: "paragraph",
        text: "Note-taking tools all promise the same thing: capture now, find later. A month of using three of them side by side for meetings, research and drafts shows how differently they keep that promise.",
      },
      {
        type: "heading",
        level: 2,
        text: "Capture",
      },
      {
        type: "paragraph",
        text: "Speed to first keystroke decided daily habit more than any feature. The app that opened instantly and landed the cursor in a fresh note won the meetings; the one with a beautiful dashboard lost them.",
      },
      {
        type: "heading",
        level: 2,
        text: "Search and structure",
      },
      {
        type: "paragraph",
        text: "All three found words; only two understood that a note belongs to a project as well as a date. Folder-free tagging sounds liberating until month three, when retrieval depends entirely on naming discipline nobody has.",
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-3",
      },
      {
        type: "heading",
        level: 2,
        text: "Export and lock-in",
      },
      {
        type: "paragraph",
        text: "Markdown export is the difference between a tool and a trap. Two of the three apps exported cleanly; one required a paid tier for anything beyond a single batch — a detail buried in pricing pages rather than feature tables.",
      },
      {
        type: "paragraph",
        text: "The verdict is unglamorous: the best note app is the one whose export button you have actually used.",
      },
    ],
  },
  {
    slug: "fixture-freelancer-cashflow-buffer",
    title: "The cash-flow buffer every freelancer eventually learns to build",
    dek: "Why variable income demands a larger runway than a salary, and a simple framework for sizing it.",
    categorySlug: "entrepreneurship",
    topicSlugs: ["freelance-tech-careers"],
    tags: ["freelancing", "finance", "guide"],
    status: "published",
    publishedAt: "2026-11-18T11:00:00.000Z",
    readingTimeMinutes: 5,
    body: [
      {
        type: "paragraph",
        text: "Salaried work smooths volatility into a monthly number. Independent work does not. The buffer is the tool that converts an irregular income into something that feels — and plans — like a salary.",
      },
      {
        type: "heading",
        level: 2,
        text: "Sizing the buffer",
      },
      {
        type: "paragraph",
        text: "A useful starting point is three months of essential expenses for anyone with steady retainers, and six months for anyone whose pipeline is project-based. The number should be recalculated after any long contract ends.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Separate tax money the moment an invoice is paid",
          "Keep the buffer boring and liquid — not invested in volatile assets",
          "Refill the buffer before upgrading fixed costs",
          "Review the number quarterly against actual expenses",
        ],
      },
      {
        type: "paragraph",
        text: "The psychological benefit is underrated: a funded buffer changes which projects you can afford to decline, and negotiating from stability produces better rates than negotiating from need.",
      },
    ],
  },
  {
    slug: "fixture-guide-product-pages-convert",
    title: "Product pages that answer the questions buyers actually ask",
    dek: "A practical rewrite framework for e-commerce listings: proof, objections and the copy blocks that do the selling.",
    categorySlug: "marketing-ecommerce",
    topicSlugs: ["ecommerce-operations"],
    tags: ["ecommerce", "copywriting", "conversion"],
    status: "published",
    publishedAt: "2026-11-30T09:45:00.000Z",
    readingTimeMinutes: 6,
    body: [
      {
        type: "paragraph",
        text: "Most product pages are written from the inside out: features first, buyer questions last. Inverting that order — objections first, proof second, features third — is the single highest-leverage edit in e-commerce copy.",
      },
      {
        type: "heading",
        level: 2,
        text: "The objection inventory",
      },
      {
        type: "paragraph",
        text: "Collect the last twenty pre-purchase questions from support tickets, chat logs and comments. That list is your page outline. Every unanswered objection is a cart abandonment with a friendly headline.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Will it fit / work with what I already own?",
          "What exactly arrives, and how fast?",
          "What happens if it disappoints me?",
          "Who else has bought this, and what did they say?",
          "What does it cost in total — shipping, subscription, add-ons?",
        ],
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-4",
      },
      {
        type: "paragraph",
        text: "Proof belongs beside the claim it supports, not in a gallery three scrolls below. A review snippet next to a durability claim outperforms a badge wall every time.",
      },
      {
        type: "quote",
        text: "Write the page your buyer would write if they had your product and your keyboard.",
        attribution: "Fixture quote for QA rendering",
      },
      {
        type: "paragraph",
        text: "Finally, cut anything that does not answer a question. Adjectives are not evidence, and buyers scrolled past them long before AI started generating more of them.",
      },
    ],
  },
  {
    slug: "fixture-search-traffic-after-ai-summaries",
    title: "What happens to search traffic when answers arrive first",
    dek: "Publishers are adapting to result pages that resolve the query before anyone clicks. The defensive playbook is starting to look familiar.",
    categorySlug: "marketing-ecommerce",
    topicSlugs: ["ecommerce-operations", "generative-ai-workflows"],
    tags: ["seo", "search", "publishing"],
    status: "published",
    publishedAt: "2026-11-12T07:30:00.000Z",
    readingTimeMinutes: 6,
    body: [
      {
        type: "paragraph",
        text: "When a search result answers the question in place, the click becomes optional. The response for publishers is not gimmickry — it is the same advice search optimisation has given for years, executed with more urgency.",
      },
      {
        type: "heading",
        level: 2,
        text: "Be the source, not the summary",
      },
      {
        type: "paragraph",
        text: "Original data, first-hand testing and named sources are things a summary cannot manufacture. Pages built on those assets remain worth visiting precisely because they contain what the summary lacks: evidence.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Publish primary observations, not paraphrased consensus",
          "Keep authorship and dates honest and visible",
          "Structure content so machines cite you accurately",
          "Offer tools, downloads and communities a snippet cannot replace",
        ],
      },
      {
        type: "paragraph",
        text: "The publishers worried least are the ones who were already answerable — to readers, for accuracy — before the result pages changed shape.",
      },
    ],
  },
  {
    slug: "fixture-automation-that-annoys-customers",
    title: "The automations that quietly annoy your customers",
    dek: "Support routing, review requests and win-back sequences fail in predictable ways. A field guide to the ones worth fixing.",
    categorySlug: "entrepreneurship",
    topicSlugs: ["small-business-automation"],
    tags: ["automation", "customer-experience", "small-business"],
    status: "published",
    publishedAt: "2026-11-25T13:20:00.000Z",
    readingTimeMinutes: 5,
    body: [
      {
        type: "paragraph",
        text: "Automation is sold as leverage, but customers experience it as distance when it removes the last human escape hatch. The fix is not fewer automations — it is better-designed ones.",
      },
      {
        type: "heading",
        level: 2,
        text: "Three failure patterns",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Loops: replies that route between inboxes until the customer gives up",
          "Premature asks: review and upsell prompts that fire before the order arrives",
          "Phantom personalisation: merge fields that reveal which data is stale",
        ],
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-5",
      },
      {
        type: "paragraph",
        text: "Each pattern shares a cause: the automation was measured on cost saved, never on the moment it created for the customer. Adding that second metric to the dashboard changes which flows survive review.",
      },
      {
        type: "paragraph",
        text: "A practical audit takes an afternoon: walk through every automated touchpoint as a new customer would, and count how many screens it takes to reach a person.",
      },
    ],
  },
  {
    slug: "fixture-remote-hiring-skills-tests",
    title: "Skills tests are replacing CV filters in remote hiring",
    dek: "Small teams are trading credential screens for short, paid, job-relevant trials — with trade-offs on both sides.",
    categorySlug: "future-of-work",
    topicSlugs: ["freelance-tech-careers"],
    tags: ["hiring", "remote-work", "careers"],
    status: "published",
    publishedAt: "2026-11-20T10:00:00.000Z",
    readingTimeMinutes: 5,
    body: [
      {
        type: "paragraph",
        text: "The résumé screen was always a proxy: a document standing in for evidence of capability. Teams hiring across time zones are replacing the proxy with the thing itself — a short, paid sample of the actual work.",
      },
      {
        type: "heading",
        level: 2,
        text: "Why the shift is happening",
      },
      {
        type: "paragraph",
        text: "Credential inflation made degrees noisy signals, and remote pipelines made volume unmanageable. A two-hour task scored against a published rubric sorts faster than a hundred CVs — and gives candidates something concrete in return for their time.",
      },
      {
        type: "paragraph",
        text: "The trade-off is real: paid trials raise the bar for employers and disadvantage candidates who cannot front two hours. The teams doing this well pay for the trial, publish the rubric, and decide within days rather than letting the task become free labour.",
      },
      {
        type: "quote",
        text: "If the task is worth doing, it is worth paying for.",
        attribution: "Fixture attribution for QA",
      },
    ],
  },
  {
    slug: "fixture-cyber-hygiene-small-teams",
    title: "Cyber hygiene for teams too small for a security department",
    dek: "A short, ordered list of defences that stop the attacks aimed at small businesses — before the sophisticated ones matter.",
    categorySlug: "ai-technology",
    topicSlugs: ["small-business-automation"],
    tags: ["security", "small-business", "guide"],
    status: "published",
    publishedAt: "2026-11-08T09:00:00.000Z",
    readingTimeMinutes: 7,
    body: [
      {
        type: "paragraph",
        text: "Small businesses are not targeted because they are valuable; they are targeted because they are easy. The defence playbook is correspondingly unglamorous — and mostly free.",
      },
      {
        type: "heading",
        level: 2,
        text: "The order of operations",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Turn on multi-factor authentication for every account that can send email or move money",
          "Use a password manager so rotation stops depending on memory",
          "Keep automatic updates on for browsers, operating systems and plugins",
          "Back up data you would pay to recover — and test a restore quarterly",
          "Restrict admin rights to the two people who truly need them",
        ],
      },
      {
        type: "paragraph",
        text: "None of this stops a determined nation-state attacker. It does stop the bulk of automated intrusion attempts aimed at organisations without a security team — which is the threat most small teams actually face.",
      },
      {
        type: "paragraph",
        text: "The remaining risk is people, which is why a monthly five-minute drill — a simulated phishing email and a no-blame report — outperforms an annual policy PDF nobody opens.",
      },
    ],
  },
  {
    slug: "fixture-e-commerce-returns-economics",
    title: "The quiet maths behind free returns",
    dek: "Free returns lift conversion and erode margin in the same motion. Operators are rebalancing with data instead of slogans.",
    categorySlug: "marketing-ecommerce",
    topicSlugs: ["ecommerce-operations"],
    tags: ["returns", "ecommerce", "operations"],
    status: "published",
    publishedAt: "2026-11-15T08:40:00.000Z",
    readingTimeMinutes: 5,
    body: [
      {
        type: "paragraph",
        text: "Free returns are a promise that converts — and a cost that compounds. The operators managing both well treat returns as a merchandising signal, not just a logistics line item.",
      },
      {
        type: "heading",
        level: 2,
        text: "Read the return reasons",
      },
      {
        type: "paragraph",
        text: "Size charts, photography and copy each fail differently. Aggregating free-text return reasons by SKU usually reveals one fixable cause behind a dozen scattered complaints — and the fix often lifts conversion as much as it cuts reverse logistics.",
      },
      {
        type: "table",
        headers: ["Return reason", "Typical owner", "First fix"],
        rows: [
          ["Size / fit", "Merchandising", "Model measurements, fit notes"],
          ["Not as pictured", "Creative", "Colour-accurate photography"],
          ["Late delivery", "Operations", "Cut-off times, carrier mix"],
          ["Changed mind", "Merchandising", "Expectation-setting in copy"],
        ],
      },
      {
        type: "paragraph",
        text: "The goal is not to make returns expensive. It is to make them informative.",
      },
    ],
  },
  {
    slug: "fixture-guide-ai-assisted-editing",
    title: "An editing workflow where AI drafts and humans decide",
    dek: "How to structure prompts, checks and sign-off so machine-assisted writing stays accurate, distinctive and accountable.",
    categorySlug: "software-productivity",
    topicSlugs: ["generative-ai-workflows"],
    tags: ["editing", "ai-tools", "workflow"],
    status: "published",
    publishedAt: "2026-12-06T14:10:00.000Z",
    readingTimeMinutes: 6,
    body: [
      {
        type: "paragraph",
        text: "The productive split is not 'AI writes, human skims'. It is 'AI proposes, human verifies' — with the verification steps written down well enough that a second editor could repeat them.",
      },
      {
        type: "heading",
        level: 2,
        text: "The three-gate workflow",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Research gate: every claim that needs a source carries one before drafting begins",
          "Draft gate: structure and emphasis are chosen by a human; sentences may be machine-drafted",
          "Publication gate: factual review, tone review and a named approver — in that order",
        ],
      },
      {
        type: "adOpportunity",
        id: "fixture-inline-6",
      },
      {
        type: "paragraph",
        text: "Gates only work if they are cheap to run. A ten-minute checklist that editors actually complete beats a three-hour review process that gets skipped in busy weeks.",
      },
      {
        type: "paragraph",
        text: "The last gate matters most: a named human who can say no. Accountability does not compress well, and audiences can tell when nobody owns the page.",
      },
    ],
  },
  {
    slug: "fixture-review-invoice-automation-tools",
    title: "Invoice automation tools for solo operators, reviewed",
    dek: "Four approaches to getting paid faster — reminders, portals, reconciliation — tested against a month of real invoices.",
    categorySlug: "entrepreneurship",
    topicSlugs: ["small-business-automation", "freelance-tech-careers"],
    tags: ["review", "invoicing", "freelancing"],
    status: "published",
    publishedAt: "2026-11-27T16:00:00.000Z",
    readingTimeMinutes: 6,
    body: [
      {
        type: "paragraph",
        text: "Getting paid late is rarely a payment problem; it is a follow-up problem. A month of running four invoice setups side by side shows which automations actually chase money without chasing clients away.",
      },
      {
        type: "heading",
        level: 2,
        text: "What mattered",
      },
      {
        type: "paragraph",
        text: "Polite, scheduled reminders outperformed aggressive escalation in both speed and relationship terms. Automatic reconciliation — matching payments to invoices without manual clicks — saved more time than any design flourish.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Reminder tone you would be comfortable receiving yourself",
          "Client portal that shows outstanding invoices without a login wall",
          "Export that accountants accept without reformatting",
          "Clear pricing that does not punish you for more clients",
        ],
      },
      {
        type: "paragraph",
        text: "The winner was not the most featureful tool; it was the one that removed the awkward follow-up conversation entirely.",
      },
    ],
  },
];
