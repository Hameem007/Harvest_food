"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { STORE, tk, type Product } from "@/lib/api";
import { FLAGSHIP, artSrc, cropStyle, hash, productSrc } from "@/lib/images";
import { useStore } from "@/context/store";

/** Photo slot for free-text art (blog, pages). Name kept from the old SVG pack art. */
export function PackArt({ label = "", sub = "", className = "", seed = 0 }: any) {
  return <img src={artSrc(`${sub} ${label}`, seed)} alt={sub || label || ""} loading="lazy"
    className={`${className} object-cover`} style={cropStyle(`${sub}${seed}`)} />;
}

export function ProductImage({ p, className = "w-full h-full object-cover", style }: { p: Product; className?: string; style?: any }) {
  return <img src={productSrc(p)} alt={p?.title || ""} loading="lazy" className={className}
    style={{ ...cropStyle(p?.slug || p?.title || ""), ...style }} />;
}

export const Stars = ({ n = 5, size = 14 }: { n?: number; size?: number }) => (
  <span className="inline-flex gap-[1px]" aria-label={`${n} stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(n) ? "#F97316" : "#E5E7EB"}><path d="M12 2l3 6.6 7 .8-5.2 4.8L18.2 21 12 17.5 5.8 21l1.4-6.8L2 9.4l7-.8z" /></svg>
    ))}
  </span>
);

export const Icon = ({ d, size = 20, fill = false }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
export const I = {
  heart: "M12 21s-8-4.9-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 6.1-8 11-8 11z",
  cart: "M3 3h2l2.4 12.4A2 2 0 0 0 9.4 17h8.2a2 2 0 0 0 2-1.6L21 7H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm10 17-4.3-4.3",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0",
  truck: "M2 6h12v11H2zM14 10h4l3 3v4h-7zM6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  phone: "M5 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z",
  x: "M6 6l12 12M18 6 6 18", menu: "M4 7h16M4 12h16M4 17h16",
  lock: "M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2",
  check: "M4 12.5 9.5 18 20 6.5", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  chat: "M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z",
  leaf: "M5 19C5 10 11 4 20 4c0 9-5 15-13 15M5 19c2-6 6-10 11-12",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  home: "M4 11 12 4l8 7M6 10v10h12V10",
  bolt: "M13 2 4 14h6l-1 8 9-12h-6z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5l3 2",
  gift: "M4 10h16v10H4zM12 10v10M3 6h18v4H3zM12 6c-4 0-5-4-2.5-4S12 6 12 6zm0 0c4 0 5-4 2.5-4S12 6 12 6z",
};

/* ---- Card: white 1px, SAVE gradient, cream heart, orange category, black
   title/price, divider, stacked dark-green Add + outline Buy (HF anatomy) ---- */
export function ProductCard({ p, vendor = false, story = false }: { p: Product; vendor?: boolean; story?: boolean }) {
  const { add, buyNow, toggleWish, isWished } = useStore();
  if (!p) return null;
  const save = p.save_amount ?? (p.compare_at_price ? p.compare_at_price - p.price : 0);
  const out = p.in_stock === false || p.stock === 0;
  return (
    <article className="bg-white border border-line rounded-2xl shadow-[0_2px_10px_#063b280a] hover:shadow-[0_10px_28px_#063b2818] transition flex flex-col min-w-0 h-full p-3.5">
      <div className="relative aspect-square rounded-[10px] overflow-hidden bg-[#FAF7EF] group">
        <Link href={`/products/${p.slug}`}><ProductImage p={p} className="w-full h-full object-cover group-hover:scale-[1.05] transition duration-300" /></Link>
        {save > 0 && <span className="save-pill absolute top-2.5 left-2.5 text-white text-[11px] font-bold px-2.5 h-6 inline-flex items-center rounded-full shadow">SAVE {tk(save)}</span>}
        {p.is_new && !save && <span className="absolute top-2.5 left-2.5 bg-bright text-white text-[11px] font-bold px-2.5 h-6 inline-flex items-center rounded-full">NEW</span>}
        {out && <span className="absolute bottom-2.5 left-2.5 bg-black/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">Sold out</span>}
        <button aria-label="Wishlist" onClick={() => toggleWish(p)}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-cream shadow grid place-items-center hover:scale-110 transition ${isWished(p.slug) ? "text-danger" : "text-gray-600"}`}>
          <Icon d={I.heart} size={17} fill={isWished(p.slug)} />
        </button>
      </div>
      <div className="pt-3 flex flex-col flex-1">
        <p className="text-[12px] font-semibold text-save leading-tight">{vendor ? (p.vendor || p.brand) : p.category?.name}</p>
        <Link href={`/products/${p.slug}`} className="font-semibold text-gray-900 leading-snug line-clamp-2 min-h-[44px] text-[15px] mt-1 hover:text-cta">{p.title}</Link>
        <p className="flex items-center gap-1.5 text-xs text-gray-500 h-5">
          {p.reviews_count ? <><Stars n={p.rating || 5} /><span className="font-medium">{(p.rating || 0).toFixed(1)} ({p.reviews_count})</span></> : <span className="text-cta font-semibold">✓ Lab tested lot</span>}
        </p>
        <div className="border-t border-line mt-2 pt-2.5 flex items-baseline gap-2">
          <span className="text-[18px] font-bold text-gray-900">{tk(p.price)}</span>
          {p.compare_at_price && p.compare_at_price > p.price && <span className="text-sm text-gray-400 line-through">{tk(p.compare_at_price)}</span>}
        </div>
        <div className="mt-3 space-y-2">
          {!story && <button disabled={out} onClick={() => add(p)}
            className="btn w-full h-11 bg-cta hover:bg-forest text-white text-sm flex items-center justify-center gap-2">
            {!out && <Icon d={I.cart} size={16} />}{out ? "Out of Stock" : "Add to Cart"}</button>}
          <button disabled={out} onClick={() => buyNow(p)}
            className="btn w-full h-11 bg-white border-[1.5px] border-cta text-cta hover:bg-mint text-sm flex items-center justify-center gap-1.5">
            <Icon d={I.bolt} size={15} fill /> Buy Now</button>
        </div>
      </div>
    </article>
  );
}

