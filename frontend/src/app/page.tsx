"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, tk } from "@/lib/api";
import { CATEGORIES, fallbackHome } from "@/data/fallback";
import { HERO, bannerSrc, categorySrc, storySrc } from "@/lib/images";
import { BrandMark, Carousel, Countdown, Flagship, I, Icon, ProductCard, ProductImage, Seal, SectionHead, Stars } from "@/components/ui";
import { useStore } from "@/context/store";

const TABS9 = ["ghee-oil", "functional-food", "honey", "pickle", "nuts-seeds", "spices", "whole-grain", "butter-spread", "dates-gur-molasses-jaggery"];
const nameOf = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name || slug.replace(/-/g, " ");
const BN: Record<string, string> = {
  "ghee-oil": "ঘি ও তেল", "khejurer-gur": "খেজুরের গুড়", "dates-gur-molasses-jaggery": "খেজুর ও গুড়", spices: "মসলা",
  "butter-spread": "মাখন", "functional-food": "স্বাস্থ্যকর খাবার", pickle: "আচার", "nuts-seeds": "বাদাম ও বীজ",
  honey: "খাঁটি মধু", "whole-grain": "চাল ও আটা", "dry-fish": "শুঁটকি", beverage: "চা",
};

/* Campaign banners — photography with baked-in style campaign artwork */
const SLIDES = [
  { img: HERO[0], href: "/collections/honey", pill: "ল্যাব টেস্টেড · Lab Tested", bn: "সুন্দরবনের খাঁটি মধু",
    a: "Raw Honey,", b: "Nothing Hidden", sub: "Single-flower lots, never heated, sealed at source — চিনি ছাড়া, ভেজাল ছাড়া।",
    price: "৳540", from: "থেকে শুরু", save: "SAVE up to ৳210", cta: "Shop Natural Honey" },
  { img: HERO[1], href: "/collections/ghee-oil", pill: "দানাদার গাওয়া ঘি · Small Batch", bn: "ধীরে তৈরি খাঁটি ঘি",
    a: "Pure Ghee,", b: "Made the Slow Way", sub: "Granular, fragrant and tested lot by lot — গ্রামের দুধ থেকে আপনার রান্নাঘরে।",
    price: "৳420", from: "থেকে শুরু", save: "SAVE up to ৳170", cta: "Shop Ghee & Oil" },
  { img: HERO[2], href: "/collections/khejurer-gur", pill: "শীতের মৌসুম · Winter Season", bn: "ভোরের রস, দিনের গুড়",
    a: "Khejurer Gur,", b: "Tapped at Dawn", sub: "Patali, dana and nolen gur set the same morning — পিঠার জন্য একদম ঠিক।",
    price: "৳340", from: "থেকে শুরু", save: "SAVE up to ৳120", cta: "Shop Khejurer Gur" },
  { img: HERO[3], href: "/collections/spices", pill: "রং ছাড়া · No Added Colour", bn: "ছোট ব্যাচে ভাঙানো মসলা",
    a: "Spices Ground", b: "In Small Batches", sub: "No colour, no filler. Just the spice, at full strength — অল্পতেই বেশি স্বাদ।",
    price: "৳60", from: "থেকে শুরু", save: "42 spices · ৪২ রকম", cta: "Shop Spices" },
];

const CERTS: any[] = [
  ["Lab Tested", "EVERY LOT", "#0B5A34", I.shield], ["ISO 22000", "FOOD SAFETY", "#1D4ED8", I.check],
  ["Food Grade", "SEALED PACK", "#B45309", I.leaf], ["Safe Food", "BFSA STANDARD", "#0E7490", I.shield],
  ["HACCP", "CERTIFIED", "#7C2D12", I.check], ["Halal", "100% HALAL", "#166534", I.leaf],
  ["No Colour", "NO FILLER", "#C2410C", I.leaf], ["Traceable", "LOT NUMBERED", "#334155", I.pin],
  ["Farm Sourced", "NAMED GROWERS", "#3F6212", I.leaf], ["Hygiene A", "PACKING GRADE", "#0F766E", I.shield],
  ["Quality Mark", "CHECKED", "#92400E", I.check], ["Fair Pricing", "DIRECT SOURCE", "#063B28", I.gift],
];

