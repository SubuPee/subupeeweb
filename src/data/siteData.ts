/**
 * Everything you are likely to swap lives in this file: contact details, demo links,
 * videos, screenshots, prices and copy. Contact details and links that differ
 * per environment come from NEXT_PUBLIC_* variables (see .env.example).
 * The made-up figures inside the interactive previews live in ./previews.ts.
 */
import type { ConsoleId } from "./previews";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

/* ---------- Contact and links ---------- */
export const config = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://subupee.com").replace(/\/$/, ""),
  /** Must be an inbox that works: legal and privacy requests, and replies to our emails, arrive here. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@subupee.com",
  /** Empty: the booking window offers a "propose a time" form instead of the Calendly calendar. */
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL || "",
  /** Digits only, with country code. Empty: WhatsApp links are hidden. */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  whatsappText: "Hi Subupee team, I'd like to see a demo of your B2C/B2B e-commerce & mobile app suite",
  /** STUDIO LINKS: paste the company's LinkedIn, GitHub and so on, as full https:// links. Each shows in the footer once filled in. */
  profiles: [
    { label: "LinkedIn", url: "" },
    { label: "GitHub", url: "" },
    { label: "X", url: "" },
    { label: "Clutch", url: "" },
  ],
};
export const whatsappUrl = config.whatsapp && `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(config.whatsappText)}`;
export const profiles = config.profiles.filter((p) => p.url);

/** Legal entity, shown in the footer and structured data. */
export const company = {
  area: "Panathur, Kadubeesanahalli", city: "Bengaluru", region: "Karnataka", country: "India", countryCode: "IN",
  /** TODO: GSTIN or registration number. Empty: the footer says it is available on request. */
  registration: { label: "GSTIN / Registration ID", value: "" },
};

/** Files in /public, made by `npm run generate:pdf` and `npm run generate:nda`. */
export const downloads = {
  /** One file per currency; US dollars has the plain name. */
  blueprint: { url: (code: Currency) => `/Subupee-2026-Ecommerce-App-Blueprint${code === "USD" ? "" : `-${code}`}.pdf`, cta: "Download 2026 E-Commerce & App Blueprint (PDF)" },
  nda: "/Subupee-Mutual-NDA.pdf",
};

export const site = {
  name: "Subupee", // the big wordmark
  legalName: "Subupee Infotech",
  tagline: "Productized e-commerce and custom engineering studio",
  description: "Launch a white-label B2C/B2B storefront with admin dashboards and Android & iOS apps in 14 days, or hire our engineers for custom web, mobile, API and payment builds.",
  pdf: (code: Currency) => `/subupee-capability-summary.pdf${code === "USD" ? "" : `?currency=${code}`}`,
};

/** Partner companies, shown after Selected work. */
export const partners = [
  {
    name: "BuzPross", kind: "AI-native business operating system", url: "https://buzpross.com",
    text: "One connected system to run your company, from HR and payroll to procurement, production and sales.",
    tags: ["HRMS", "Procurement", "Manufacturing", "CRM", "Travel", "School ERP"],
  },
];

export const nav = [
  { label: "E-Commerce Suite", href: "/#ecommerce-suite" },
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "Process", href: "/#process" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
  { label: "About", href: "/about" },
];

/** Pages that only the footer and the menu link to. */
export const moreNav = [
  { label: "Industries", href: "/industries" },
  { label: "Careers", href: "/careers" },
];

/** Shown in the footer and the menu. */
export const legalNav = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
];

/* ---------- Hero ---------- */
export const hero = {
  lead: "Launch Your Complete B2C/B2B Storefront & Mobile Apps in 14 Days",
  rest: "—Or Engineer Custom From Scratch.",
  sub: "Deploy our ready-made commerce engine (5+ web storefronts, 5 supervision dashboards, and native Android & iOS apps) or hire our engineers for custom web, mobile, API, and payment builds.",
};

/* ---------- Commerce engine ----------
 * PASTE DEMO LINKS HERE. Every template, dashboard and the mobile app take the same two links:
 *   liveDemoUrl   the button opens this in a new tab.
 *   loomVideoUrl  a Loom share link. It plays in a window on this site: from the main button when
 *                 there is no live demo, otherwise from a "Watch video" link beside it.
 * Both empty: the button opens the onboarding form with the request filled in. */
export type Demo = { liveDemoUrl: string; loomVideoUrl: string };
export type TemplateId = "fashion" | "electronics" | "grocery" | "wholesale" | "hybrid";
export const templates: ({ id: TemplateId; name: string; audience: string; text: string; modules: string[] } & Demo)[] = [
  { id: "fashion", name: "Modern D2C Fashion & Apparel", audience: "B2C", text: "Editorial product pages, size and colour variants, and drops.", modules: ["Dynamic filters", "Size & colour variants", "Coupons", "One-page checkout"], liveDemoUrl: "", loomVideoUrl: "" },
  { id: "electronics", name: "Electronics & Multi-Category Retail", audience: "B2C", text: "Deep catalogues with specs, comparison and category landing pages.", modules: ["Spec filters", "Product compare", "GST/VAT engine", "Coupons"], liveDemoUrl: "", loomVideoUrl: "" },
  { id: "grocery", name: "Hyperlocal Grocery & Quick-Commerce", audience: "B2C", text: "Location-aware stock, delivery slots and fast repeat baskets.", modules: ["Delivery zones & slots", "Live stock", "Repeat baskets", "One-page checkout"], liveDemoUrl: "", loomVideoUrl: "" },
  { id: "wholesale", name: "B2B Wholesale & Bulk Ordering Portal", audience: "B2B", text: "Trade accounts, volume pricing and quick orders by SKU.", modules: ["Tiered wholesale pricing", "Minimum order rules", "GST/VAT engine", "Quote requests"], liveDemoUrl: "", loomVideoUrl: "" },
  { id: "hybrid", name: "Hybrid B2C + B2B Brand Store", audience: "B2C + B2B", text: "One catalogue, with retail prices for shoppers and trade prices for buyers.", modules: ["Retail & trade price lists", "Tiered wholesale pricing", "Dynamic filters", "One-page checkout"], liveDemoUrl: "", loomVideoUrl: "" },
];

