/**
 * Privacy Policy and Terms of Use. Plain drafts that describe what this site really does.
 * Have a lawyer check them, and change the date whenever the text changes.
 */
import { company, config, retention, site } from "./siteData";

export type LegalPage = { title: string; rest: string; description: string; intro: string; sections: { title: string; text?: string[]; list?: string[] }[] };
export const legalUpdated = "30 December 2026";
/** Shown only when clients can open the portal. Change the date above when it is switched on. */
const portal = process.env.PORTAL_ENABLED === "true";
const address = `${company.area}, ${company.city}, ${company.region}, ${company.country}`;

export const privacy: LegalPage = {
  title: "Privacy Policy.", rest: "What we collect and why.",
  description: "What personal data Subupee Infotech collects on this website and about businesses we may contact, why, who handles it and how to have it deleted.",
  intro: `This policy covers ${new URL(config.siteUrl).host} and the business contacts we look up to offer our services. ${site.legalName} decides how the data is used and is responsible for it.`,
  sections: [
    { title: "What you give us", text: ["On this website we collect what you type or choose in a form:"], list: [
      "Your name and email address.", "Your company or store, and phone or WhatsApp number, if you give them.",
      "Your message, the project choices you make, and the call time and time zone you pick.",
      "If you use the careers form: the kind of work you do and a link to your work, if you give one.",
    ] },
    { title: "Business contacts we look up", text: ["We also look for shops and other businesses that may need our services. If yours is one of them, we may have noted these details, even if you never used this site:"], list: [
      "The business name, address, website and what it sells.", "The phone number and email address published for the business.",
      "The name of the owner or manager, if it is published.",
      "Our own notes, such as why we think we can help, where we found the details, and whether we have contacted you.",
      "We take these from your own website, public business directories and OpenStreetMap, company registers and news or local guides. We do not buy contact lists.",
    ] },
    { title: "What happens in the background", list: [
      "Our server briefly holds your IP address in memory to stop spam and abuse. Our hosting provider also keeps technical logs.",
      "The public pages set no cookies and run no analytics or advertising trackers. Your browser remembers, for the current visit only, that the opening animation has played. If you choose a currency, it remembers that until you clear your browser's data. When you send a form, the currency goes with it, so we can answer in the same one.",
    ] },
    ...(portal ? [{ title: "Client project pages", text: ["If we work together, you may get a private project page. It keeps:"], list: [
      "The name and email address of each person you ask us to add.", "Messages, files, and approvals or change requests, with the sender's name, the date and the time.", "The quotes and invoices we share with you there.",
      "Your sign-in: a one-time code sent by email, and a record that keeps you signed in. This needs one cookie for up to 7 days, and one for 10 minutes while you type the code. They are not used to track you.",
      "Everybody added to a project can see all of it. Files are not scanned for viruses, so take care with files from others.",
    ] }] : []),
    { title: "Why we use it", list: [
      "To answer your request, prepare a quote, book your call and send what you asked for. This is a step you ask for before a possible contract.",
      "To send one confirmation email for each form, and the meeting link when you book a call.",
      "To follow up about your request. If you download the blueprint, we may write once about your launch. There is no newsletter.",
      ...(portal ? ["To run your project page: show the progress, take your answers and exchange files, as part of our agreement with you."] : []),
      "To consider you for work, if you send the careers form. We do not use those details for anything else.",
      "To see if our services fit a business we looked up and, where the law allows it, to contact that business about them. This is our legitimate interest in finding clients. Where the law asks for your consent first, we will not send you marketing without it.",
      "To keep the site safe from spam and abuse, which is our legitimate interest.",
    ] },
    { title: "Who handles it", text: ["We do not sell your data. These companies process it for us, or when you choose to use them:"], list: [
      "Vercel hosts this website and receives the forms.", portal ? "Neon stores the forms and client projects in a database. We control who can open it. Vercel keeps the files of client projects in private storage." : "Neon stores the forms in a database, which only we can open.", "Google provides our email, calendar and Google Meet, and the spreadsheet where we keep the business contacts we look up.", "Anthropic provides Claude, the AI assistant that helps us find and note those business contacts. A person decides whether to contact you.",
      "Unsplash serves the photos inside our emails, so it can see the IP address of whoever opens them.",
      "Calendly, Loom and WhatsApp, only where the site offers them and you use them. Their own policies then apply.",
    ] },
    { title: "Where it goes", text: ["We work from India, and our providers also use servers in the United States and other countries. When you send a form, your data is handled there."] },
    { title: "How long we keep it", text: ["For as long as we need it to deal with your request and any project that follows, and for as long as tax or other law requires. After that we delete it. You can ask us to delete it sooner.", `If a request does not become a project, we delete it at most ${retention.enquiries} months after our last contact.`, `We delete the details of a business we looked up at most ${retention.leads} months after we noted them, unless we are in touch by then. If you ask us to stop, we keep only what we need to make sure we do not contact you again.`, `Details from the careers form are deleted after ${retention.careers} months at most, unless we are talking to you about a role by then.`, ...(portal ? [`A project page, with its messages and files, is deleted ${retention.projects} months after we close the project, or sooner if you ask. We keep quotes and invoices for as long as tax law requires.`] : [])] },
    { title: "Your rights", text: [
      "You can ask to see, correct, move or delete your data, object to how we use it, or withdraw your consent. It is free. Write to us from the address you used in the form, or the one we contacted, and we will answer within 30 days.",
      "You can tell us at any time to stop contacting you about our services, and we will stop. Reply STOP to our email or write to us. You do not need to give a reason.",
      "If you are not happy with our answer, you can complain to the data protection authority where you live. In India this is the Data Protection Board of India, in the UK the Information Commissioner's Office, and in the EU your national authority.",
    ] },
    { title: "Security", text: ["The site uses encrypted connections, checks and limits what forms accept, and keeps access to our mailbox and records restricted. No system is perfectly safe, so please do not send passwords or card details through a form."] },
    { title: "Children", text: ["This site is for businesses. It is not meant for anyone under 18, and we do not knowingly collect their data."] },
    { title: "Contact and complaints", text: [`${site.legalName}, ${address}. Email: ${config.email}. Please put "Privacy" in the subject.`] },
  ],
};

