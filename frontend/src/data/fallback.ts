import type { Product } from "@/lib/api";

/* Original catalogue shown only until the backend answers; API data always
   replaces it. Photography lives in /public/images (see lib/images.ts). */

export const CATEGORIES = [
  { slug: "ghee-oil", name: "Ghee & Oil", hue: 42, in_nav: true },
  { slug: "khejurer-gur", name: "Khejurer Gur", hue: 28, in_nav: true },
  { slug: "dates-gur-molasses-jaggery", name: "Dates & Gur", hue: 18, in_nav: true },
  { slug: "spices", name: "Spices", hue: 8, in_nav: true },
  { slug: "butter-spread", name: "Butter & Spread", hue: 50, in_nav: true },
  { slug: "functional-food", name: "Functional Food", hue: 140, in_nav: true },
  { slug: "pickle", name: "Pickles", hue: 90, in_nav: true },
  { slug: "nuts-seeds", name: "Nuts & Seeds", hue: 32, in_nav: true },
  { slug: "honey", name: "Natural Honey", hue: 38, in_nav: true },
  { slug: "whole-grain", name: "Whole Grain", hue: 70, in_nav: true },
  { slug: "dry-fish", name: "Dry Fish", hue: 200, in_nav: true },
  { slug: "beverage", name: "Beverage", hue: 160, in_nav: false },
];

const NAMES: Record<string, string[]> = {
  "ghee-oil": ["Granular Gawa Ghee", "Cold-Pressed Mustard Oil", "Deshi Ghee", "Coconut Oil"],
  "khejurer-gur": ["Date Palm Gur Patali", "Liquid Date Gur", "Nolen Gur"],
  "dates-gur-molasses-jaggery": ["Sukhari Dates", "Medjool Style Dates", "Sugarcane Gur"],
  spices: ["Turmeric Powder", "Red Chilli Powder", "Cumin Powder", "Garam Masala", "Coriander Powder", "Black Pepper"],
  "butter-spread": ["Cultured Butter", "Peanut Butter"],
  "functional-food": ["Moringa Powder", "Chia Seeds Mix", "Ashwagandha Powder", "Beetroot Powder"],
  pickle: ["Green Mango Pickle", "Garlic Pickle", "Mixed Pickle", "Olive Pickle"],
  "nuts-seeds": ["Roasted Almonds", "Cashew Nuts", "Mixed Seeds", "Walnuts"],
  honey: ["Sundarbans Honey", "Mustard Flower Honey", "Black Seed Honey", "Honey Combo"],
  "whole-grain": ["Red Rice", "Black Rice", "Foxtail Millet", "Whole Wheat Atta"],
  "dry-fish": ["Churi Dry Fish", "Loitta Dry Fish", "Chepa Dry Fish"],
  beverage: ["Herbal Tea Blend"],
};
const SIZES = ["500g", "1kg", "250g", "750g"];
const BRANDS = ["Harvest", "Shorot", "Nodi Farms", "Pahar", "Mati"];

export const FALLBACK_PRODUCTS: Product[] = CATEGORIES.flatMap((c, ci) =>
  (NAMES[c.slug] || []).flatMap((n, i) => {
    const sizes = i === 0 ? ["500g", "1kg"] : [SIZES[(ci + i) % 4]];
    return sizes.map((size, si) => {
      const price = 180 + ((ci * 137 + i * 211 + si * 320) % 1100);
      const save = i % 3 === 2 ? 0 : 40 + ((ci + i) % 6) * 25;
      return {
        id: `${c.slug}-${i}-${si}`,
        slug: `${n.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${size}`,
        title: `${n} ${size}`, category: { slug: c.slug, name: c.name },
        collections: [c.slug], vendor: BRANDS[(ci + i) % 5], brand: BRANDS[(ci + i) % 5],
        price, compare_at_price: save ? price + save : null, save_amount: save,
        sku: `HV-${1000 + ci * 50 + i * 3 + si}`, stock: c.slug === "dry-fish" && i === 0 ? 0 : 40,
        in_stock: !(c.slug === "dry-fish" && i === 0), tags: ["lab-tested"], flags: [],
        rating: 4.4 + ((ci + i) % 6) / 10, reviews_count: 3 + ((ci * 7 + i * 11) % 80),
        size_label: size, group_key: n.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        is_new: i === 1, is_combo: /combo/i.test(n), image: null, hue: c.hue + i * 9,
      } as Product;
    });
  })
);

const byCat = (s: string) => FALLBACK_PRODUCTS.filter((p) => p.category.slug === s);

