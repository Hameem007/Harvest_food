"use client";
import { FALLBACK_PRODUCTS } from "@/data/fallback";
import manifest from "@/data/image-manifest.json";
import { Countdown, I, Icon, PackArt, ProductCard, Stars, Stepper } from "@/components/ui";
import { GiftProgress } from "@/components/drawers";

const COLORS: [string, string, string][] = [
  ["Forest", "#0B4A30", "Headings, nav, dark sections"], ["Pine", "#063B28", "Footer, deep panels"],
  ["Cream", "#FFF9EE", "Page background"], ["Sun", "#FFC61A", "Announcement, active, PDP add"],
  ["Save orange", "#F97316", "SAVE ৳ pills, eyebrows"], ["CTA green", "#149A4A", "Add to cart, confirm"],
  ["Danger", "#D92D20", "Sold out, errors, badges"], ["Chat purple", "#6D28D9", "Chat only"],
];

export default function StyleGuide() {
  const discounted = FALLBACK_PRODUCTS.find((p) => p.save_amount)!;
  const soldOut = FALLBACK_PRODUCTS.find((p) => !p.in_stock)!;
  const fresh = FALLBACK_PRODUCTS.find((p) => p.is_new && !p.save_amount) || FALLBACK_PRODUCTS[5];
  return (
    <div className="wrap py-10">
      <p className="eyebrow">Design system</p>
      <h1 className="text-4xl md:text-5xl font-extrabold text-forest mt-2">Harvest style guide</h1>
      <p className="text-gray-500 mt-3 max-w-2xl">Inter + Hind Siliguri, warm cream, white rounded cards (18px), pill badges, soft shadows. Savings always in taka, never percent. All art is generated and replaceable.</p>

      <h2 className="text-2xl font-extrabold text-forest mt-12 mb-5">Colour</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {COLORS.map(([n, hex, use]) => (
          <div key={hex} className="card overflow-hidden">
            <div className="h-24 border-b border-cream" style={{ background: hex }} />
            <div className="p-4"><p className="font-extrabold text-forest text-sm">{n}</p>
              <p className="font-mono text-xs text-gray-400">{hex}</p><p className="text-xs text-gray-500 mt-1">{use}</p></div>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-extrabold text-forest mt-12 mb-5">Type & buttons</h2>
      <div className="bg-white rounded-[24px] p-8">
        <p className="eyebrow">Eyebrow · uppercase tracked orange</p>
        <p className="text-5xl font-extrabold text-forest mt-2">Pure ghee, made slowly</p>
        <p className="text-2xl font-extrabold text-forest mt-3">Section heading, extra-bold dark green</p>
        <p className="text-gray-600 mt-2 max-w-xl">Body 14–16px. <span className="bn">বাংলা লেখা Hind Siliguri-তে — চেকআউটে বাংলা টগল আছে।</span></p>
        <div className="flex flex-wrap gap-3 mt-7 items-center">
          <button className="btn bg-cta text-white px-6 py-3">Add to Cart</button>
          <button className="btn border-2 border-forest text-forest px-6 py-2.5">Buy Now (card)</button>
          <button className="btn bg-gradient-to-r from-sun to-[#FF9E1B] text-pine px-6 py-3">Add (PDP)</button>
          <button className="btn bg-forest text-white px-6 py-3">Buy Now (PDP)</button>
          <button className="btn bg-black text-white px-6 py-3">Checkout</button>
          <button className="btn bg-[#E2136E] text-white px-6 py-3">Pay with bKash</button>
          <button disabled className="btn bg-cta text-white px-6 py-3">Out of Stock</button>
          <Stepper qty={2} set={() => {}} />
          <Stars n={4.9} size={17} />
        </div>
        <div className="flex flex-wrap gap-2.5 mt-6 items-center">
          <span className="bg-save text-white text-[11px] font-extrabold px-3 py-1.5 rounded-full">SAVE ৳150</span>
          <span className="bg-forest text-white text-[11px] font-extrabold px-3 py-1.5 rounded-full">NEW</span>
          <span className="bg-black/75 text-white text-[11px] font-bold px-3 py-1.5 rounded-full">Sold out</span>
          <span className="bg-cta/10 text-cta text-[11px] font-extrabold px-3 py-1.5 rounded-full">✓ Verified purchase</span>
          <Countdown to={Date.now() + 26 * 36e5} />
          <span className="flex gap-2 text-forest">{[I.leaf, I.shield, I.truck, I.heart, I.cart, I.chat].map((d, i) => <Icon key={i} d={d} />)}</span>
        </div>
      </div>

      <h2 className="text-2xl font-extrabold text-forest mt-12 mb-5">Cards & gifts</h2>
      <div className="grid md:grid-cols-4 gap-4 items-start">
        <ProductCard p={discounted} /><ProductCard p={fresh} /><ProductCard p={soldOut} />
        <div className="space-y-4">
          <GiftProgress quote={{ subtotal: 3150, gift_progress_percent: 90, next_gift: { threshold: 3500, label: "FREE Mustard Oil & Chilli" },
            gifts: [{ threshold: 2500, label: "FREE Shipping", unlocked: true }, { threshold: 3000, label: "FREE Mustard Oil", unlocked: true }, { threshold: 3500, label: "FREE Mustard Oil & Chilli", unlocked: false }] }} />
          <div className="rounded-[18px] overflow-hidden"><PackArt hue={140} sub="Natural honey" seed={1} className="w-full" /></div>
        </div>
      </div>

      <h2 className="text-2xl font-extrabold text-forest mt-12 mb-3">Image manifest</h2>
      <p className="text-sm text-gray-500 mb-5 max-w-2xl">{manifest.note}</p>
      <div className="bg-white rounded-[24px] overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-gray-400 border-b border-cream">
            {["Slot", "Size", "Format", "Where"].map((h) => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead>
          <tbody>{manifest.slots.map((s) => (
            <tr key={s.slot} className="border-b border-cream last:border-0">
              <td className="px-5 py-3.5 font-extrabold text-forest">{s.slot}</td>
              <td className="px-5 py-3.5">{s.size}</td><td className="px-5 py-3.5 text-gray-500">{s.format}</td>
              <td className="px-5 py-3.5 text-gray-500">{s.where}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-4">Source: <code>src/data/image-manifest.json</code></p>
    </div>
  );
}