/** Demo links for the five dashboards. */
export const dashboardDemos: Record<ConsoleId, Demo> = {
  super: { liveDemoUrl: "", loomVideoUrl: "" }, // Super Admin Command Center
  orders: { liveDemoUrl: "", loomVideoUrl: "" }, // Order & Fulfillment Operations
  stock: { liveDemoUrl: "", loomVideoUrl: "" }, // Multi-Warehouse Inventory Manager
  vendors: { liveDemoUrl: "", loomVideoUrl: "" }, // Vendor & Partner Portal
  revenue: { liveDemoUrl: "", loomVideoUrl: "" }, // Executive Revenue & Analytics Dashboard
};

/**
 * Demo links and live builds for the mobile app. Each QR code is drawn from its URL, so filling in the link is enough.
 * Empty: the code opens the interactive phone preview on this site, and a button asks for the build.
 */
export const appDemos = { liveDemoUrl: "", loomVideoUrl: "", apkUrl: "", testflightUrl: "" };
export const phoneTest = [
  { id: "android", name: "Android", source: "APK or Play Store demo", url: appDemos.apkUrl },
  { id: "ios", name: "iOS", source: "TestFlight or Expo preview", url: appDemos.testflightUrl },
];
export const storeReadiness = [
  { name: "Push Notifications", text: "Order updates and campaigns through Firebase (FCM) and Apple (APNs)." },
  { name: "Biometric Login", text: "Face ID, Touch ID and Android fingerprint, with a one-time code as the fallback." },
  { name: "Apple Pay / Google Pay", text: "One-tap checkout through your own payment gateway account." },
  { name: "App Store Submission Support", text: "We prepare the listing, fix anything a reviewer raises and resubmit. Apple and Google make the final decision." },
];

/* ---------- Global readiness ----------
 * What we can connect in each market, plus a made-up receipt. Tax rates are examples: check them before changing. */
const receiptEn = { title: "Receipt", item: "Wireless headphones", shipping: "Shipping,", free: "Free", total: "Total", pay: "Ways to pay" };
export const markets = [
  {
    name: "India", currency: "INR ₹", payments: ["Razorpay", "Stripe", "PayPal"], local: "GST lines on invoices, prices in rupees", shipping: ["Shiprocket", "DHL", "FedEx"],
    receipt: { lang: "en", price: "₹4,000", tax: "₹720", total: "₹4,720", courier: "Shiprocket", taxNote: "18% GST", words: { ...receiptEn, tax: "GST 18%" } },
  },
  {
    name: "Middle East", currency: "AED", payments: ["Tabby", "Tamara", "Telr", "PayTabs"], local: "Arabic right-to-left layouts, VAT lines on invoices", shipping: ["Aramex", "DHL", "FedEx"],
    receipt: {
      lang: "ar", price: "AED 200", tax: "AED 10", total: "AED 210", courier: "Aramex", taxNote: "5% VAT",
      words: { title: "إيصال", item: "سماعات لاسلكية", tax: "ضريبة القيمة المضافة 5%", shipping: "الشحن،", free: "مجاني", total: "الإجمالي", pay: "طرق الدفع" },
    },
  },
  {
    name: "United Kingdom", currency: "GBP £", payments: ["Stripe", "Adyen", "PayPal"], local: "VAT lines on invoices, prices in pounds", shipping: ["DHL", "FedEx"],
    receipt: { lang: "en", price: "£50.00", tax: "£10.00", total: "£60.00", courier: "DHL", taxNote: "20% VAT", words: { ...receiptEn, tax: "VAT 20%" } },
  },
  {
    name: "Europe", currency: "EUR €", payments: ["Stripe", "Adyen", "PayPal"], local: "VAT by country, cookie and consent settings", shipping: ["DHL", "FedEx"],
    receipt: { lang: "en", price: "€50.00", tax: "€9.50", total: "€59.50", courier: "DHL", taxNote: "19% VAT", words: { ...receiptEn, tax: "VAT 19% (Germany)" } },
  },
  {
    name: "United States", currency: "USD $", payments: ["Stripe", "PayPal", "Adyen"], local: "Sales tax by state, prices in dollars", shipping: ["EasyPost", "FedEx", "DHL"],
    receipt: { lang: "en", price: "$50.00", tax: "$4.00", total: "$54.00", courier: "FedEx", taxNote: "8% sales tax", words: { ...receiptEn, tax: "Sales tax 8%" } },
  },
];

