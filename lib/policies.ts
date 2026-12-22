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
      { heading: '2. Using the service', paragraphs: ['Use ORINDLE only for lawful purposes and provide information that is accurate to the best of your knowledge. Do not impersonate another person, interfere with the service, misuse another person’s information, or attempt to bypass security controls.', 'Posting, saving listings and sending enquiries require an account with a verified email address. An action has succeeded only when ORINDLE confirms it.'] },
      { heading: '3. Buyer and seller responsibilities', bullets: ['Sellers must have the right to offer an item, describe it honestly, disclose material condition or defects, and use photographs that represent the actual item.', 'Buyers should review the advertisement, ask questions, inspect items where practical, and use a payment method they understand.', 'Neither party should request passwords, OTPs, PINs, remote access or unnecessary identity or payment information.', 'Review the Prohibited Items and Community Guidelines pages before using the marketplace.'] },
      { heading: '4. Listings and user content', paragraphs: ['You remain responsible for content you submit and must have the necessary rights to share it. Do not post unlawful, misleading, infringing, abusive or prohibited content. You allow ORINDLE to host and display your content as needed to operate and present your listing.', 'Listings are reviewed before publication. ORINDLE may reject, restrict or remove content that appears unlawful, unsafe, deceptive, infringing or inconsistent with these terms. You may appeal a decision through the Contact page.'] },
      { heading: '5. Plans and payments', paragraphs: ['The published plan summary lists Free at ₹0 and Premium at ₹499 per month. The plan comparison describes the stated listing limits and features. Premium can activate only after verified payment confirmation; a screen, redirect or submitted form alone does not confirm payment.', 'Premium checkout is not open. Before any paid feature is enabled, the applicable billing, cancellation and refund terms must be shown at checkout. The Refund and Cancellation Policy states that Premium payments are non-refundable except where a refund is required by applicable law.'] },
      { heading: '6. Availability and changes', paragraphs: ['ORINDLE may update, suspend or discontinue parts of the service for maintenance, safety, legal or operational reasons. Nothing in these terms removes rights that cannot be excluded under applicable law.'] },
      { heading: '7. Applicable law', paragraphs: ['These terms are subject to applicable laws of India. Any mandatory consumer or other legal rights continue to apply.'] },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    summary: 'What information ORINDLE handles and why.',
    sections: [
      { heading: '1. About this notice', paragraphs: ['This is a draft awaiting legal review. It describes what the application code collects and does. The operator’s legal details, retention periods and service-provider list must be confirmed before public launch.'] },
      { heading: '2. Information we handle', bullets: ['Account: name, email address and password (held by the authentication provider), and your acceptance of the terms and this notice.', 'Profile: username, display name, bio and city. These are public. Your phone number is private unless you turn on Call or WhatsApp.', 'Listings and photos you submit. Photo location and camera metadata are removed on upload.', 'Saved listings, enquiries (including the reply contact you choose), reports and support requests.', 'Technical data: keyed hashes of IP address and browser details to limit abuse and count listing views.', 'Search words, city and category appear in the page address and may stay in your browser history.', 'Do not put passwords, OTPs, payment credentials or government identifiers into listings or messages.'] },
      { heading: '3. How information is used', paragraphs: ['Information is used to run your account, review and show listings, pass enquiries to sellers, answer requests, send service email, prevent abuse and meet legal obligations. It is not used for advertising or sold.'] },
      { heading: '4. Sharing, security and retention', paragraphs: ['Sellers see the enquiry and reply contact you send them. Authorised staff can access records needed for moderation and support, and that access is logged. Hosting, database, storage and email providers process data to run the service.', 'Retention periods have not yet been approved. Deactivating your account hides your profile and listings; it does not by itself erase records.'] },
      { heading: '5. Your choices and requests', paragraphs: ['You can edit your profile and contact visibility, download a copy of your data and deactivate your account from Settings. For correction, erasure or other privacy requests, use the Contact page and choose Privacy request.'] },
      { heading: '6. Children', paragraphs: ['ORINDLE accounts are not intended for children. Do not submit a child’s personal information in a public advertisement or message.'] },
    ],
  },
  cookies: {
    slug: 'cookies',
    title: 'Cookie Policy',
    summary: 'The cookies ORINDLE uses.',
    sections: [
      { heading: '1. Current use', paragraphs: ['ORINDLE uses essential cookies to keep you signed in and to secure sign-in and password recovery. It does not set advertising, analytics or cross-site tracking cookies.'] },
      { heading: '2. Similar technologies', paragraphs: ['Search terms and filters are carried in the page address rather than saved as a preference. The application does not use browser local storage for tracking. Your browser may keep visited addresses in its history.'] },
      { heading: '3. Managing cookies', paragraphs: ['You can delete cookies in your browser settings. Blocking essential cookies will prevent sign-in. There is no preference centre because there are no optional cookies.'] },
      { heading: '4. Future changes', paragraphs: ['If analytics, advertising or other optional cookies are introduced, this policy and any required consent controls will be updated first.'] },
    ],
  },
  'refund-policy': {
    slug: 'refund-policy',
    title: 'Refund and Cancellation Policy',
    summary: 'Premium price, cancellation status and ORINDLE’s no-refunds policy.',
    sections: [
      { heading: '1. No refunds', paragraphs: ['No refunds are allowed for Premium plan payments. Premium payments are non-refundable and non-transferable, including for unused time, a change of mind, a listing that receives no response, or a buyer–seller transaction that does not complete.', 'This no-refunds rule applies to the extent permitted by applicable law. Where a refund is legally required, that mandatory legal requirement will be followed.'] },
      { heading: '2. Cancellation', paragraphs: ['The published Premium plan is ₹499 per month. Cancellation stops future renewal; it does not create a refund for a payment already made or a partially used billing period, except where required by applicable law.', 'Premium checkout is not open, so no payment is being collected and there is no subscription to cancel.'] },
      { heading: '3. Payment confirmation', paragraphs: ['Premium access may be enabled only after ORINDLE verifies a successful payment through an approved payment flow. A bank notification, screenshot, browser redirect or unverified client-side state is not sufficient confirmation.', 'Before checkout is enabled, the payment amount, renewal timing, cancellation steps, tax treatment and any mandatory refund rights must be clearly shown.'] },
      { heading: '4. Questions about a payment', paragraphs: ['Keep the transaction reference and contact support through the Contact page. A reference number confirms your message was saved.'] },
    ],
  },
  'prohibited-items': {
    slug: 'prohibited-items',
    title: 'Prohibited Items',
    summary: 'Items and listings that are not permitted on the ORINDLE marketplace.',
    sections: [
      { heading: 'Do not list', bullets: ['Anything whose sale, possession, transfer or advertising is prohibited by applicable law.', 'Stolen property, counterfeit goods, forged documents, fraud tools or items that infringe another person’s intellectual-property rights.', 'Illegal drugs, controlled substances, prescription medicines or regulated health products offered without the required authority.', 'Firearms, ammunition, explosives, weapons or dangerous materials where their listing or transfer is unlawful or unsafe.', 'Human remains, body parts, protected wildlife, endangered species, animal parts or products restricted by law.', 'Sexual exploitation, child sexual abuse material, non-consensual intimate content, trafficking or services that exploit another person.', 'Tobacco, alcohol, gambling, financial products or other regulated goods and services where the listing or sale is not permitted.', 'Personal data, identity documents, account credentials, OTPs, PINs, or advertisements offering to buy or sell access to someone else’s account.'] },
      { heading: 'Listings must be genuine and clear', paragraphs: ['Do not use a listing to mislead, impersonate, collect deposits fraudulently, redirect people to unsafe payment links or advertise an item that you do not have the right to sell. Do not conceal material defects or use images that misrepresent the item.'] },
      { heading: 'Enforcement and reports', paragraphs: ['ORINDLE may restrict or remove a listing that appears to violate these rules or applicable law. Use the report option on a listing or the Contact page to report one.'] },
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
      { heading: 'Concerns and moderation', paragraphs: ['Use the report option on a listing, or the Contact page, to raise a concern without sharing unnecessary personal information. You can appeal a moderation decision through the Contact page.'] },
    ],
  },
  grievance: {
    slug: 'grievance',
    title: 'Grievance Redressal',
    summary: 'How to raise a grievance and what happens next.',
    sections: [
      { heading: 'What to include', paragraphs: ['Use the Contact page and choose Grievance or complaint. Include a short description, the relevant page or listing link, the date and the outcome you want. You get a reference number when it is saved. Do not include passwords, OTPs, PINs or full payment credentials.'] },
      { heading: 'Response time', paragraphs: ['ORINDLE’s stated target for an initial response to a successfully received support request is 1–4 hours. This is a response-time target, not a guarantee that an issue will be resolved within that time. It does not replace any statutory acknowledgement or resolution timelines that may apply.'] },
      { heading: 'Grievance officer', paragraphs: ['Grievance officer details are shown on this page only once the operator has supplied and configured them. Statutory acknowledgement and resolution timelines must be confirmed by the operator before launch.'] },
      { heading: 'Urgent safety or legal matters', paragraphs: ['If you face immediate danger or suspect a crime, contact the appropriate local emergency service or law-enforcement authority. Do not wait for a marketplace response to an urgent matter.'] },
    ],
  },
};