const REVIEWS = [
  ["রাহিমা খাতুন", "Dhaka", "ঘিয়ের গন্ধটাই বলে দেয় খাঁটি। দানাদার, আর ভাতের সাথে এক চামচেই পুরো ঘর ম ম করে।", "Granular Gawa Ghee 500g"],
  ["তানভীর হাসান", "Chattogram", "সরিষার তেলে আসল ঝাঁজ আছে। ঢাকার বাইরে ডেলিভারি পেলাম দুই দিনে, প্যাকিংও খুব ভালো।", "Cold Pressed Mustard Oil 1L"],
  ["শিরিন আক্তার", "Sylhet", "বাবার জন্য মধু নিয়েছিলাম। সিল করা, তারিখ দেওয়া, ল্যাব রিপোর্টও ওয়েবসাইটে দেখলাম।", "Sundarbans Honey 500g"],
  ["মাহমুদুল ইসলাম", "Gazipur", "মসলার জোর আগের চেয়ে অনেক বেশি — এখন অর্ধেক পরিমাণেই রান্না হয়ে যায়।", "Red Chilli Powder 200g"],
  ["ফারহানা নাসরিন", "Khulna", "শীতে গুড় পেলাম একদম তাজা, ইটের মতো শক্ত না। পিঠা বানিয়ে সবাই খুশি।", "Khejurer Patali Gur 1kg"],
  ["আরিফ চৌধুরী", "Rajshahi", "ক্যাশ অন ডেলিভারি, ট্র্যাকিং সহজ, আর ফ্রি গিফটটাও সত্যিই এসেছে।", "Honey Combo 3 Jars"],
  ["নুসরাত জাহান", "Dhaka", "আচারটা ঘরের মতো, দোকানের মিষ্টি আচারের মতো না। মা খেয়ে আবার অর্ডার করতে বললেন।", "Mango Pickle 400g"],
  ["সাজিদ রহমান", "Cumilla", "কুরিয়ারে প্যাকেট একদম অক্ষত এসেছে। লাল চাল রান্না হয় সুন্দর, ভাত ঝরঝরে।", "Red Rice 2kg"],
];

