import type { CSSProperties } from "react";
/* Photographic image system. Every slot is a real photo under /images/;
   an admin-supplied absolute URL (or /images/… path) always wins.
   Products map by keyword first, then category, with a stable hash picking
   the variant + crop so a grid of one category never looks cloned. */

export const hash = (s = "") => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
const P = (n: string) => `/images/products/${n}.jpg`;

const RULES: [RegExp, string[]][] = [
  [/honey combo/, ["honey-2"]],
  [/wellness combo/, ["moringa"]],
  [/gur combo|combo pack/, ["gur-1"]],
  [/nut and seed|nut.*combo/, ["nuts"]],
  [/ghee and|honey and ghee/, ["combo"]],
  [/gift/, ["gift-box"]],
  [/spice (combo|box)|whole spice/, ["spices-2", "garam-masala"]],
  [/pickle|achar|balachao/, ["pickle-1", "pickle-2"]],
  [/dry fish|churi|loitta|kachki|puti|rupchanda|chepa/, ["dry-fish"]],
  [/honeycomb|raw wild honey/, ["honey-2", "honey-1"]],
  [/combo|trail mix|mixed nuts/, ["combo", "gift-box"]],
  [/honey/, ["honey-1", "honey-2"]],
  [/ghee/, ["ghee-1", "ghee-2"]],
  [/mustard oil/, ["mustard-oil"]],
  [/coconut oil/, ["oil-2"]],
  [/sesame|black cumin oil|vinegar|\boil\b/, ["mustard-oil"]],
  [/\btea\b/, ["tea"]],
  [/turmeric/, ["turmeric"]],
  [/chilli|chili|naga|morich/, ["chilli"]],
  [/garam|masala/, ["garam-masala", "spices-2"]],
  [/cumin|jeera|coriander|fennel|fenugreek|panch phoron|radhuni|poppy|mustard seeds/, ["cumin", "spices-2"]],
  [/cardamom|cinnamon|clove|pepper|bay leav|star anise|nutmeg|mace|kasuri|ginger|garlic powder|onion|salt/, ["spices-2", "garam-masala", "cumin"]],
  [/dates|ajwa|sukkari|sukhari|medjool|mabroom/, ["dates-1", "dates-2"]],
  [/gur|molasses|jaggery|coconut sugar/, ["gur-1", "gur-2"]],
  [/peanut butter|almond butter/, ["butter", "nuts"]],
  [/butter|spread/, ["butter"]],
  [/chia|tokma|isabgul/, ["chia"]],
  [/moringa|spirulina|wheatgrass|ashwagandha|amla|triphala|beetroot|wellness/, ["moringa", "moringa", "chia"]],
  [/rice/, ["rice"]],
  [/atta|flour|millet|barley|quinoa|oats|lentil|chickpea|grain/, ["grain", "rice"]],
  [/almond|cashew|walnut|pistachio|hazelnut|peanut|raisin|apricot|fig|\bnuts?\b/, ["nuts", "seeds"]],
  [/seeds|flax|pumpkin|sunflower|protein/, ["seeds", "chia"]],
];

export const CATEGORY_POOL: Record<string, string[]> = {
  "ghee-oil": ["ghee-1", "mustard-oil", "ghee-2", "oil-2"],
  "khejurer-gur": ["gur-1", "gur-2"],
  "dates-gur-molasses-jaggery": ["dates-1", "gur-2", "dates-2"],
  spices: ["chilli", "turmeric", "cumin", "garam-masala", "spices-2"],
  "butter-spread": ["butter"],
  "functional-food": ["moringa", "chia", "seeds"],
  pickle: ["pickle-1", "pickle-2"],
  "nuts-seeds": ["nuts", "seeds"],
  honey: ["honey-1", "honey-2"],
  "whole-grain": ["rice", "grain"],
  "dry-fish": ["dry-fish"],
  beverage: ["tea"],
};

