export type Guide = {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; paragraphs: string[]; bullets?: string[] }[];
};

export const guides: Guide[] = [
  {
    slug: 'buy-safely-from-a-local-seller',
    title: 'Buy safely from a local seller',
    summary: 'A practical checklist for evaluating an item, speaking with a seller and arranging a local purchase.',
    sections: [
      { heading: 'Before you arrange a meeting', paragraphs: ['Read the full advertisement and ask direct questions about the item’s condition, age, included accessories and known defects. Ask for current photographs when the listing leaves something unclear.'], bullets: ['Compare the asking price with similar items.', 'Keep conversations and payment discussions clear; be cautious if details change suddenly.', 'Never share passwords, OTPs, card PINs or remote-access codes. ORINDLE will not need them.'] },
      { heading: 'Inspect before paying', paragraphs: ['Whenever possible, see the item in person in a well-lit public place. Test it safely and check that its identifying details match the description. For high-value purchases, consider bringing someone you trust.'], bullets: ['Do not pay a deposit just to “reserve” an item unless you understand and accept the risk.', 'Avoid links, QR codes or payment requests that ask you to receive money by entering a PIN or OTP.', 'Use a payment method you understand and confirm the payment in your own app.'] },
      { heading: 'Make your own decision', paragraphs: ['Buyers and sellers arrange transactions directly. ORINDLE does not inspect items, hold funds, guarantee a seller or guarantee that a transaction will be completed. Keep any receipt or written agreement you and the seller make.'] },
    ],
  },
  {
    slug: 'create-a-clear-and-trustworthy-listing',
    title: 'Create a clear and trustworthy listing',
    summary: 'Help buyers understand what you are offering with accurate details and useful photographs.',
    sections: [
      { heading: 'Describe the item accurately', paragraphs: ['Use a plain, specific title and choose the closest matching category. State the item’s condition, important specifications, included accessories and any defects or repair history that a buyer should know.'], bullets: ['Use a realistic price and explain relevant terms clearly.', 'Select the location where the item is available for inspection or collection.', 'Do not claim certifications, ownership, authenticity or guarantees that you cannot support.'] },
      { heading: 'Use clear photographs', paragraphs: ['Photograph the actual item in good light, from useful angles. Show wear or damage rather than hiding it. Do not use another seller’s images or pictures that misrepresent what is being offered.'] },
      { heading: 'Protect your privacy and stay within the rules', paragraphs: ['Do not put passwords, OTPs, payment details, identity documents or unnecessary personal information in an advertisement. Only list items and services you are allowed to offer. Review the Prohibited Items policy before posting.'], bullets: ['Reply respectfully and do not pressure buyers into unsafe payment methods.', 'Keep a record of the agreed item, price and handoff details.', 'ORINDLE’s seller tools, upload and publishing service may not be available until connected.'] },
    ],
  },
  {
    slug: 'arrange-a-safer-local-handoff',
    title: 'Arrange a safer local handoff',
    summary: 'Plan an in-person exchange with clear expectations and basic personal-safety precautions.',
    sections: [
      { heading: 'Agree on details in advance', paragraphs: ['Confirm the item, price, meeting place, time and payment method before travelling. If the seller changes the location or payment instructions at the last minute, pause and verify directly.'] },
      { heading: 'Choose a sensible meeting place', paragraphs: ['Meet during daylight in a public place with other people nearby. Tell someone you trust where you are going. Do not invite an unfamiliar person into your home or go somewhere isolated if you feel uncomfortable.'] },
      { heading: 'Complete the exchange carefully', paragraphs: ['Inspect the item before handing over payment. Confirm any digital payment in your own banking or payment application rather than relying on a screenshot. Keep personal information and account credentials private.'], bullets: ['Do not scan a QR code or enter an OTP or PIN to receive money.', 'Do not continue if you are pressured, threatened or asked to break the law.', 'Buyers and sellers are responsible for their own transaction; ORINDLE does not attend or guarantee the exchange.'] },
    ],
  },
  {
    slug: 'recognise-common-marketplace-scams',
    title: 'Recognise common marketplace scams',
    summary: 'Warning signs to watch for when a buyer or seller contacts you about an advertisement.',
    sections: [
      { heading: 'Pause when a request feels unusual', paragraphs: ['Common warning signs include urgent pressure, an overpayment followed by a refund request, a courier or insurance fee demanded in advance, or a request to move to an unfamiliar link. Verify the other person’s story independently.'] },
      { heading: 'Protect payment and account details', paragraphs: ['A person does not need your OTP, PIN, password or screen-sharing access to send you money. Never enter credentials after following a link from a stranger. Check payments in your own trusted app.'] },
      { heading: 'Stop and preserve useful details', paragraphs: ['If something seems fraudulent, stop communicating and do not send money or goods. Keep relevant messages and listing details. Use a reporting channel only when it is available; ORINDLE’s report-processing workflow may not yet be connected. For immediate danger or suspected crime, contact the appropriate local authorities.'] },
    ],
  },
];