/* ---------- Custom capabilities ---------- */
export const capabilities = [
  { title: "Custom Web & SaaS Platforms", text: "Products built around your workflow, from first schema to production.", stack: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL"], href: "/services/full-stack-development" },
  { title: "Native Android & iOS App Development", text: "One team for the app, its back end and the store submissions.", stack: ["React Native", "Flutter", "App Store", "Play Store"], href: "/services/full-stack-development" },
  { title: "API & Enterprise Integrations", text: "ERPs, CRMs and logistics kept in step through webhooks and custom APIs.", stack: ["ERPs", "CRMs", "Shipping webhooks", "REST", "GraphQL"], href: "/services/api-integrations" },
  { title: "Global Payment Architecture", text: "Multi-currency checkouts, subscriptions and split vendor payouts.", stack: ["Stripe", "Razorpay", "PayPal", "Subscriptions", "Split payouts"], href: "/services/payment-solutions" },
];

// Each service also has its own page at /services/[slug].
// `work` lists only projects whose folders show this kind of work; leave it empty otherwise.
export const services = [
  {
    slug: "full-stack-development",
    name: "Full-stack development",
    title: "Full-stack development.", sub: "From database to interface.",
    text: "Web and mobile products built end to end, with fast front ends, solid back ends and clean, documented code.",
    intro: "We build web and mobile products end to end: the screens people use, the server and database behind them, and the admin tools your team needs to run it all.",
    included: [
      { t: "Web applications", d: "Fast, responsive apps built with React and Next.js." },
      { t: "Mobile apps", d: "iOS and Android apps with React Native or Flutter." },
      { t: "Back end and databases", d: "APIs, business logic and data with Node.js, PostgreSQL or MongoDB." },
      { t: "Admin dashboards", d: "Tools for your team to manage users, bookings, orders and content." },
      { t: "Cloud and deployment", d: "Hosting, automated releases and monitoring, set up and documented." },
      { t: "Handover", d: "Clean, documented code, with every account transferred to you." },
    ],
    steps: [
      { t: "Plan the architecture", d: "We choose the stack, map the data and agree how the pieces fit before writing code." },
      { t: "Build in short cycles", d: "Features land in small, working pieces you can try on a staging link as we go." },
      { t: "Test on every screen", d: "Phone, tablet and desktop, plus the edge cases: slow networks, empty states, errors." },
      { t: "Launch and hand over", d: "We go live, transfer the code and accounts, and stay on for fixes." },
    ],
    tools: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "MongoDB", "React Native", "Flutter", "Docker", "AWS"],
    work: ["Nook", "Nook Partner Hub", "Chauffeur Group"],
    faqs: [
      { q: "Do you build both web and mobile?", a: "Yes. We build web apps with React and Next.js, and mobile apps with React Native or Flutter, often sharing one back end." },
      { q: "Can you take over an existing codebase?", a: "Yes. We start with a short review of the code, then agree what to fix, keep or rebuild before quoting." },
      { q: "Who owns the code?", a: "You do. The repository, design files and accounts are transferred to you at the end of the project." },
    ],
  },
  {
    slug: "ui-ux-design",
    name: "UI/UX design",
    title: "UI/UX design.", sub: "Shaped around real users.",
    text: "Research, flows and wireframes first, then a polished interface that works on phone, tablet and desktop.",
    intro: "We design around the people who will use your product. Research and flows come first, then wireframes, then a polished interface and design system your developers can build from.",
    included: [
      { t: "User research", d: "Short interviews and reviews to learn what your users need and where they get stuck." },
      { t: "Flows and wireframes", d: "The structure of every screen, agreed before any visual design." },
      { t: "Interface design", d: "A polished look for every screen, true to your brand." },
      { t: "Design systems", d: "Reusable components, colours and type, so the product stays consistent as it grows." },
      { t: "Clickable prototypes", d: "Try the product before it is built, and share it with your team or investors." },
      { t: "Responsive layouts", d: "Every screen designed for phone, tablet and desktop." },
    ],
    steps: [
      { t: "Understand", d: "We learn your goals, your users and your competitors on a discovery call." },
      { t: "Structure", d: "User flows and wireframes show how every screen works and connects." },
      { t: "Design", d: "The full interface in Figma, with feedback rounds until it feels right." },
      { t: "Prototype and hand off", d: "A clickable prototype and a tidy design file, ready for developers." },
    ],
    tools: ["Figma", "Wireframes", "Prototyping", "Design systems", "User flows", "Usability reviews"],
    work: ["TravGenie", "Bloom", "Muse Art Galleries"],
    faqs: [
      { q: "Can you design only, without building?", a: "Yes. You get a complete Figma file and prototype that any development team can build from." },
      { q: "How many feedback rounds do we get?", a: "The quote sets the number of rounds up front, so you know exactly what is included." },
      { q: "Can you redesign our existing product?", a: "Yes. We review what works today, then improve the flows and interface without losing what your users rely on." },
    ],
  },
  {
    slug: "api-integrations",
    name: "API integrations",
    title: "API integrations.", sub: "Your tools, connected.",
    text: "Third-party services, CRMs and internal systems linked through reliable APIs that keep working as you grow.",
    intro: "We connect your product to the services and systems you already rely on, and build a custom API when nothing off the shelf fits.",
    included: [
      { t: "Third-party services", d: "Maps, email, SMS, analytics and other services wired into your product." },
      { t: "CRM and ERP links", d: "Customer, order and stock data kept in step between your systems." },
      { t: "Custom APIs", d: "REST or GraphQL APIs designed, documented and secured for your product." },
      { t: "Webhooks and automations", d: "Events in one system trigger the right action in another, automatically." },
      { t: "Data sync and migration", d: "Existing data moved across, then checked against the original." },
      { t: "Monitoring", d: "Logging and alerts, so a failing connection is spotted before users notice." },
    ],
    steps: [
      { t: "Map the systems", d: "We list every system involved and the data that has to move between them." },
      { t: "Design the contract", d: "We agree what each API sends and receives, and what happens when something fails." },
      { t: "Build and test", d: "Integrations are built against test accounts first, then checked with real data." },
      { t: "Monitor", d: "Logging and alerts go live with the integration, and we watch it after launch." },
    ],
    tools: ["REST APIs", "GraphQL", "Node.js", "Python", "Webhooks", "Docker", "AWS"],
    work: [],
    faqs: [
      { q: "Can you connect a system with no public API?", a: "Often, yes. We look at exports, webhooks or a small custom service, and tell you honestly what is possible." },
      { q: "What happens if a third-party service goes down?", a: "We plan for it: retries, queues and clear error messages, so your product keeps working as well as it can." },
      { q: "Will you document the APIs you build?", a: "Yes. Every custom API comes with documentation your team or future developers can follow." },
    ],
  },
  {
    slug: "payment-solutions",
    name: "Payment solutions",
    title: "Payment solutions.", sub: "Secure from the first tap.",
    text: "Checkouts, subscriptions and payouts set up with the gateway that suits your market, tested end to end.",
    intro: "We set up checkout, subscriptions and payouts with the gateway that suits your market, then test every path from the first tap to a refund.",
    included: [
      { t: "Checkout flows", d: "Fast, clear checkout on web and mobile, with the payment methods your customers use." },
      { t: "Subscriptions", d: "Recurring billing, trials, upgrades and cancellations handled for you." },
      { t: "Payouts and split payments", d: "Money routed to partners, vendors or drivers for marketplace products." },
      { t: "Webhooks and reconciliation", d: "Every payment event recorded, so orders can be matched with the gateway." },
      { t: "Refunds and invoices", d: "Refunds, receipts and invoices your team can manage without a developer." },
      { t: "Security", d: "Card details stay with the payment gateway, following its security guidelines." },
    ],
    steps: [
      { t: "Choose the gateway", d: "We compare gateways for your market, currencies and fees, and recommend one." },
      { t: "Design the flow", d: "Checkout, confirmation, failure and refund screens are designed together." },
      { t: "Build and test", d: "Everything is built in the gateway's test mode, covering every success and failure path." },
      { t: "Go live", d: "We switch to live keys, watch the first real payments and stay on for support." },
    ],
    tools: ["Stripe", "Razorpay", "Webhooks", "Node.js", "PostgreSQL"],
    work: [],
    faqs: [
      { q: "Which payment gateway should we use?", a: "It depends on your market, currencies and business model. We compare the options on the discovery call and recommend one." },
      { q: "Do you store card details?", a: "No. Card details are handled by the payment gateway, so they never touch your servers." },
      { q: "Can you add payments to an existing product?", a: "Yes. We review your product first, then add checkout, subscriptions or payouts where they fit." },
    ],
  },
];