export function SectionHead({ eyebrow, title, href, light = false, tone = "", sub, centre = false, children }: any) {
  return (
    <div className={`flex gap-4 mb-6 ${centre ? "text-center flex-col items-center justify-center" : "items-end justify-between"}`}>
      <div>
        {eyebrow && <p className={`eyebrow ${tone}`}>{eyebrow}</p>}
        <h2 className={`text-[28px] md:text-[38px] leading-[1.12] font-bold mt-2.5 ${light ? "text-white" : "text-gray-900"}`}>{title}</h2>
        {sub && <p className={`text-sm mt-1.5 ${light ? "text-white/70" : "text-gray-500"}`}>{sub}</p>}
      </div>
      {children}
      {href && <Link href={href} className="shrink-0 text-sm font-semibold text-save hover:text-[#EA580C] pb-1.5 whitespace-nowrap">View All <span aria-hidden>→</span></Link>}
    </div>
  );
}

export function Carousel({ children, itemClass = "w-[238px] sm:w-[276px] xl:w-[296px]", arrows = true }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: true, r: false });
  const sync = () => { const e = ref.current; if (e) setEdge({ l: e.scrollLeft < 8, r: e.scrollLeft > e.scrollWidth - e.clientWidth - 8 }); };
  useEffect(() => { sync(); const e = ref.current; if (!e) return; const o = new ResizeObserver(sync); o.observe(e); return () => o.disconnect(); }, [children]);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * Math.max(320, (ref.current.clientWidth || 600) * 0.82), behavior: "smooth" });
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <div className="relative">
      <div ref={ref} onScroll={sync} className="flex gap-5 overflow-x-auto no-scrollbar snap-x pb-1 pr-1">
        {items.map((c: any, i: number) => <div key={i} className={`${itemClass} shrink-0 snap-start`}>{c}</div>)}
      </div>
      {arrows && items.length > 3 && ([[-1, "left-2", "‹", edge.l], [1, "right-2", "›", edge.r]] as any[]).map(([d, pos, ch, off]) => (
        <button key={ch} aria-label={d < 0 ? "Previous" : "Next"} onClick={() => scroll(d)} disabled={off}
          className={`hidden md:grid absolute top-[34%] ${pos} w-11 h-11 place-items-center rounded-full bg-white shadow-[0_6px_20px_#0000002b] text-save text-[26px] leading-none z-10 transition ${off ? "opacity-0 pointer-events-none" : "hover:scale-110"}`}>{ch}</button>
      ))}
    </div>
  );
}