export function fallbackHome() {
  return {
    hero: [
      { title: "Pure ghee, made the slow way", subtitle: "Granular, fragrant and lab tested — from village milk to your kitchen.", cta: "Shop Ghee & Oil", href: "/collections/ghee-oil", hue: 42 },
      { title: "Honey with nothing hidden", subtitle: "Single-origin lots, tested for purity, sealed at source.", cta: "Shop Honey", href: "/collections/honey", hue: 36 },
      { title: "Spices ground in small batches", subtitle: "No colour, no filler. Just the spice, at full strength.", cta: "Shop Spices", href: "/collections/spices", hue: 10 },
      { title: "Winter gur is here", subtitle: "Date palm gur tapped at dawn, set the same morning.", cta: "Shop Gur", href: "/collections/khejurer-gur", hue: 24 },
    ],
    categories: CATEGORIES.map((c) => ({ ...c, count: byCat(c.slug).length, products: byCat(c.slug) })),
    mega_deals: FALLBACK_PRODUCTS.filter((p) => p.save_amount).slice(0, 12),
    mega_deals_ends_at: new Date(Date.now() + 2 * 864e5 + 7 * 36e5).toISOString(),
    tabbed: Object.fromEntries(CATEGORIES.slice(0, 11).map((c) => [c.slug, byCat(c.slug)])),
    spices: byCat("spices"),
    brand_spotlight: { brand: "Shorot", products: FALLBACK_PRODUCTS.filter((p) => p.brand === "Shorot").slice(0, 4) },
    new_arrivals: FALLBACK_PRODUCTS.filter((p) => p.is_new).slice(0, 8),
    daily_needs: FALLBACK_PRODUCTS.slice(2, 10),
    brands: BRANDS.map((name, i) => ({ name, slug: name.toLowerCase().replace(/\s+/g, "-"), hue: 30 + i * 35, tagline: ["Our own pantry label", "Small-batch spices", "Riverine farms", "Hill-grown produce", "Soil-first grains"][i] })),
    stories: [
      { title: "Dawn at the date grove", text: "Sap collected before sunrise, gur set by mid-morning.", hue: 26, product: byCat("khejurer-gur")[0] },
      { title: "Mustard, cold-pressed", text: "Wooden ghani pressing keeps the bite and the nutrients.", hue: 48, product: byCat("ghee-oil")[2] },
      { title: "Hives at the forest edge", text: "Seasonal honey lots, never blended, never heated.", hue: 38, product: byCat("honey")[0] },
      { title: "Spices, sun-dried", text: "Whole spices sorted by hand before a slow grind.", hue: 10, product: byCat("spices")[1] },
      { title: "Rice from red soil", text: "Heritage grain milled lightly so the bran stays.", hue: 70, product: byCat("whole-grain")[0] },
    ],
    certifications: ["Lab Tested", "BSTI", "Halal", "Food Safety", "ISO 22000", "HACCP", "Organic Practice", "Trade Licence", "Export Ready", "Quality Mark", "Purity Seal", "Traceable Lot", "Hygiene Grade A", "Verified Source"].map((name) => ({ name })),
    reviews: {
      average: 4.9, total: 2400,
      items: [
        ["Rahima K.", "Dhaka", "The ghee smells like my grandmother's kitchen. You can tell nothing was added."],
        ["Tanvir H.", "Chattogram", "Mustard oil with real bite. Delivery outside Dhaka took two days."],
        ["Shirin A.", "Sylhet", "Ordered honey for my father. Sealed, dated, and the lab report is on the site."],
        ["Mahmudul I.", "Gazipur", "Spices are noticeably stronger — I use half of what I used to."],
        ["Farhana N.", "Khulna", "Gur arrived fresh in winter, not hard as a brick. Will order again."],
        ["Arif C.", "Rajshahi", "Cash on delivery, easy tracking, and the free gift actually came."],
        ["Nusrat J.", "Dhaka", "Pickles taste homemade, not factory-sweet."],
        ["Sajid R.", "Cumilla", "Packaging survived the courier. Red rice cooks beautifully."],
      ].map(([name, city, body], i) => ({ id: i, name, city, body, rating: 5, title: "Verified order", verified: true })),
    },
    flagship: { name: "Harvest Flagship Store", address: "House 12, Road 5, Block B, Mirpur-10, Dhaka 1216", hours: "Open daily 10:00 AM – 9:00 PM", note: "Cash and cards accepted in store." },
    popup: { enabled: true, title: "Get 10% off your first order", text: "Leave your mobile number and we will send a welcome code.", coupon: "WELCOME10" },
  };
}

export const FALLBACK_SETTINGS: any = {
  store: { name: "Harvest Food Service", phone: "09612-345678", hotline: "09612-345678", whatsapp: "+8801712345678", email: "hello@harvestfood.com.bd", address: "House 12, Road 5, Block B, Mirpur-10, Dhaka 1216" },
  announcement: [
    "প্রিপেইড অর্ডারে ৫% ছাড় — 5% off prepaid orders · Free shipping over ৳2,500",
    "Fast delivery across all 64 districts · Free shipping over ৳2,500",
    "Questions? WhatsApp or call us 10 AM – 9 PM, every day",
  ],
  delivery: { inside_dhaka: 70, outside_dhaka: 130, free_shipping_threshold: 2500 },
  gift_tiers: [
    { threshold: 2500, label: "FREE Shipping" },
    { threshold: 3000, label: "FREE Mustard Oil" },
    { threshold: 3500, label: "FREE Mustard Oil & Chilli" },
  ],
  payments: { cod: true, bkash: { enabled: true, mode: "manual", merchant_number: "01712-345678" }, online: { enabled: false } },
  prepaid_discount_percent: 5,
  popup: { enabled: true, title: "Get 10% off your first order", text: "Leave your mobile number and we will send a welcome code.", coupon: "WELCOME10" },
  chat: { enabled: true },
  flagship: { name: "Harvest Flagship Store", address: "House 12, Road 5, Block B, Mirpur-10, Dhaka 1216", hours: "Open daily 10:00 AM – 9:00 PM", note: "Cash and cards accepted in store." },
};
