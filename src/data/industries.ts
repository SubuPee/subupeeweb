import type { TemplateId } from "./siteData";

/**
 * One page per ready-made store, at /industries/[slug]. This says what the store can do, not what
 * clients have achieved: add results here only when a client shares them.
 */
export type Industry = {
  id: TemplateId; slug: string; name: string; short: string; title: string; sub: string; intro: string;
  demo: { title: string; rest: string; text: string };
  needs: { t: string; d: string }[];
  faqs: { q: string; a: string }[];
};

export const industries: Industry[] = [
  {
    id: "fashion", slug: "fashion", name: "Fashion & apparel", short: "Sizes, colors and new collections",
    title: "Online stores for fashion.", sub: "Made for sizes, colors and drops.",
    intro: "A store that shows clothes well, helps people pick the right size and keeps stock right for every color. It comes ready to carry your brand.",
    demo: { title: "Pick a color.", rest: "Then a size.", text: "Every color and size has its own stock, so nobody orders something you have run out of." },
    needs: [
      { t: "Sizes and colors", d: "Each combination has its own photo, price and stock count." },
      { t: "Collections and drops", d: "Prepare a new collection in private and publish it on the day you choose." },
      { t: "Size guides", d: "Measurements sit beside the size buttons, where people need them." },
      { t: "Filters that help", d: "Shoppers narrow by size, color, price and style without waiting." },
      { t: "Returns and exchanges", d: "Customers ask from their account. Your team approves from the dashboard." },
      { t: "Coupons and gift cards", d: "Run an offer for one collection, one group or everyone." },
    ],
    faqs: [
      { q: "Can each color have its own photos?", a: "Yes. Choosing a color changes the photos, the price if it differs, and the sizes left in stock." },
      { q: "Can we bring products from our current store?", a: "Usually, yes. If you can export them as a spreadsheet, we load them and check them with you before launch." },
      { q: "Do the apps show the same stock?", a: "Yes. The website and the Android and iOS apps share one backend, so a sale in one place updates the others. The apps come with the Omnichannel Suite." },
    ],
  },
  {
    id: "electronics", slug: "electronics", name: "Electronics & multi-category", short: "Specs, comparison and big catalogs",
    title: "Online stores for electronics.", sub: "Made for people who compare.",
    intro: "Big catalogs, long spec lists and careful buyers. This store makes thousands of details easy to search, filter and compare.",
    demo: { title: "Two laptops.", rest: "See only what differs.", text: "Long spec lists hide the answer. One tap removes every line that is the same." },
    needs: [
      { t: "Filters by spec", d: "Memory, screen size, brand, price: the filters follow each category." },
      { t: "Side-by-side comparison", d: "Shoppers line up products and see the differences first." },
      { t: "Many categories", d: "Each one gets its own landing page, filters and banners." },
      { t: "Warranty details", d: "Shown on the product, in the order and on the invoice." },
      { t: "Tax on invoices", d: "GST or VAT lines are worked out per product and printed for the buyer." },
      { t: "Stock by location", d: "See what each warehouse holds and move units between them." },
    ],
    faqs: [
      { q: "How many products can it hold?", a: "It is built for large catalogs. Tell us your number of products and variants, and we size the hosting for it in your quote." },
      { q: "Can we sell more than electronics?", a: "Yes. Each category has its own filters and page layout, so phones and furniture can live in one store." },
      { q: "Can it read stock from our ERP?", a: "Usually, through its API, webhooks or a scheduled file. We check your system first and tell you what is realistic." },
    ],
  },
  {
    id: "grocery", slug: "grocery", name: "Grocery & quick delivery", short: "Delivery areas, slots and fresh stock",
    title: "Online stores for grocery.", sub: "Made for local delivery.",
    intro: "Shoppers see what is in stock near them, choose a delivery time and reorder last week's basket in a few taps.",
    demo: { title: "Choose an area.", rest: "See the free times.", text: "Each delivery area has its own times, fee and stock. Full times close by themselves." },
    needs: [
      { t: "Delivery areas", d: "Draw where you deliver, with a fee and minimum order for each area." },
      { t: "Delivery times", d: "Set how many orders each slot can take. Full slots close by themselves." },
      { t: "Stock near the shopper", d: "People only see what the closest store can send." },
      { t: "Buy it again", d: "The last baskets are one tap away on the web and in the apps." },
      { t: "Sold by weight or piece", d: "Apples by the kilo, bread by the loaf, each priced correctly." },
      { t: "Swaps", d: "Shoppers say what to send if an item runs out." },
    ],
    faqs: [
      { q: "Can we use our own riders?", a: "Yes. Orders appear in the dashboard by area and time, so your team can plan its own routes. We can also connect a delivery company through its API." },
      { q: "Does it work for more than one store?", a: "Yes. Each store has its own stock and delivery areas, and one dashboard shows them all." },
      { q: "Can shoppers pay on delivery?", a: "Yes, you can switch cash on delivery on or off for each area, next to online payment." },
    ],
  },
  {
    id: "wholesale", slug: "wholesale", name: "B2B wholesale", short: "Trade accounts and bulk prices",
    title: "Online stores for wholesale.", sub: "Made for bulk orders.",
    intro: "Your trade customers log in, see their own prices and order by the case, without calling or emailing a spreadsheet.",
    demo: { title: "Order more.", rest: "Pay less per case.", text: "Prices drop by themselves as the order grows, and the buyer sees the saving at once." },
    needs: [
      { t: "Prices by quantity", d: "Set the steps once. The store works out the price for every order." },
      { t: "Trade accounts", d: "New buyers apply, you approve them, and prices stay hidden until then." },
      { t: "Quick order by code", d: "Paste product codes and amounts, or upload a CSV file." },
      { t: "Minimum orders", d: "Set a minimum per product, per order or per customer." },
      { t: "Quotes", d: "Buyers ask for a price on a large order and accept it online." },
      { t: "Tax numbers on invoices", d: "GST or VAT numbers are saved to the account and printed each time." },
    ],
    faqs: [
      { q: "Can each customer have their own prices?", a: "Yes. Put customers into groups with their own price list, or set a price for one customer." },
      { q: "Can buyers pay later by invoice?", a: "Yes. You choose which accounts may pay by invoice and how many days they have. Everyone else pays at checkout." },
      { q: "Can we keep taking orders by phone?", a: "Yes. Your team can place an order for a customer in the dashboard, with the same prices the customer would see." },
    ],
  },
  {
    id: "hybrid", slug: "retail-and-wholesale", name: "Retail and wholesale together", short: "One catalog, two price lists",
    title: "One store for retail and wholesale.", sub: "Two kinds of buyers, one catalog.",
    intro: "Shoppers see retail prices. Approved trade buyers log in to the same store and see theirs. You keep one set of products and one stock count.",
    demo: { title: "Same product.", rest: "Different buyer.", text: "Switch the buyer and watch the price, the minimum order and the way to pay change." },
    needs: [
      { t: "Two price lists", d: "Retail and trade prices sit side by side on every product." },
      { t: "One stock count", d: "A retail sale and a trade order draw from the same shelf." },
      { t: "Trade login", d: "Buyers apply on the site and see trade prices once you approve them." },
      { t: "Two ways to pay", d: "Card or wallet for shoppers, invoice for the accounts you trust." },
      { t: "Trade-only products", d: "Hide full cases from shoppers and show them only to trade buyers." },
      { t: "One order list", d: "Both kinds of orders reach the same dashboard, clearly marked." },
    ],
    faqs: [
      { q: "Do shoppers ever see trade prices?", a: "No. Trade prices show only after an approved buyer logs in." },
      { q: "Can we start with retail and add wholesale later?", a: "Yes. Both sides are part of the same store, so you can open the trade side when you are ready." },
      { q: "Does it need two websites?", a: "No. It is one website, one catalog and one dashboard. If you want separate addresses, we can quote for that." },
    ],
  },
];
export const industryOf = (id: TemplateId) => industries.find((x) => x.id === id)!;