export function Countdown({ to, compact = false }: { to?: string | number; dark?: boolean; compact?: boolean }) {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const end = typeof to === "number" ? to : to ? new Date(to).getTime() : Date.now() + 2 * 864e5;
    const t = () => setLeft(Math.max(0, end - Date.now())); t();
    const id = setInterval(t, 1000); return () => clearInterval(id);
  }, [to]);
  const s = Math.floor(left / 1000);
  if (compact) return <span className="font-bold tabular-nums bg-black text-white rounded-md px-2.5 py-1 text-sm">
    {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}</span>;
  const parts: [number, string][] = [[Math.floor(s / 86400), "Days"], [Math.floor(s / 3600) % 24, "Hours"], [Math.floor(s / 60) % 60, "Mins"], [s % 60, "Secs"]];
  return (
    <div className="flex items-start gap-1.5 sm:gap-2">
      {parts.map(([v, l], i) => (
        <div key={l} className="flex items-start gap-1.5 sm:gap-2">
          {i > 0 && <span className="text-xl font-bold text-gray-800 leading-[56px]">:</span>}
          <div className="text-center">
            <p className="w-[52px] h-[54px] sm:w-14 sm:h-14 bg-black text-white rounded-lg grid place-items-center text-2xl font-bold tabular-nums shadow">{String(v).padStart(2, "0")}</p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mt-1.5">{l}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export const Stepper = ({ qty, set, disabled = false, small = false }: any) => (
  <div className={`inline-flex items-center border border-[#D5DED5] rounded-lg bg-white shrink-0 ${disabled ? "opacity-40" : ""} ${small ? "" : "h-[54px]"}`}>
    <button disabled={disabled} aria-label="Decrease" onClick={() => set(qty - 1)} className={`${small ? "w-8 h-8" : "w-11 h-full"} font-semibold text-lg text-gray-700`}>−</button>
    <span className={`${small ? "w-7" : "w-9"} text-center font-bold tabular-nums`}>{qty}</span>
    <button disabled={disabled} aria-label="Increase" onClick={() => set(qty + 1)} className={`${small ? "w-8 h-8" : "w-11 h-full"} font-semibold text-lg text-gray-700`}>+</button>
  </div>
);

/* Original brand wordmarks — each label keeps its own colour, mark and type. */
const BRAND_STYLE: Record<string, any> = {
  harvest: { c: "#063B28", a: "#FFC61A", mark: "leaf", f: "inherit", w: 800, ls: "-.02em", sub: "FOOD SERVICE" },
  "grameen gold": { c: "#8A5A00", a: "#D97706", mark: "sun", f: "Georgia,serif", w: 700, ls: ".01em", sub: "EST. DHAKA" },
  nodi: { c: "#0E5A7A", a: "#22A7C9", mark: "wave", f: "inherit", w: 700, ls: "-.04em", sub: "RIVERINE FARMS", lower: true },
  "nodi farms": { c: "#0E5A7A", a: "#22A7C9", mark: "wave", f: "inherit", w: 700, ls: "-.04em", sub: "RIVERINE FARMS", lower: true },
  "ceylon hills": { c: "#14532D", a: "#65A30D", mark: "hill", f: "Georgia,serif", w: 700, ls: ".06em", sub: "HIGH GROWN", upper: true },
  bagan: { c: "#9A3412", a: "#F97316", mark: "tree", f: "inherit", w: 800, ls: "-.02em", sub: "ORCHARD & GROVE" },
  shorot: { c: "#7C2D12", a: "#EA580C", mark: "sun", f: "inherit", w: 800, ls: ".12em", sub: "SMALL BATCH", upper: true },
  pahar: { c: "#134E4A", a: "#14B8A6", mark: "hill", f: "inherit", w: 800, ls: ".04em", sub: "HILL PRODUCE", upper: true },
  mati: { c: "#5B3A1E", a: "#A16207", mark: "leaf", f: "Georgia,serif", w: 700, ls: "0", sub: "SOIL FIRST" },
};
export function BrandMark({ name = "Harvest", size = 26 }: { name?: string; size?: number }) {
  const s = BRAND_STYLE[name.toLowerCase()] || Object.values(BRAND_STYLE)[hash(name) % 6];
  const marks: any = {
    leaf: <path d="M6 26C6 14 14 6 27 6c0 13-7 20-18 20M6 26c3-8 8-13 15-16" stroke={s.a} strokeWidth="2.6" fill="none" strokeLinecap="round" />,
    sun: <><circle cx="16" cy="17" r="7" fill={s.a} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M16 3v4" stroke={s.a} strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${a} 16 17)`} />)}</>,
    wave: <path d="M2 12q7-7 14 0t14 0M2 21q7-7 14 0t14 0" stroke={s.a} strokeWidth="2.8" fill="none" strokeLinecap="round" />,
    hill: <path d="M2 27 13 9l6 9 4-5 8 14z" fill={s.a} />,
    tree: <><circle cx="16" cy="12" r="9" fill={s.a} /><path d="M16 20v9M16 24l-5-4M16 22l5-4" stroke={s.c} strokeWidth="2.6" strokeLinecap="round" /></>,
  };
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size * 1.15} height={size * 1.15} viewBox="0 0 32 32" className="shrink-0">{marks[s.mark]}</svg>
      <span className="text-left leading-none">
        <span style={{ color: s.c, fontFamily: s.f, fontWeight: s.w, letterSpacing: s.ls, fontSize: size }}
          className={`block ${s.upper ? "uppercase" : s.lower ? "lowercase" : ""}`}>{name}</span>
        <span className="block text-[8.5px] font-semibold tracking-[.28em] mt-1" style={{ color: s.a }}>{s.sub}</span>
      </span>
    </span>
  );
}

/* Certification seal — scalloped ring, inner disc, name always legible. */
export function Seal({ name, sub, color = "#0B5A34", icon = I.shield }: any) {
  return (
    <div className="relative w-[104px] h-[104px] mx-auto shrink-0">
      <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full">
        <path fill={color} d={Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2, b = ((i + .5) / 24) * Math.PI * 2;
          const r = (n: number) => n.toFixed(3); // fixed precision: server/browser trig differs in last digits -> hydration mismatch
          return `${i ? "L" : "M"}${r(60 + 58 * Math.cos(a))} ${r(60 + 58 * Math.sin(a))} L${r(60 + 52 * Math.cos(b))} ${r(60 + 52 * Math.sin(b))}`;
        }).join(" ") + "Z"} />
        <circle cx="60" cy="60" r="48" fill="#fff" />
        <circle cx="60" cy="60" r="44" fill="none" stroke={color} strokeWidth="1.4" strokeDasharray="3 3" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center" style={{ color }}>
        <Icon d={icon} size={20} />
        <p className="text-[10.5px] font-bold uppercase leading-[1.15] mt-1">{name}</p>
        {sub && <p className="text-[8px] font-semibold tracking-[.14em] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function Flagship({ data }: any) {
  const f = data || {};
  const phone = f.phone || STORE.hotline;
  return (
    <section className="wrap py-14">
      <div className="bg-forest watermark rounded-[20px] overflow-hidden grid lg:grid-cols-[1.02fr_.98fr] text-white">
        <div className="p-8 md:p-11 flex flex-col justify-center">
          <p><span className="eyebrow !bg-sun !text-pine">Visit Us · সরাসরি আসুন</span></p>
          <h2 className="text-[30px] md:text-[34px] font-bold mt-3 leading-tight">Our Flagship Store</h2>
          <p className="text-white/75 mt-3 leading-relaxed text-[15px]">Taste the season, see the lab reports on the wall, and take home the same lots we ship to all 64 districts. <span className="bn">চেখে দেখুন, তারপর নিন।</span></p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex gap-3"><span className="text-sun shrink-0"><Icon d={I.pin} size={18} /></span>{f.address || STORE.address}</li>
            <li className="flex gap-3"><span className="text-sun shrink-0"><Icon d={I.clock} size={18} /></span>{f.hours || "Open daily 10:00 AM – 9:00 PM"}</li>
            <li className="flex gap-3"><span className="text-sun shrink-0"><Icon d={I.shield} size={18} /></span>{f.note || "Cash and cards accepted in store."}</li>
          </ul>
          <div className="flex flex-wrap gap-3 mt-7">
            <a href={`tel:${phone}`} className="h-12 px-6 rounded-full bg-sun text-pine font-bold text-sm inline-flex items-center gap-2 hover:brightness-105"><Icon d={I.phone} size={16} /> {phone}</a>
            <a href={`https://wa.me/${STORE.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="h-12 px-6 rounded-full bg-white text-forest font-bold text-sm inline-flex items-center gap-2 hover:bg-mint"><Icon d={I.chat} size={16} /> WhatsApp</a>
          </div>
        </div>
        <div className="relative min-h-[280px] lg:min-h-[380px]">
          <img src={FLAGSHIP} alt="Harvest flagship store" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          <span className="absolute bottom-4 left-4 bg-white text-forest text-xs font-bold px-3.5 py-2 rounded-full shadow-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-bright" /> Open daily · 10 AM – 9 PM</span>
        </div>
      </div>
    </section>
  );
}

export const Empty = ({ title, text, href = "/collections", cta = "Continue shopping" }: any) => (
  <div className="text-center py-16 px-4">
    <div className="w-20 h-20 mx-auto rounded-full bg-mint grid place-items-center text-cta"><Icon d={I.leaf} size={34} /></div>
    <h2 className="text-2xl font-bold text-gray-900 mt-5">{title}</h2>
    {text && <p className="text-gray-500 mt-2 max-w-md mx-auto">{text}</p>}
    <Link href={href} className="btn inline-block bg-cta text-white px-7 py-3 mt-6">{cta}</Link>
  </div>
);

/* Original yellow-and-green shield badge, ~92×78 in the header. */
export const Logo = ({ className = "w-[92px] h-[78px]" }: any) => (
  <Link href="/" aria-label="Harvest Food Service — home" className="shrink-0 block">
    <svg viewBox="0 0 184 156" className={className} role="img" aria-label="Harvest Food Service">
      <path d="M92 3 178 20v58c0 38-38 62-86 75C44 140 6 116 6 78V20Z" fill="#063B28" stroke="#FFC61A" strokeWidth="5" />
      <path d="M92 12 168 27v50c0 32-33 53-76 65C49 130 16 109 16 77V27Z" fill="none" stroke="#ffffff" strokeOpacity=".22" strokeWidth="1.6" />
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
        <path key={a} d="M92 16v7" stroke="#FFC61A" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 92 40)`} />))}
      <circle cx="92" cy="40" r="14" fill="#FFC61A" />
      <path d="M34 66q29-20 58-6 29-14 58 6l-4 8H38Z" fill="#16A34A" />
      <path d="M92 34q4 12 0 26M92 44q-10-2-13-12 11 0 13 12Zm0 2q10-2 13-12-11 0-13 12Z" fill="#063B28" />
      {[30, 154].map((x) => (
        <g key={x} stroke="#FFC61A" strokeWidth="2.4" strokeLinecap="round" fill="#FFC61A">
          <path d={`M${x} 104V56`} fill="none" />
          {[60, 72, 84, 96].map((y) => <path key={y} d={`M${x} ${y} q${x < 92 ? -9 : 9} -3 ${x < 92 ? -10 : 10} -12 q8 3 ${x < 92 ? 10 : -10} 12Z`} stroke="none" />)}
        </g>))}
      <text x="92" y="100" textAnchor="middle" fontSize="25" fontWeight="800" fill="#fff" letterSpacing=".5" fontFamily="Poppins,sans-serif">HARVEST</text>
      <rect x="36" y="107" width="112" height="19" rx="9.5" fill="#FFC61A" />
      <text x="92" y="120.5" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#063B28" letterSpacing="2.2" fontFamily="Poppins,sans-serif">FOOD SERVICE</text>
      <text x="92" y="141" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#FFC61A" letterSpacing="3" fontFamily="Poppins,sans-serif">PURE · NATURAL</text>
    </svg>
  </Link>
);
