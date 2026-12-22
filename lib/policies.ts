export type PolicySection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type PolicyDocument = {
  slug: string;
  title: string;
  summary: string;
  sections: PolicySection[];
};

export const policyDocuments: Record<string, PolicyDocument> = {
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    summary: 'The rules for using ORINDLE’s local classifieds marketplace.',
    sections: [
      { heading: '1. About ORINDLE', paragraphs: ['ORINDLE is a classifieds marketplace intended to help people discover advertisements and connect directly with sellers. ORINDLE does not act as the buyer or seller in a transaction, hold transaction funds, arrange delivery, or guarantee an item, user, payment or completed sale.', 'Buyers and sellers are responsible for deciding whether to transact, checking the item and agreeing on payment, collection and any other terms. ORINDLE does not charge commission on completed buyer–seller sales.'] },
      { heading: '2. Using the service', paragraphs: ['Use ORINDLE only for lawful purposes and provide information that is accurate to the best of your knowledge. Do not impersonate another person, interfere with the service, misuse another person’s information, or attempt to bypass security controls.', 'Some features—including account services, live listings, publishing, messaging and checkout—may not be connected in the current frontend. A page or button must not be treated as confirmation that an action succeeded.'] },
      { heading: '3. Buyer and seller responsibilities', bullets: ['Sellers must have the right to offer an item, describe it honestly, disclose material condition or defects, and use photographs that represent the actual item.', 'Buyers should review the advertisement, ask questions, inspect items where practical, and use a payment method they understand.', 'Neither party should request passwords, OTPs, PINs, remote access or unnecessary identity or payment information.', 'Review the Prohibited Items and Community Guidelines pages before using the marketplace.'] },
      { heading: '4. Listings and user content', paragraphs: ['You remain responsible for content you submit and must have the necessary rights to share it. Do not post unlawful, misleading, infringing, abusive or prohibited content. Where a listing service is enabled, you allow ORINDLE to host and display the content as needed to operate and present that listing.', 'ORINDLE may restrict or remove content that appears unlawful, unsafe, deceptive, infringing or inconsistent with these terms. A moderation or appeal workflow may not be available in this frontend.'] },
      { heading: '5. Plans and payments', paragraphs: ['The published plan summary lists Free at ₹0 and Premium at ₹499 per month. The plan comparison describes the stated listing limits and features. Premium can activate only after verified payment confirmation; a screen, redirect or submitted form alone does not confirm payment.', 'Checkout and subscription management are not connected in this frontend. Before any paid feature is enabled, the applicable billing, cancellation and refund terms must be shown at checkout. The Refund and Cancellation Policy states that Premium payments are non-refundable except where a refund is required by applicable law.'] },
      { heading: '6. Availability and changes', paragraphs: ['ORINDLE may update, suspend or discontinue parts of the service for maintenance, safety, legal or operational reasons. We will not present unavailable inventory or unconnected features as completed or working. Nothing in these terms removes rights that cannot be excluded under applicable law.'] },
      { heading: '7. Applicable law', paragraphs: ['These terms are subject to applicable laws of India. Any mandatory consumer or other legal rights continue to apply.'] },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    summary: 'What the current ORINDLE frontend handles and what remains unconnected.',
    sections: [
      { heading: '1. Current service status', paragraphs: ['This frontend does not have a connected user account, seller database, listing submission service, contact-message store or email delivery service. The contact endpoint currently returns an unavailable response and does not persist or send the submitted message. The post-ad preview does not publish a listing.', 'Do not use the current preview to send sensitive information or assume a form submission has been received.'] },
      { heading: '2. Information present in searches and forms', bullets: ['Search words, selected city and category are placed in the page URL so a search can be refreshed or shared. They may remain in your browser history.', 'If you type information into a form, your browser sends a request when you submit it. The contact endpoint is not configured to store or deliver that request.', 'The post-ad composer is a local preview; this frontend does not provide durable listing storage or seller accounts.', 'Do not enter passwords, OTPs, payment credentials, government identifiers or sensitive personal details into public listings or contact messages.'] },
      { heading: '3. How information may be used', paragraphs: ['Information in a search is used to display the requested page. If contact, accounts, listings or billing are connected in a future release, the relevant information may be used to provide those features, protect the service, respond to requests and meet legal obligations. The specific data, purposes and service providers must be documented before those integrations are enabled.'] },
      { heading: '4. Sharing, security and retention', paragraphs: ['No contact-message or listing database is connected in this frontend. Hosting and network infrastructure may process technical request data; the applicable provider, retention period and access controls depend on the deployed environment and are not specified by this repository.', 'We will update this policy before enabling data stores, analytics, advertising, payment or email providers. Do not rely on the frontend preview as a statement that a complete production data-retention or security program is active.'] },
      { heading: '5. Your choices and requests', paragraphs: ['You can remove a search from the address bar and clear it from your browser history. Browser settings can clear locally stored site data. No account privacy dashboard or connected personal-data request workflow is available in this frontend.', 'The contact form currently cannot confirm receipt, so it should not be used for a time-sensitive privacy request. Verified privacy contact details and an operational request channel must be published before launch.'] },
      { heading: '6. Children', paragraphs: ['Do not submit a child’s personal information in a public advertisement or message. A future connected service must publish age-appropriate terms and safeguards before account features are enabled.'] },
    ],
  },
  cookies: {
    slug: 'cookies',
    title: 'Cookie Policy',
    summary: 'A transparent summary of cookies and similar technologies in the current frontend.',
    sections: [
      { heading: '1. Current use', paragraphs: ['The current application code does not implement advertising, analytics or cross-site tracking cookies, and it does not provide optional cookie categories or a consent-preference control. No login or account session is connected in this frontend.', 'The website may rely on essential browser, framework or hosting mechanisms to deliver pages, protect requests or maintain service operation. The exact cookies, if any, can depend on the deployment environment and must be checked against the live production configuration.'] },
      { heading: '2. Similar technologies', paragraphs: ['Search terms and filters are carried in the page URL rather than saved as a cookie preference. The application code does not implement local-storage-based advertising or analytics tracking. Your browser may separately retain visited URLs in its history.'] },
      { heading: '3. Managing cookies', paragraphs: ['You can review or delete cookies using your browser settings. Blocking all cookies or site storage may affect features provided by the browser or hosting environment. There is currently no ORINDLE preference centre for non-essential cookies.'] },
      { heading: '4. Future changes', paragraphs: ['If analytics, advertising, authentication or other cookie-based services are introduced, this policy and any required consent controls should be updated before those services are enabled.'] },
    ],
  },
  'refund-policy': {
    slug: 'refund-policy',
    title: 'Refund and Cancellation Policy',
    summary: 'Premium price, cancellation status and ORINDLE’s no-refunds policy.',
    sections: [
      { heading: '1. No refunds', paragraphs: ['No refunds are allowed for Premium plan payments. Premium payments are non-refundable and non-transferable, including for unused time, a change of mind, a listing that receives no response, or a buyer–seller transaction that does not complete.', 'This no-refunds rule applies to the extent permitted by applicable law. Where a refund is legally required, that mandatory legal requirement will be followed.'] },
      { heading: '2. Cancellation', paragraphs: ['The published Premium plan is ₹499 per month. Once subscription controls are available, a subscriber may cancel future renewal through the account billing controls before the next renewal date. Cancellation stops future renewal; it does not create a refund for a payment already made or a partially used billing period, except where required by applicable law.', 'Account billing and subscription management are not connected in the current frontend. There is no active checkout or in-product cancellation control here. Do not treat a click, payment-provider redirect or static status page as proof of a subscription or cancellation.'] },
      { heading: '3. Payment confirmation', paragraphs: ['Premium access may be enabled only after ORINDLE verifies a successful payment through an approved payment flow. A bank notification, screenshot, browser redirect or unverified client-side state is not sufficient confirmation.', 'Before checkout is enabled, the payment amount, renewal timing, cancellation steps, tax treatment and any mandatory refund rights must be clearly shown.'] },
      { heading: '4. Questions about a payment', paragraphs: ['Keep the transaction reference and contact the support channel shown in the live service if one is available. The current contact form cannot confirm receipt, and billing support is not connected in this frontend.'] },
    ],
  },
  'prohibited-items': {
    slug: 'prohibited-items',
    title: 'Prohibited Items',
    summary: 'Items and listings that are not permitted on the ORINDLE marketplace.',
    sections: [
      { heading: 'Do not list', bullets: ['Anything whose sale, possession, transfer or advertising is prohibited by applicable law.', 'Stolen property, counterfeit goods, forged documents, fraud tools or items that infringe another person’s intellectual-property rights.', 'Illegal drugs, controlled substances, prescription medicines or regulated health products offered without the required authority.', 'Firearms, ammunition, explosives, weapons or dangerous materials where their listing or transfer is unlawful or unsafe.', 'Human remains, body parts, protected wildlife, endangered species, animal parts or products restricted by law.', 'Sexual exploitation, child sexual abuse material, non-consensual intimate content, trafficking or services that exploit another person.', 'Tobacco, alcohol, gambling, financial products or other regulated goods and services where the listing or sale is not permitted.', 'Personal data, identity documents, account credentials, OTPs, PINs, or advertisements offering to buy or sell access to someone else’s account.'] },
      { heading: 'Listings must be genuine and clear', paragraphs: ['Do not use a listing to mislead, impersonate, collect deposits fraudulently, redirect people to unsafe payment links or advertise an item that you do not have the right to sell. Do not conceal material defects or use images that misrepresent the item.'] },
      { heading: 'Enforcement and reports', paragraphs: ['ORINDLE may restrict or remove a listing that appears to violate these rules or applicable law. A reporting and review workflow may not be active in this frontend, and no listing should be assumed to have been verified merely because it appears on a page.'] },
      { heading: 'Not an exhaustive legal list', paragraphs: ['Rules can differ by item and jurisdiction. Sellers must check applicable national, state and local requirements and obtain any required licences. ORINDLE may update these examples as the service and moderation process develop.'] },
    ],
  },
  'community-guidelines': {
    slug: 'community-guidelines',
    title: 'Community Guidelines',
    summary: 'Standards for honest, respectful and safer participation in local classifieds.',
    sections: [
      { heading: 'Be honest', bullets: ['Describe items accurately, use representative photographs and disclose important defects.', 'Do not impersonate another person, fabricate reviews, manipulate prices or misrepresent payment or delivery.', 'Do not claim that ORINDLE has verified an item, seller or buyer unless a verification feature explicitly confirms it.'] },
      { heading: 'Treat people respectfully', bullets: ['Communicate without threats, harassment, discrimination, intimidation or abusive language.', 'Respect people’s privacy. Do not publish another person’s address, phone number, identity document, private message or image without permission.', 'Do not spam, repeatedly contact someone after they ask you to stop, or pressure people into a transaction.'] },
      { heading: 'Keep transactions safe and lawful', bullets: ['Use the marketplace only for lawful listings and follow the Prohibited Items policy.', 'Never request or share passwords, OTPs, PINs or remote-access codes.', 'Buyers and sellers arrange transactions directly. ORINDLE does not hold funds or guarantee a purchase, sale or delivery.'] },
      { heading: 'Concerns and moderation', paragraphs: ['If a reporting option is available, provide the listing link and a concise description of the concern without sharing unnecessary personal information. The moderation and appeal workflow is not connected in this frontend; no report should be treated as received unless the live service confirms it.'] },
    ],
  },
  grievance: {
    slug: 'grievance',
    title: 'Grievance Redressal',
    summary: 'How to prepare a concern and the current status of ORINDLE’s grievance channel.',
    sections: [
      { heading: 'What to include', paragraphs: ['When an operational grievance channel is available, include a short description of the issue, the relevant page or listing link, the date it occurred and the outcome you are requesting. Share only the information needed to investigate. Do not include passwords, OTPs, PINs or full payment credentials.'] },
      { heading: 'Response time', paragraphs: ['ORINDLE’s stated target for an initial response to a successfully received support request is 1–4 hours. This is a response-time target, not a guarantee that an issue will be resolved within that time. It does not replace any statutory acknowledgement or resolution timelines that may apply.'] },
      { heading: 'Current channel status', paragraphs: ['The contact endpoint in this frontend is not connected to message storage or email delivery and returns an unavailable response. It cannot confirm that a grievance has been received. Do not rely on it for a legal notice, urgent safety matter or a deadline-sensitive complaint.', 'A verified grievance officer name, postal address and dedicated grievance contact have not been supplied for this frontend, so they are not invented here. These operator details and a working receipt-confirmation channel are required before formal grievance processing can be represented as available.'] },
      { heading: 'Urgent safety or legal matters', paragraphs: ['If you face immediate danger or suspect a crime, contact the appropriate local emergency service or law-enforcement authority. Do not wait for a marketplace response to an urgent matter.'] },
    ],
  },
};