export const terms: LegalPage = {
  title: "Terms of Use.", rest: "The rules for this site.",
  description: "Terms for using the Subupee Infotech website: prices, timelines, demos, ownership and liability.",
  intro: `These terms cover the use of this website, run by ${site.legalName}, ${address}. A project is covered by its own written quote and agreement. If they differ from this page, the agreement counts.`,
  sections: [
    { title: "Prices and quotes", list: [
      "Prices on this site are starting prices, not a binding offer. Your written quote confirms the scope and the final figure.",
      "Taxes, hosting, app store fees, payment gateway fees and other third-party services are extra unless your quote includes them.",
    ] },
    { title: "Timelines", list: [
      "The 14-day launch covers a ready-made suite within the agreed scope. It starts once we have your brand assets, product data and gateway accounts, and pauses while we wait for you or a third party.",
      "Apple and Google decide on app approval and how long it takes. We cannot promise that an app will be accepted.",
    ] },
    { title: "Demos and examples", list: [
      "The storefronts, dashboards and phone on this site are interactive previews with sample data. The store names, orders and figures in them are made up.",
      "Photos are illustrative stock photos unless we say otherwise.",
      "The agency and SaaS figures in our comparison are our own estimates of typical ranges. They do not describe any named company.",
    ] },
    { title: "Who owns the work", list: [
      "Code and designs we create only for you become yours once they are paid for in full.",
      "A ready-made suite is built on a base that we also use for other clients. You get its full source code and a permanent right to use, change and host it for your business, with no licence fee. The base itself stays ours.",
      "Open-source and other third-party parts stay under their own licences.",
    ] },
    { title: "Names and trademarks", text: [`Product and company names on this site, such as Stripe, Razorpay, PayPal, Apple, Google, WhatsApp and the couriers and tools we list, belong to their owners. We name them to say what we work with. It does not mean they endorse or are partnered with ${site.legalName}, except for companies shown in our Partners section.`] },
    ...(portal ? [{ title: "Your project page", list: [
      "The page is for the people you ask us to add. Keep sign-in codes to yourself, and tell us when somebody should no longer have access.",
      "Send only files that you have the right to share. Do not send passwords, card details, or anything harmful or illegal.",
      "When you approve a step, we take it that you accept that step as shown. It does not change the price or the agreement.",
      `Keep your own copy of important files. The page may sometimes be unavailable, and it is deleted ${retention.projects} months after we close the project.`,
    ] }] : []),
    { title: "This website", list: [
      "The text, design and code of this site belong to us or to the people who license them to us. Please do not copy them without asking.",
      "Do not use the forms for spam, enter somebody else's details without permission, or try to break or overload the site.",
      "The NDA on this site is a template, not legal advice. It binds nobody until both sides have signed it.",
      "We are not responsible for the content of other websites we link to.",
    ] },
    { title: "Liability", text: [
      "We keep this site accurate as best we can, but it is general information and may contain mistakes. As far as the law allows, we are not liable for losses from relying on this site alone.",
      "Nothing here limits liability that the law does not let us limit, or takes away the rights you have as a consumer where you live.",
    ] },
    { title: "Law", text: ["These terms follow the laws of India, and the courts of Bengaluru, Karnataka have jurisdiction, unless the law where you live gives you other rights."] },
    { title: "Contact and copyright concerns", text: [`Questions, or something here that you believe uses your work or name without permission? Write to ${config.email} and we will look into it promptly.`] },
  ],
};