export const stack = [
  "Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "MongoDB", "Figma", "AWS",
  "React Native", "Flutter", "Python", "GraphQL", "REST APIs", "Docker", "Stripe", "Razorpay",
];

export const steps = [
  { title: "Discovery call", text: "A free call about your goals, your users, your budget and your timeline.", tags: ["Free call", "Goals", "Budget"] },
  { title: "Scope & quote", text: "We write down what gets built, when, and for how much, then send one fixed quote.", tags: ["Scope", "Timeline", "Fixed quote"] },
  { title: "Design", text: "Wireframes first, then the full interface in Figma, with feedback rounds before any code is written.", tags: ["Wireframes", "Figma", "Feedback"] },
  { title: "Build & integrate", text: "We build the design, connect APIs and payment gateways, and test on every screen size.", tags: ["Frontend", "Backend", "APIs & payments"] },
  { title: "Launch & support", text: "We go live, hand over every account and stay on for fixes and improvements.", tags: ["Launch", "Handover", "Support"] },
];

// Giant words in the scrolling band.
export const band = ["Design", "Build", "Connect", "Secure"];

/* ---------- Selected work ----------
 * liveUrl              paste the public https:// address; the case study's button then opens it ("Open Live Demo").
 * image / screenshots  the stores use real screens; stock photos stand in for the other covers.
 *                      Put files in /public/work and list them in `screenshots`.
 * outcome              counted from the delivered code. When a client shares a business
 *                      result (revenue, conversion, time saved), replace it with that.     */