export function productSrc(p: any): string {
  const img = p?.image;
  if (img && (/^https?:\/\//.test(img) || img.startsWith("/images/"))) return img;
  const text = `${p?.title || ""} ${String(p?.slug || "").replace(/-/g, " ")}`.toLowerCase();
  const key = p?.slug || p?.title || "harvest";
  for (const [re, pool] of RULES) if (re.test(text)) return P(pool[hash(key) % pool.length]);
  const pool = CATEGORY_POOL[p?.category?.slug] || ["combo", "spices-2", "honey-1"];
  return P(pool[hash(key) % pool.length]);
}

/* Stable per-product crop + grade so repeated photos read as different shots. */
const POS = ["50% 50%", "38% 42%", "62% 46%", "46% 62%", "58% 34%", "34% 58%", "66% 64%", "50% 38%"];
export function cropStyle(key = ""): CSSProperties {
  const h = hash(key);
  return { objectPosition: POS[h % POS.length], transform: `scale(${1 + (h % 4) * 0.05})`,
    filter: `saturate(${0.96 + (h % 5) * 0.035}) brightness(${0.99 + (h % 3) * 0.015})` };
}
/* PDP gallery: same product photo, four genuine crops (pack / seal / detail / serve). */
export const GALLERY_CROPS: CSSProperties[] = [
  { objectPosition: "50% 50%" },
  { objectPosition: "50% 18%", transform: "scale(1.65)" },
  { objectPosition: "24% 78%", transform: "scale(1.8)" },
  { objectPosition: "76% 66%", transform: "scale(1.55)" },
];

export const categorySrc = (slug = "") =>
  P(({ "ghee-oil": "ghee-1", "khejurer-gur": "gur-1", "dates-gur-molasses-jaggery": "dates-1", spices: "spices-2",
    "butter-spread": "butter", "functional-food": "moringa", pickle: "pickle-1", "nuts-seeds": "nuts",
    honey: "honey-1", "whole-grain": "rice", "dry-fish": "dry-fish", beverage: "tea" } as any)[slug] || "combo");

export const bannerSrc = (slug = "") =>
  ({ spices: "/images/banners/collection-spices.jpg", honey: "/images/banners/collection-honey.jpg",
     "ghee-oil": "/images/banners/collection-ghee.jpg", "khejurer-gur": "/images/hero/hero-3.jpg",
     "dates-gur-molasses-jaggery": "/images/hero/hero-3.jpg", "butter-spread": "/images/banners/collection-ghee.jpg",
     beverage: "/images/banners/collection-generic.jpg" } as any)[slug] || "/images/banners/collection-generic.jpg";

export const HERO = [1, 2, 3, 4].map((n) => `/images/hero/hero-${n}.jpg`); // honey, ghee, gur, spices
export const STORY = [1, 2, 3, 4, 5].map((n) => `/images/story/story-${n}.jpg`);
/* story-1 beekeeper, 2 rice field, 3 palm tapper, 4 spice market, 5 pickle maker —
   match the photo to the story's collection, never by position. */
export const storySrc = (collection = "", i = 0) =>
  ({ honey: STORY[0], "whole-grain": STORY[1], "khejurer-gur": STORY[2], "dates-gur-molasses-jaggery": STORY[2],
     spices: STORY[3], pickle: STORY[4] } as any)[collection] || STORY[i % STORY.length];
export const FLAGSHIP = "/images/store/flagship-wide.jpg";

/* Free-text (blog / page art) → a fitting photo, never flat illustration. */
export function artSrc(text = "", seed = 0) {
  const t = text.toLowerCase();
  for (const [re, pool] of RULES) if (re.test(t)) return P(pool[Math.abs(seed) % pool.length]);
  const pool = ["/images/story/story-1.jpg", "/images/story/story-2.jpg", "/images/banners/collection-generic.jpg",
    "/images/story/story-3.jpg", "/images/story/story-4.jpg", "/images/story/story-5.jpg"];
  return pool[hash(text + seed) % pool.length];
}