export default function Home() {
  const [h, setH] = useState<any>(() => fallbackHome());
  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState(0);
  const [tab, setTab] = useState(TABS9[0]);
  const { buyNow } = useStore();
  useEffect(() => { api("/home").then((d) => { if (d?.categories?.length) setH({ ...fallbackHome(), ...d }); }); }, []);
  useEffect(() => { const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000); return () => clearInterval(id); }, []);

  const cur = SLIDES[slide];
  const cats = h.categories || [];
  const activeCat = cats[Math.min(cat, Math.max(0, cats.length - 1))] || {};
  const spotlight = h.brand_spotlight || {};
  const tabProducts = h.tabbed?.[tab] || cats.find((c: any) => c.slug === tab)?.products || [];

  return (
    <>
      {/* Hero — photographic campaign banner, dots only */}
      <section className="wrap pt-4">
        <div className="relative rounded-2xl overflow-hidden bg-cream h-[430px] sm:h-[400px] lg:h-auto lg:aspect-[3.2/1] shadow-sm">
          {SLIDES.map((sl, i) => (
            <img key={sl.img} src={sl.img} alt="" aria-hidden={i !== slide}
              className={`absolute inset-0 w-full h-full object-cover object-[72%_50%] lg:object-center transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0"}`} />
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#FFF6E3_0%,rgba(255,246,227,.96)_34%,rgba(255,246,227,.72)_52%,rgba(255,246,227,0)_74%)] lg:bg-[linear-gradient(90deg,rgba(255,246,227,.94)_0%,rgba(255,246,227,.82)_28%,rgba(255,246,227,.28)_47%,rgba(255,246,227,0)_62%)]" />
          <div key={slide} className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-10 lg:px-14 max-w-[640px] anim-up">
            <p><span className="eyebrow eyebrow-red bn">{cur.pill}</span></p>
            <p className="bn text-cta font-bold text-lg lg:text-[22px] mt-3 leading-none">{cur.bn}</p>
            <h1 className="text-[34px] sm:text-[42px] lg:text-[54px] font-extrabold leading-[1.06] text-gray-900 mt-2">
              {cur.a}<br /><span className="text-cta">{cur.b}</span>
            </h1>
            <p className="text-gray-600 mt-3 max-w-[430px] leading-relaxed text-sm lg:text-[15px] bn">{cur.sub}</p>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link href={cur.href} className="btn bg-forest hover:bg-cta text-white px-7 h-12 inline-flex items-center gap-2 text-sm font-semibold shadow-lg">
                {cur.cta} <span aria-hidden>→</span></Link>
              <span className="save-pill text-white text-xs font-bold px-3.5 h-9 inline-flex items-center rounded-full shadow bn">{cur.save}</span>
            </div>
            <div className="hidden lg:flex gap-5 mt-6 text-[12px] font-semibold text-gray-600">
              {([[I.truck, "64 districts"], [I.shield, "Purity tested"], [I.check, "Cash on delivery"]] as any[]).map(([d, l]) => (
                <span key={l} className="flex gap-1.5 items-center"><span className="text-cta"><Icon d={d} size={16} /></span>{l}</span>))}
            </div>
          </div>
          {/* price burst, baked-banner style */}
          <div key={`p${slide}`} className="absolute z-10 right-5 top-5 lg:right-10 lg:top-8 w-[86px] h-[86px] lg:w-[104px] lg:h-[104px] rotate-[8deg] anim-pop">
            <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full drop-shadow-lg">
              <path fill="#DC2626" d={Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2, b = ((i + .5) / 16) * Math.PI * 2;
                return `${i ? "L" : "M"}${60 + 59 * Math.cos(a)} ${60 + 59 * Math.sin(a)} L${60 + 50 * Math.cos(b)} ${60 + 50 * Math.sin(b)}`;
              }).join(" ") + "Z"} />
              <circle cx="60" cy="60" r="44" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="4 3" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white leading-none">
              <span className="text-[20px] lg:text-[24px] font-extrabold">{cur.price}</span>
              <span className="bn text-[10px] font-semibold mt-1">{cur.from}</span>
            </div>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {SLIDES.map((_, i) => (
              <button key={i} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)}
                className={`h-2.5 rounded-full transition-all shadow ${i === slide ? "w-9 bg-gray-900" : "w-2.5 bg-white/85 hover:bg-white"}`} />
            ))}
          </div>
        </div>

        {/* trust strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line rounded-2xl overflow-hidden mt-4">
          {([[I.truck, "Free Shipping", "৳2,500+ অর্ডারে ফ্রি"], [I.shield, "Lab Tested Lots", "প্রতিটি লট পরীক্ষিত"],
             [I.check, "Cash on Delivery", "পণ্য পেয়ে টাকা দিন"], [I.gift, "Free Gifts", "৳3,000+ থেকে উপহার"]] as any[]).map(([d, a, b]) => (
            <div key={a} className="bg-mint/70 flex items-center gap-2.5 sm:gap-3.5 px-3 sm:px-5 py-3.5">
              <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-cta grid place-items-center shrink-0 shadow-sm"><Icon d={d} size={20} /></span>
              <span className="leading-tight min-w-0"><b className="block text-[13px] sm:text-sm text-gray-900">{a}</b>
                <span className="bn text-xs text-gray-500">{b}</span></span>
            </div>
          ))}
        </div>
      </section>

      {/* Popular categories — big photo circles + swapping panel */}
      <section className="wrap py-14">
        <SectionHead eyebrow="Shop by Category" tone="eyebrow-mint" title="Popular Categories" href="/collections"
          sub={<span className="bn">যা খুঁজছেন, সবই এখানে — ঘি থেকে শুঁটকি পর্যন্ত।</span>} />
        <div className="flex gap-4 lg:gap-5 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
          {cats.map((c: any, i: number) => (
            <button key={c.slug} onClick={() => setCat(i)} className="shrink-0 w-[118px] lg:w-[148px] text-center group">
              <span className={`block w-[108px] h-[108px] lg:w-[140px] lg:h-[140px] mx-auto rounded-full overflow-hidden transition bg-mint ${i === cat ? "ring-[5px] ring-forest shadow-lg" : "ring-4 ring-mint group-hover:ring-sun"}`}>
                <img src={categorySrc(c.slug)} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
              </span>
              <span className={`block text-[13px] lg:text-sm font-bold mt-2.5 leading-tight ${i === cat ? "text-cta" : "text-gray-900"}`}>{c.name}</span>
              <span className="text-[11px] text-gray-400 font-medium">{c.count ?? c.products?.length ?? 0} items</span>
            </button>
          ))}
        </div>
        <div key={activeCat.slug} className="mt-6 grid lg:grid-cols-[300px_1fr] gap-5 anim-pop">
          <div className="relative rounded-2xl overflow-hidden min-h-[210px] lg:min-h-full">
            <img src={bannerSrc(activeCat.slug)} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-pine/95 via-pine/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="bn text-sun font-bold text-sm">{BN[activeCat.slug]}</p>
              <h3 className="text-[26px] font-bold leading-tight mt-1">{activeCat.name}</h3>
              <p className="text-white/75 text-xs mt-1.5">{activeCat.count ?? 0} products · tested lots · ক্যাশ অন ডেলিভারি</p>
              <Link href={`/collections/${activeCat.slug}`} className="btn inline-flex items-center gap-2 bg-sun text-pine px-5 h-11 text-sm font-bold mt-4">Shop Now →</Link>
            </div>
          </div>
          <div className="min-w-0"><Carousel itemClass="w-[238px] sm:w-[268px]">
            {(activeCat.products || []).slice(0, 10).map((p: any) => <ProductCard key={p.slug} p={p} />)}
          </Carousel></div>
        </div>
      </section>

      {/* Mega deals — cream band, black countdown */}
      <section className="bg-cream py-14">
        <div className="wrap">
          <div className="flex flex-wrap items-end gap-6 justify-between mb-6">
            <div>
              <p className="eyebrow eyebrow-red">Limited-Time Mega Deals</p>
              <h2 className="text-[28px] md:text-[38px] font-bold text-gray-900 mt-2.5 leading-none">Special Offers</h2>
              <p className="text-sm text-gray-500 mt-2 bn">আসল ছাড়, টাকায় লেখা — ৳2,500 থেকে ফ্রি ডেলিভারি আর উপহার।</p>
            </div>
            <div className="flex items-end gap-6">
              <Countdown to={h.mega_deals_ends_at} />
              <Link href="/collections" className="hidden md:block text-sm font-semibold text-save pb-6 whitespace-nowrap">View All →</Link>
            </div>
          </div>
          <Carousel>{(h.mega_deals || []).slice(0, 12).map((p: any) => <ProductCard key={p.slug} p={p} />)}</Carousel>
        </div>
      </section>

      {/* Tabbed range — cream bordered container, photo pill tabs, banner + grid */}
      <section className="wrap py-14">
        <SectionHead eyebrow="The Pantry, Organised" title="Shop Our Range" href="/collections" />
        <div className="bg-[#FFFDF6] border border-[#F0E2C4] rounded-[20px] p-4 sm:p-6">
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {TABS9.map((slug) => (
              <button key={slug} onClick={() => setTab(slug)}
                className={`shrink-0 flex items-center gap-2.5 rounded-full pl-1.5 pr-5 py-1.5 text-sm font-semibold border transition ${tab === slug ? "bg-forest text-white border-forest shadow" : "bg-white text-gray-800 border-line hover:border-cta"}`}>
                <span className="w-9 h-9 rounded-full overflow-hidden shrink-0"><img src={categorySrc(slug)} alt="" loading="lazy" className="w-full h-full object-cover" /></span>
                {nameOf(slug)}
              </button>
            ))}
          </div>
          <div key={tab} className="anim-pop">
            <Link href={`/collections/${tab}`} className="relative block rounded-2xl overflow-hidden h-[150px] sm:h-[176px] mt-5 group">
              <img src={bannerSrc(tab)} alt="" className="absolute inset-0 w-full h-full object-cover object-[70%_50%] group-hover:scale-[1.03] transition duration-500" />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,59,40,.94)_0%,rgba(6,59,40,.78)_38%,rgba(6,59,40,0)_72%)]" />
              <div className="relative h-full flex flex-col justify-center px-6 sm:px-9 text-white">
                <p className="bn text-sun font-bold">{BN[tab]}</p>
                <h3 className="text-2xl sm:text-[32px] font-bold leading-tight">{nameOf(tab)}</h3>
                <p className="text-white/80 text-xs sm:text-sm mt-1">Lab tested lots · <span className="bn">সারা দেশে ডেলিভারি</span> · <b className="text-sun">Shop now →</b></p>
              </div>
            </Link>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-5">
              {tabProducts.slice(0, 4).map((p: any) => <ProductCard key={p.slug} p={p} />)}
            </div>
          </div>
        </div>
      </section>

      {/* Spices + brand spotlight */}
      <section className="bg-mint py-14"><div className="wrap grid xl:grid-cols-[1.55fr_1fr] gap-6">
        <div className="bg-white rounded-[20px] p-5 sm:p-7 min-w-0 shadow-sm">
          <SectionHead eyebrow="Ground in Small Batches" title="Spices" href="/collections/spices" />
          <Carousel itemClass="w-[226px] sm:w-[252px]">{(h.spices || []).slice(0, 12).map((p: any) => <ProductCard key={p.slug} p={p} vendor />)}</Carousel>
        </div>
        <div className="bg-cream border border-[#F0E2C4] rounded-[20px] p-5 sm:p-7 min-w-0">
          <div className="mb-6">
            <p className="eyebrow eyebrow-cream">Brand Spotlight</p>
            <div className="mt-3"><BrandMark name={spotlight.brand?.name || spotlight.brand || "Bagan"} size={30} /></div>
          </div>
          <Carousel itemClass="w-[226px] sm:w-[252px]">{(spotlight.products || []).slice(0, 6).map((p: any) => <ProductCard key={p.slug} p={p} vendor />)}</Carousel>
        </div>
      </div></section>

      {/* New arrivals + daily needs */}
      <section className="wrap py-14">
        <SectionHead eyebrow="Just Landed" tone="eyebrow-mint" title="New Arrivals" href="/collections?sort=date-desc" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">{(h.new_arrivals || []).slice(0, 4).map((p: any) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>
      <section className="bg-cream py-14"><div className="wrap">
        <SectionHead eyebrow="Everyday Essentials" title="Daily Needs" href="/collections"
          sub={<span className="bn">প্রতিদিনের রান্নায় যা লাগেই — সবচেয়ে বেশি অর্ডার করা পণ্য।</span>} />
        <Carousel>{(h.daily_needs || []).slice(0, 10).map((p: any) => <ProductCard key={p.slug} p={p} />)}</Carousel>
      </div></section>

      {/* Brands — distinct original wordmarks */}
      <section className="wrap py-14">
        <SectionHead eyebrow="Makers We Stand Behind" tone="eyebrow-mint" title="Our Popular Brands" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">
          {(h.brands || []).slice(0, 5).map((b: any) => {
            const brand = typeof b === "string" ? { name: b } : b;
            return (
              <Link key={brand.name} href={`/search?q=${encodeURIComponent(brand.name)}`}
                className="bg-white border border-line rounded-2xl h-[118px] px-2 overflow-hidden flex flex-col items-center justify-center gap-2 hover:shadow-lg hover:-translate-y-0.5 transition">
                <BrandMark name={brand.name} size={brand.name.length > 11 ? 16 : brand.name.length > 7 ? 20 : 24} />
                {!!brand.count && <p className="text-[11px] font-medium text-gray-400">{brand.count} products</p>}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Stories — mint band, portrait photography, shoppable */}
      <section className="bg-mint py-14"><div className="wrap">
        <SectionHead eyebrow="From Field to Your Table" tone="eyebrow-mint" centre title="Where It Actually Comes From"
          sub={<span className="bn">কৃষকের মাঠ থেকে আপনার টেবিলে — প্রতিটি লটের গল্প।</span>} />
        <Carousel itemClass="w-[252px] sm:w-[278px]">
          {(h.stories || []).slice(0, 5).map((st: any, i: number) => {
            const prod = st.product || cats.find((c: any) => c.slug === (st.collection || st.data?.collection))?.products?.[0]
              || cats[i % Math.max(1, cats.length)]?.products?.[0];
            return (
              <article key={i} className="rounded-2xl overflow-hidden bg-white shadow-sm h-full flex flex-col">
                <div className="relative aspect-[3/3.4] group">
                  <img src={storySrc(st.collection || st.data?.collection, i)} alt={st.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/10 to-transparent" />
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[52px] h-[52px] rounded-full bg-white/95 shadow-xl grid place-items-center group-hover:scale-110 transition">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#063B28"><path d="M7 4.5v15l13-7.5z" /></svg>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h3 className="font-bold text-[17px] leading-snug">{st.title}</h3>
                    <p className="text-white/78 text-xs mt-1 line-clamp-2 leading-relaxed">{st.text || st.body}</p>
                  </div>
                </div>
                {prod && <div className="flex items-center gap-3 p-3.5">
                  <span className="w-12 h-12 rounded-lg overflow-hidden shrink-0"><ProductImage p={prod} /></span>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${prod.slug}`} className="block text-xs font-semibold text-gray-900 line-clamp-1 hover:text-cta">{prod.title}</Link>
                    <p className="font-bold text-gray-900 text-sm">{tk(prod.price)}</p>
                  </div>
                  <button onClick={() => buyNow(prod)} className="btn bg-forest text-white px-3.5 h-10 text-xs font-semibold shrink-0">Buy Now</button>
                </div>}
              </article>
            );
          })}
        </Carousel>
      </div></section>

      {/* Certifications */}
      <section className="wrap py-14">
        <SectionHead eyebrow="Purity Assurance & Certifications" centre title="Tested, Then Trusted"
          sub="Licences and lab standards behind every lot. Reports are published, not promised." />
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {CERTS.map(([name, sub, color, icon]) => (
            <div key={name} className="bg-white border border-line rounded-2xl py-5 px-2 text-center hover:shadow-md transition">
              <Seal name={name} sub={sub} color={color} icon={icon} />
              <p className="text-[13px] font-bold text-gray-900 mt-3 leading-tight">{name}</p>
              <p className="text-[10px] font-medium text-gray-400 tracking-wide mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-7">
          <Link href="/pages/lab-test-report" className="btn inline-flex items-center gap-2 bg-forest text-white px-8 h-12 text-sm font-semibold">
            <Icon d={I.shield} size={16} /> View Lab Report</Link>
        </div>
      </section>

      {/* Reviews — Bangla, from real kitchens */}
      <section className="bg-cream py-14"><div className="wrap">
        <div className="flex flex-wrap gap-6 items-end justify-between mb-6">
          <div>
            <p className="eyebrow">Reviews from Real Kitchens</p>
            <h2 className="text-[28px] md:text-[38px] font-bold text-gray-900 mt-2.5 leading-none">Cooked With, and Written About</h2>
            <p className="bn text-sm text-gray-500 mt-2">সারা দেশের রান্নাঘর থেকে — যাচাই করা ক্রেতাদের কথা।</p>
          </div>
          <div className="flex items-center gap-4 bg-white border border-line rounded-2xl px-6 py-4 shadow-sm">
            <p className="text-4xl font-extrabold text-gray-900">{h.reviews?.average ?? 4.9}</p>
            <div><Stars n={5} size={17} />
              <p className="text-xs text-gray-500 font-semibold mt-1">{(h.reviews?.total ?? 0).toLocaleString()}+ verified reviews</p></div>
          </div>
        </div>
        <Carousel itemClass="w-[300px] sm:w-[348px]">
          {REVIEWS.map(([name, city, body, product], i) => (
            <article key={i} className="bg-white border border-line rounded-2xl p-5 h-full flex flex-col shadow-sm">
              <div className="flex items-center justify-between"><Stars n={5} size={16} />
                <span className="text-[10px] font-bold text-cta bg-mint px-2.5 py-1 rounded-full">✓ VERIFIED</span></div>
              <p className="bn text-[15px] text-gray-700 leading-relaxed mt-3.5 flex-1">“{body}”</p>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-line">
                <span className="bn w-11 h-11 rounded-full text-white grid place-items-center font-bold shrink-0"
                  style={{ background: ["#0B5A34", "#B45309", "#0E7490", "#7C2D12", "#3F6212", "#9A3412", "#134E4A", "#5B3A1E"][i] }}>{name[0]}</span>
                <div className="min-w-0">
                  <p className="bn font-bold text-gray-900 text-sm leading-tight">{name}</p>
                  <p className="text-[11px] text-gray-400 font-medium">{city} · {product}</p>
                </div>
              </div>
            </article>
          ))}
        </Carousel>
      </div></section>

      <Flagship data={h.flagship} />
    </>
  );
}