export type Project = {
  name: string; kind: string; image: string; alt: string; screenshots: { src: string; alt: string }[]; liveUrl: string;
  problem: string; built: string; outcome: { value: string; label: string }[]; features: string[]; stack: string[];
  similar: { path: PathId; template?: TemplateId };
};
export const projects: Project[] = [
  {
    name: "Bloom", kind: "Multi-category store", image: "/work/bloom-home.jpg", alt: "Bloom home page with a camper van under hot-air balloons", liveUrl: "https://bloom-main-three.vercel.app",
    screenshots: [{ src: "/work/bloom-home.jpg", alt: "Bloom home page with a camper van under hot-air balloons" }, { src: "/work/bloom-category.jpg", alt: "Bloom Home & Living category page with filters and product cards" }],
    problem: "A store that sells fashion, home, beauty and electronics has to keep very different products easy to browse.",
    built: "A Next.js storefront on a shared commerce API, from product filters and comparison through to checkout, order tracking and returns.",
    outcome: [{ value: "45", label: "storefront screens" }, { value: "4", label: "shops on one shared API" }],
    features: ["Filters, search and product compare", "Coupons and reward points", "Checkout with GST and cash on delivery", "Order tracking, exchanges and returns", "Accounts with one-time codes"],
    stack: ["Next.js", "React", "Node.js", "Express", "Prisma"], similar: { path: "suite", template: "electronics" },
  },
  {
    name: "Bloom Handcrafted", kind: "Artisan clothing and home store", image: "/work/bloom-handcrafted-home.jpg", alt: "Bloom Handcrafted home page with the words Made slowly around a tree-lined path", liveUrl: "https://bloomecom-nine.vercel.app",
    screenshots: [{ src: "/work/bloom-handcrafted-home.jpg", alt: "Bloom Handcrafted home page with the words Made slowly around a tree-lined path" }, { src: "/work/bloom-handcrafted-story.jpg", alt: "Bloom Handcrafted story section reading Every thread carries a story" }],
    problem: "Handmade goods need room for the story behind them, without slowing down the purchase.",
    built: "An editorial storefront organised by craft, with a journal and member tiers. Staff edit its pages and products in a shared admin.",
    outcome: [{ value: "22", label: "storefront screens" }, { value: "4", label: "shops on one shared API" }],
    features: ["Collections by craft", "Journal", "Bloom Family member tiers", "Order tracking", "Homepage and menus edited in the admin"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"], similar: { path: "suite", template: "fashion" },
  },
  {
    name: "Zentrix", kind: "Fashion store", image: "/work/zentrix-home.jpg", alt: "Zentrix new arrivals with four product cards", liveUrl: "https://zentrix-six-umber.vercel.app",
    screenshots: [{ src: "/work/zentrix-home.jpg", alt: "Zentrix new arrivals with four product cards" }, { src: "/work/zentrix-product.jpg", alt: "Zentrix product page for an oversized knit with colour and size choices" }],
    problem: "Shoppers want to narrow down a fashion range and check delivery before they commit.",
    built: "A TanStack Start storefront with quick filters, product comparison and a delivery check on the product page.",
    outcome: [{ value: "17", label: "storefront screens" }, { value: "4", label: "shops on one shared API" }],
    features: ["Filters by type, brand and price", "Product compare and saved items", "Delivery check by PIN code", "Checkout and order tracking", "Store pages and issue reports"],
    stack: ["React", "TanStack Start", "TanStack Query", "TypeScript", "Tailwind CSS"], similar: { path: "suite", template: "fashion" },
  },
  {
    name: "Bloom Fashion", kind: "Fashion, beauty and home storefront", image: "/work/bloom-fashion-home.jpg", alt: "Bloom Fashion home page with a model in a red floral dress", liveUrl: "https://bloom-fashion-six.vercel.app",
    screenshots: [{ src: "/work/bloom-fashion-home.jpg", alt: "Bloom Fashion home page with a model in a red floral dress" }, { src: "/work/bloom-fashion-product.jpg", alt: "Bloom Fashion product page for a belted midi dress" }],
    problem: "A wide catalogue needs a strong first impression and a quick way into each department.",
    built: "A motion-led Next.js storefront design with department menus, brand pages and a full bag-to-order path, running on sample data.",
    outcome: [{ value: "20", label: "storefront screens" }, { value: "1", label: "path from bag to order" }],
    features: ["Department and brand pages", "Size and quantity selection", "Bag, coupons and checkout", "Delivery check by PIN code", "Account, orders and wishlist"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Redux Toolkit", "GSAP"], similar: { path: "suite", template: "fashion" },
  },
  {
    name: "Bloom Wellness", kind: "Supplement storefront", image: "/work/bloom-wellness-home.jpg", alt: "Bloom Wellness home page with a person meditating at sunset", liveUrl: "https://bloom-wellness-eight.vercel.app",
    screenshots: [{ src: "/work/bloom-wellness-home.jpg", alt: "Bloom Wellness home page with a person meditating at sunset" }],
    problem: "Supplements are often bought again every month, so a one-off purchase page is not enough.",
    built: "A compact Next.js storefront template with a choice between subscribing and buying once, running on sample data.",
    outcome: [{ value: "6", label: "storefront screens" }, { value: "2", label: "ways to buy: subscribe or one-time" }],
    features: ["Subscribe and save", "Filters by category, brand and price", "Product pages", "Cart and checkout"],
    stack: ["Next.js", "React", "TypeScript"], similar: { path: "suite", template: "fashion" },
  },
  {
    name: "BloomKart", kind: "Fashion e-commerce store", image: "/work/bloomkart-home.jpg", alt: "BloomKart home page section titled Dress Your Mood", liveUrl: "https://bloomkart-jade.vercel.app",
    screenshots: [{ src: "/work/bloomkart-home.jpg", alt: "BloomKart home page section titled Dress Your Mood" }, { src: "/work/bloomkart-product.jpg", alt: "BloomKart product page for a floral midi dress" }],
    problem: "Most storefront designs stop at checkout and leave returns, exchanges and refunds to email.",
    built: "A Next.js storefront covering the full order life cycle, including the failed, pending and offline states.",
    outcome: [{ value: "121", label: "storefront screens" }, { value: "4", label: "after-sales flows" }],
    features: ["Category, brand and deal pages", "Step-by-step checkout", "Coupons and gift cards", "Order tracking and invoices", "Returns, exchanges, refunds and cancellations"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"], similar: { path: "suite", template: "fashion" },
  },
  {
    name: "Nook", kind: "Hotel booking platform", image: img("1566073771259-6a8506099945"), alt: "Resort lodge with loungers beside a pool", screenshots: [], liveUrl: "",
    problem: "Guests need to compare stays by place as well as price, then book without losing their way.",
    built: "A Next.js front end that pairs search results with an interactive Leaflet map and carries the guest from a villa page straight into booking.",
    outcome: [{ value: "7", label: "guest screens" }, { value: "1", label: "path from search to booking" }],
    features: ["Search with map view", "Villa detail pages", "Booking flow", "Sign-up and sign-in", "Guest alerts"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Leaflet"], similar: { path: "custom" },
  },
  {
    name: "Nook Partner Hub", kind: "Property owner dashboard", image: img("1600585154340-be6161a56a0c"), alt: "Modern house lit up at dusk", screenshots: [], liveUrl: "",
    problem: "Property owners juggle rates, rooms, messages and payouts, and listing a new property is a long job.",
    built: "A partner console for daily operations, plus a guided listing flow that breaks onboarding into short steps.",
    outcome: [{ value: "16", label: "console screens" }, { value: "25", label: "sign-up and listing screens" }],
    features: ["Calendar and bulk rate editing", "Reservations and guest messages", "Finance and invoices", "Offers, reviews and insights", "Step-by-step property listing"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"], similar: { path: "custom" },
  },
  {
    name: "TravGenie", kind: "Corporate travel platform", image: img("1436491865332-7a61a109cc05"), alt: "Aeroplane wing above the clouds at sunrise", screenshots: [], liveUrl: "",
    problem: "Companies need staff to book travel themselves while staying inside policy and budget.",
    built: "A TanStack Start application where flights, hotels, travel policies and manager approvals share one workspace.",
    outcome: [{ value: "2", label: "booking types: flights and hotels" }, { value: "1", label: "workspace for trips, policy and approvals" }],
    features: ["Flight and hotel booking", "Travel policies", "Manager approvals", "Trip management", "Spend reports"],
    stack: ["React", "TanStack Start", "TanStack Query", "TypeScript", "Tailwind CSS", "Recharts"], similar: { path: "custom" },
  },
  {
    name: "Premium Transfers", kind: "Chauffeur booking website", image: img("1503376780353-7e6692767b70"), alt: "Black luxury car driving on an open road", screenshots: [], liveUrl: "",
    problem: "Chauffeur customers book both single transfers and multi-day hire, and each needs different details.",
    built: "A Next.js booking site with separate transfer and multi-day routes that meet at one review and confirmation step.",
    outcome: [{ value: "13", label: "screens" }, { value: "2", label: "booking journeys" }],
    features: ["Single-transfer booking", "Multi-day hire", "Vehicle selection", "Passenger details and review", "Customer accounts with email verification"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"], similar: { path: "custom" },
  },
  {
    name: "Chauffeur Group", kind: "CEO dashboard", image: img("1551288049-bebda4e38f71"), alt: "Analytics charts on a screen", screenshots: [], liveUrl: "",
    problem: "One leadership team runs three chauffeur brands and needs a single view of leads, quotes and fleet.",
    built: "A React console with a brand switcher, a lead-to-quote pipeline and a live operations map.",
    outcome: [{ value: "3", label: "brands in one console" }, { value: "2", label: "complete visual themes" }],
    features: ["Lead and quote desks", "Price calculator", "Live fleet map", "Fleet and lead import", "Operator onboarding and compliance"],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "D3"], similar: { path: "custom" },
  },
  {
    name: "Hawiyah", kind: "Bilingual company website", image: img("1620641788421-7a1c342ea42e"), alt: "Abstract purple and pink light", screenshots: [], liveUrl: "",
    problem: "A software company selling in English and Arabic needs both languages to feel native.",
    built: "A pre-rendered Next.js site in both languages, with a small admin area for email settings and logs.",
    outcome: [{ value: "2", label: "languages, English and Arabic" }, { value: "30", label: "page templates" }],
    features: ["English and Arabic content", "Demo request scheduler", "Solutions, industries and blog", "Email templates and delivery logs", "Admin sign-in"],
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "GSAP"], similar: { path: "custom" },
  },
  {
    name: "Muse Art Galleries", kind: "Gallery and catalogue site", image: img("1554907984-15263bfd63bd"), alt: "Gallery room hung with framed paintings", screenshots: [], liveUrl: "",
    problem: "A gallery needs its artists, artworks and exhibitions to be easy to browse and connected to each other.",
    built: "A Next.js site where every artwork links to its artist, collection and exhibitions.",
    outcome: [{ value: "13", label: "page templates" }, { value: "4", label: "linked content types" }],
    features: ["Artist profiles", "Artwork detail pages", "Collections by category", "Exhibitions and press", "Online catalogues"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"], similar: { path: "custom" },
  },
  {
    name: "Wrenford Technologies", kind: "IT company website", image: img("1522071820081-009f0129c71c"), alt: "Team working on laptops around a table", screenshots: [], liveUrl: "",
    problem: "An IT and SEO company needs to explain a broad set of services without overwhelming visitors.",
    built: "A Next.js marketing site with one page per service and scroll-led storytelling on the home page.",
    outcome: [{ value: "10", label: "page templates" }, { value: "1", label: "shared template for every service" }],
    features: ["Service detail pages", "Portfolio and testimonials", "Careers page", "Contact form", "Scroll-led motion"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"], similar: { path: "custom" },
  },
  {
    name: "Ops Console", kind: "Social platform admin", image: img("1512941937669-90a1b58e7e9c"), alt: "Phone screen showing social media apps", screenshots: [], liveUrl: "",
    problem: "A social platform's staff need to moderate, verify and support users, each with the right level of access.",
    built: "A role-based Next.js admin with design-complete screens for every module and unit tests on the core logic.",
    outcome: [{ value: "23", label: "admin screens" }, { value: "Role-based", label: "access throughout" }],
    features: ["Moderation and appeals", "User verification", "Payments and bookings", "Audit log", "Feature flags and platform health"],
    stack: ["Next.js", "React", "TypeScript", "Zod", "Vitest"], similar: { path: "custom" },
  },
];

/* ---------- Comparison ----------
 * {n} is a figure from `estimates`, shown in the visitor's currency. */
export const comparison = {
  columns: ["Subupee 14-Day Engine", "Traditional Agency", "DIY SaaS"],
  rows: [
    { name: "Time to launch", cells: ["14 days", "3–6 months", "2–4 weeks, web only"] },
    { name: "Native Android & iOS apps", cells: ["Included, 5+ templates", "{15000}+ extra", "Expensive monthly plugins"] },
    { name: "B2B wholesale + B2C hybrid", cells: ["Built in", "Custom build", "Enterprise tiers only"] },
    { name: "Source code & IP ownership", cells: ["Full source code, yours to run and change", "Yours", "Locked to the platform"] },
    { name: "Ongoing platform tax", cells: ["{0}, self-hosted", "{0}", "{100}–{2000}+/mo + % transaction fees"] },
  ],
  note: "Apps come with the Omnichannel Suite. Agency and SaaS figures are our own estimates of typical ranges, not any named company. The 14 days start once we have your brand assets, product data and gateway accounts. Hosting and payment gateway fees apply whichever you choose.",
};

/* ---------- Pricing ----------
 * Each currency has its own rounded price, so nothing is converted at a live rate. */
export const currencies = [
  { code: "USD", symbol: "$", tab: "USD $", name: "US dollars", locale: "en-US" },
  { code: "AED", symbol: "AED\u00a0", tab: "AED", name: "UAE dirhams", locale: "en-US" },
  { code: "GBP", symbol: "£", tab: "GBP £", name: "British pounds", locale: "en-GB" },
  { code: "EUR", symbol: "€", tab: "EUR €", name: "euros", locale: "en-US" },
  { code: "INR", symbol: "₹", tab: "INR ₹", name: "Indian rupees", locale: "en-IN" },
] as const;
export type Currency = (typeof currencies)[number]["code"];
export const money = (n: number, code: Currency = "USD") => {
  const c = currencies.find((x) => x.code === code)!;
  return `${c.symbol}${n.toLocaleString(c.locale)}`;
};
/** Our own rough estimates of what others charge, rounded for each currency. The key is the US dollar figure. */
const estimates: Record<number, Record<Currency, number>> = {
  0: { USD: 0, AED: 0, GBP: 0, EUR: 0, INR: 0 },
  100: { USD: 100, AED: 370, GBP: 80, EUR: 95, INR: 8500 },
  2000: { USD: 2000, AED: 7500, GBP: 1600, EUR: 1900, INR: 165000 },
  15000: { USD: 15000, AED: 55000, GBP: 12000, EUR: 14000, INR: 1250000 },
  25000: { USD: 25000, AED: 92000, GBP: 20000, EUR: 23000, INR: 2100000 },
  60000: { USD: 60000, AED: 220000, GBP: 48000, EUR: 56000, INR: 5000000 },
};
export const inCurrency = (text: string, code: Currency) => text.replace(/\{(\d+)\}/g, (_, n) => money(estimates[Number(n)][code], code))
  .replace("–AED\u00a0", "–"); // "AED 370–7,500", not the code twice
/** Made-up amounts in the previews. Whole multipliers, so that every sum still adds up; these are not exchange rates. */
const SAMPLE: Record<Currency, number> = { USD: 1, AED: 4, GBP: 1, EUR: 1, INR: 80 };
export const sample = (n: number, code: Currency) => money(n * SAMPLE[code], code);
/** The fonts in our PDFs have no rupee sign. */
export const forPdf = (s: string) => s.replace(/–₹/g, "–").replace(/₹/g, "Rs\u00a0");
export const pricingNote = "Prices exclude taxes, which your written quote shows if they apply · Milestone-based billing.";
export const pricing: { id: string; name: string; note: string; from: Record<Currency, number> | null; terms: string; badge?: string; points: string[]; cta: string; prefill: Prefill }[] = [
  {
    id: "launchpad", name: "Launchpad", note: "Ready-Made Web Suite", from: { USD: 1499, AED: 5500, GBP: 1199, EUR: 1399, INR: 125000 }, terms: "one-time",
    points: ["Choice of 5+ B2C or B2B dynamic storefront templates", "Full custom branding, typography, color system & domain setup", "1 Dedicated Supervision & Admin Dashboard", "Payment gateway & shipping API integration", "Production deployment + 14 days post-launch support"],
    cta: "Start with Launchpad", prefill: { path: "suite", modules: ["web", "admin", "payments"] },
  },
  {
    id: "omnichannel", name: "Omnichannel Suite", note: "Web + Android & iOS", from: { USD: 4999, AED: 18350, GBP: 3950, EUR: 4650, INR: 415000 }, terms: "one-time", badge: "Most Popular",
    points: ["Everything in Launchpad", "Branded Android & iOS mobile apps synced to the same backend", "Full Supervision Dashboard suite + push notification engine", "Google Play Store & Apple App Store publishing support", "100% source code, design files & cloud account handover"],
    cta: "Start with Omnichannel", prefill: { path: "suite", modules: ["web", "android", "ios", "admin", "payments"] },
  },
  {
    id: "pod", name: "Custom Product & Dev Pod", note: "Dedicated team", from: null, terms: "or monthly retainer",
    points: ["Custom UI/UX research, Figma design system & bespoke full-stack build", "Complex ERP/CRM integrations & custom marketplace workflows", "Dedicated engineers working directly with you via Slack/GitHub", "Flexible sprint-based or monthly SLA retainers"],
    cta: "Scope a custom build", prefill: { path: "custom" },
  },
];

/* ---------- Onboarding wizard ---------- */
export type PathId = "suite" | "custom" | "integration" | "pod";
export type ModuleId = "web" | "b2b" | "android" | "ios" | "admin" | "payments" | "apis";
export type Prefill = { path: PathId; modules?: ModuleId[]; template?: TemplateId; reference?: string; request?: string };
export const wizard = {
  paths: [
    { id: "suite", name: "Ready-Made E-Commerce Suite", text: "Rebrand our commerce engine and launch fast." },
    { id: "custom", name: "Custom Web/Mobile Product", text: "Designed and engineered around your idea." },
    { id: "integration", name: "API/Payment Integration", text: "Connect gateways, ERPs, CRMs or shipping." },
    { id: "pod", name: "Hire Dedicated Engineers", text: "Add our engineers to your team." },
  ] as { id: PathId; name: string; text: string }[],
  modules: [
    { id: "web", name: "Web Storefront" }, { id: "b2b", name: "B2B Wholesale Features" }, { id: "android", name: "Android App" },
    { id: "ios", name: "iOS App" }, { id: "admin", name: "Admin Dashboard" }, { id: "payments", name: "Payment Gateway" }, { id: "apis", name: "Custom APIs" },
  ] as { id: ModuleId; name: string }[],
  /** Ticked for you when a path is chosen. */
  defaults: { suite: ["web", "admin", "payments"], custom: [], integration: ["payments", "apis"], pod: [] } as Record<PathId, ModuleId[]>,
  timelines: ["Launch in 14 Days", "1–2 Months", "Ongoing Retainer"],
  /** The same four steps in each currency. */
  budgets: {
    USD: ["$1.5k–$3k", "$3k–$5k", "$5k–$10k", "$10k+"],
    AED: ["AED 5.5k–11k", "AED 11k–18k", "AED 18k–37k", "AED 37k+"],
    GBP: ["£1.2k–£2.4k", "£2.4k–£4k", "£4k–£8k", "£8k+"],
    EUR: ["€1.4k–€2.8k", "€2.8k–€4.6k", "€4.6k–€9k", "€9k+"],
    INR: ["₹1.25L–₹2.5L", "₹2.5L–₹4L", "₹4L–₹8L", "₹8L+"],
  } as Record<Currency, string[]>,
};

/* ---------- Guarantees ---------- */
export const guarantees = [
  { title: "Fixed-Price Quotes", text: "One written quote for the agreed scope, before any work starts." },
  { title: "Full Source Code Handover", text: "Code, design files and accounts are handed to you, with no licence fee to keep using them." },
  { title: "Direct Engineer Communication", text: "Zero middlemen. You talk to the people writing the code." },
  { title: "Post-Launch Support", text: "We stay on after launch, then month to month if you want." },
];

/* ---------- About page ----------
 * Only facts given by the studio. Add the founding year, milestones or the founder's story when they are ready. */
export const about = {
  description: "Subupee Infotech is a small studio in Bengaluru that builds online stores, dashboards, mobile apps and custom software.",
  title: "One small studio.", rest: "Based in Bengaluru, building for the world.",
  intro: "We build online stores, dashboards, mobile apps and custom software for businesses in India, the Middle East, Europe and the US.",
  facts: [
    { value: String(services.length), label: "services under one roof" },
    { value: String(projects.length), label: "projects in our portfolio" }, { value: "14", label: "days to launch a ready-made store" },
  ],
  story: [
    "Growing brands usually have two choices: rent a platform they can never own, or pay for a long custom build before they sell anything.",
    "We offer a third. Start from a commerce suite that is already designed, put your brand on it, and keep the source code. When you need something of your own, the same team builds it from scratch.",
    "We stay small on purpose. You speak to the person writing your code, so questions get answered and nothing is lost along the way.",
  ],
  principles: [
    { title: "You talk to engineers", text: "No account managers in between. You reach the people doing the work in Slack and GitHub." },
    { title: "The price is agreed first", text: "You get one written quote for the agreed scope before any work starts." },
    { title: "You see it as it grows", text: "Work lands in small pieces on a staging link, so you can try it and change direction early." },
    { title: "You leave with everything", text: "Code, design files and accounts are handed to you, with no licence fee to keep using them." },
  ],
  offers: [
    { title: "Launch a ready-made store", text: "A web store, admin dashboards and Android & iOS apps with your branding, on one backend.", href: "/#ecommerce-suite" },
    { title: "Build something custom", text: "Web and mobile products, API integrations and payments, designed around how you work.", href: "/services" },
  ],
};

/**
 * How many months form details stay in the studio. The Privacy Policy prints these numbers and the studio
 * deletes by them, so changing one here changes both. Emails in Gmail, and leads in the Google Sheet, are deleted by hand.
 */
export const retention = { enquiries: 24, careers: 12, leads: 12, projects: 12 };

/* ---------- Careers ----------
 * To list a job, change the title and intro, and say what the role is. */
export const careers = {
  description: "Subupee Infotech has no open jobs right now. You can still send your details for later.",
  title: "No open jobs right now.", rest: "Say hello anyway.",
  intro: "We are not hiring at the moment. If you would like to work with us later, leave your details and we will write to you when something fits.",
  roles: ["Design", "Front-end development", "Back-end development", "Mobile apps", "Something else"],
  work: [
    { title: "You talk to clients", text: "There is no account manager in between. The person who builds it explains it." },
    { title: "The studio is small", text: "We keep it that way on purpose, so everyone\u2019s work is easy to see." },
    { title: "Work ships in small pieces", text: "Each one goes to a staging link, where the client can try it early." },
  ],
};

/* ---------- Security ---------- */
export const security = [
  { name: "OWASP Security Standards", text: "Builds follow OWASP guidance." },
  { name: "Encrypted Payment Webhooks", text: "Sent over TLS, with signatures checked." },
  { name: "AWS / Docker CI/CD", text: "Repeatable, automated releases." },
  { name: "Automated Daily Backups", text: "Your store data, copied every day." },
];

/* ---------- FAQ ---------- */
export const faqGroups = [
  {
    group: "The commerce engine",
    items: [
      { q: "How much of a template can be customized?", a: "Branding, typography, colors, content and domain are part of every launch. New features or layouts beyond the template are scoped and quoted before we build them." },
      { q: "What does the 14-day launch cover?", a: "Rebranding, configuration, payment and shipping connections, testing and deployment. The clock starts once we have your brand assets, product data and gateway accounts. App store review time is set by Apple and Google and comes on top." },
      { q: "Can one store serve both retail and wholesale customers?", a: "Yes. The hybrid template keeps one catalogue and shows retail prices to shoppers and tiered trade prices to approved buyers." },
    ],
  },
  {
    group: "Apps and payments",
    items: [
      { q: "Do you handle Play Store and App Store approval?", a: "We prepare the builds, listings and submissions, and fix anything the reviewers raise. The apps are published under your own developer accounts. The final decision always rests with Google and Apple." },
      { q: "Which payment gateways do you support?", a: "Stripe, Razorpay and PayPal are the ones we set up most often, including multi-currency checkout, subscriptions and split vendor payouts. If your market needs another gateway, we check its API and include it in the quote." },
      { q: "Can you connect our ERP, CRM or courier?", a: "Yes, through their API or webhooks. If a system has no public API, we look at exports or a small custom service and tell you what is realistic." },
    ],
  },
  {
    group: "Ownership and support",
    items: [
      { q: "Who owns the source code?", a: "Work we create only for you is yours once it is paid for. A ready-made suite is built on a base we also use for other clients: you get its full source code and a permanent right to use, change and host it, with no license fee. Open-source parts keep their own licenses." },
      { q: "How long does a custom build take?", a: "It depends on the scope. Most start with a discovery call, then a written plan with dates and a fixed quote before any work begins." },
      { q: "What happens after launch?", a: "Launchpad includes 14 days of post-launch support. After that you can move to a monthly retainer for fixes, monitoring and new features, or take it from there yourself." },
      { q: "Who will I be talking to?", a: "The engineers building your product, in Slack and GitHub. There is no account manager in between." },
    ],
  },
];

export const closing = { lead: "Ready to launch?", rest: "Your store starts here." };
export const footerProjects = ["Nook", "TravGenie", "Premium Transfers", "Bloom"];
