"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, apiResult, tk } from "@/lib/api";
import { FALLBACK_PRODUCTS } from "@/data/fallback";
import { useStore } from "@/context/store";
import { BrandMark, Carousel, Flagship, I, Icon, ProductCard, ProductImage, SectionHead, Stars, Stepper } from "@/components/ui";
import { GALLERY_CROPS, productSrc } from "@/lib/images";
import { STORE } from "@/lib/api";
import { NotifyForm } from "@/components/drawers";

function localDetail(slug: string) {
  const p: any = FALLBACK_PRODUCTS.find((x) => x.slug === slug);
  if (!p) return null;
  const siblings = FALLBACK_PRODUCTS.filter((x) => x.group_key === p.group_key)
    .map((x) => ({ slug: x.slug, size_label: x.size_label, price: x.price, current: x.slug === slug }));
  return { ...p,
    short_description: `Small-lot ${p.category.name.toLowerCase()} from named Bangladeshi farms. Lab tested, sealed fresh, nothing added that is not on the label.`,
    description: "We buy in seasonal lots, test each one before packing, and print the lot on the seal. Store in a cool, dry place away from direct sunlight. If anything about your pack is not right, tell us within seven days and we will replace or refund it.",
    benefits: ["Lab tested for purity, lot by lot", "No added colour or filler", "Sourced from named farms", "Sealed fresh in food-grade packaging"],
    specs: { "Net weight": p.size_label, Origin: "Bangladesh", "Shelf life": "See pack seal", Storage: "Cool, dry place", Packaging: "Food-grade, tamper sealed", SKU: p.sku },
    siblings, fbt: FALLBACK_PRODUCTS.filter((x) => x.category.slug !== p.category.slug && x.in_stock).slice(0, 4),
    related: FALLBACK_PRODUCTS.filter((x) => x.category.slug === p.category.slug && x.slug !== slug),
    reviews: { average: p.rating, count: p.reviews_count, distribution: { 5: 72, 4: 18, 3: 6, 2: 2, 1: 2 }, recommend_percent: 96,
      items: [{ id: 1, name: "Rahima K.", rating: 5, title: "Exactly as described", body: "Fresh, well sealed and the taste is the real thing. Ordering the bigger size next.", verified: true, created_at: "2026-11-28", helpful_yes: 12, helpful_no: 1 },
              { id: 2, name: "Tanvir H.", rating: 4, title: "Good, delivery took a day extra", body: "Quality is not in question. Courier was a day late outside Dhaka.", verified: true, created_at: "2026-11-14", helpful_yes: 4, helpful_no: 0 }] },
    images: [] };
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const s = useStore();
  const [p, setP] = useState<any>(undefined);
  const [img, setImg] = useState(0); const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [sort, setSort] = useState("recent"); const [voted, setVoted] = useState<any>({});
  const [scrolled, setScrolled] = useState(false); const [barOff, setBarOff] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 760); f();
    window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    setP(undefined); setImg(0); setQty(1); setPicked([]);
    let live = true;
    apiResult(`/products/${slug}`).then((r) => { if (!live) return; const v = r.ok ? r.data : r.status === 404 ? null : localDetail(slug); setP(v); if (v) document.title = `${v.title} – Harvest Food Service`; });
    return () => { live = false; };
  }, [slug]);

  if (p === undefined) return <div className="wrap py-10 grid md:grid-cols-2 gap-10"><div className="card aspect-square animate-pulse" /><div className="card animate-pulse" /></div>;
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-24 text-center">
    <h1 className="text-3xl font-extrabold text-forest">This product is not on the shelf</h1>
    <p className="text-gray-500 mt-2">It may have sold through its lot. The rest of the pantry is open.</p>
    <Link href="/collections" className="btn inline-block bg-cta text-white px-7 py-3 mt-6">Continue shopping</Link></div>;

  const out = p.in_stock === false || p.stock === 0;
  const save = p.save_amount ?? (p.compare_at_price ? p.compare_at_price - p.price : 0);
  const src = productSrc(p);   // one product photo, four crops
  const wa = `https://wa.me/${String(s.settings.store?.whatsapp || STORE.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(`I want to order: ${p.title} (${tk(p.price)})`)}`;
  const addAll = (buy = false) => {
    (p.fbt || []).filter((x: any) => picked.includes(x.slug)).forEach((x: any) => s.add(x, 1, false));
    buy ? s.buyNow(p, qty) : s.add(p, qty);
  };
  const reviews = p.reviews || { items: [] };
  const items = [...(reviews.items || [])].sort((a, b) =>
    sort === "high" ? b.rating - a.rating : sort === "low" ? a.rating - b.rating
    : sort === "helpful" ? (b.helpful_yes || 0) - (a.helpful_yes || 0)
    : String(b.created_at || "").localeCompare(String(a.created_at || "")));
  const dist = reviews.distribution || {};
  const distMax = Math.max(...Object.values(dist).map(Number), 1);

  return (
    <div className="wrap py-4 lg:py-5">
      <nav className="text-xs text-gray-400 mb-3.5 flex flex-wrap gap-1.5">
        <Link href="/" className="hover:text-cta">Home</Link> /
        <Link href={`/collections/${p.category?.slug}`} className="hover:text-cta">{p.category?.name}</Link> /
        <span className="text-forest font-bold">{p.title}</span>
      </nav>

      <div className="grid lg:grid-cols-[minmax(0,680px)_minmax(0,1fr)] gap-8 xl:gap-12 items-start">
        {/* Gallery — white card, same product in four crops */}
        <div className="lg:sticky lg:top-5">
          <div className="relative rounded-2xl overflow-hidden bg-white border border-line shadow-sm aspect-square">
            <img key={img} src={src} alt={p.title} className="w-full h-full object-cover anim-pop" style={GALLERY_CROPS[img]} />
            {save > 0 && <span className="save-pill absolute top-4 left-4 text-white text-sm font-bold px-3.5 h-8 inline-flex items-center rounded-full shadow">SAVE {tk(save)}</span>}
            {p.is_new && <span className="absolute bottom-4 left-4 bg-bright text-white text-xs font-bold px-3 py-1.5 rounded-full">NEW ARRIVAL</span>}
            <button aria-label="Wishlist" onClick={() => s.toggleWish(p)}
              className={`absolute top-4 right-4 w-11 h-11 rounded-full bg-cream shadow-lg grid place-items-center ${s.isWished(p.slug) ? "text-danger" : "text-gray-600"}`}>
              <Icon d={I.heart} fill={s.isWished(p.slug)} /></button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {GALLERY_CROPS.map((_, i) => <button key={i} aria-label={`Photo ${i + 1}`} onClick={() => setImg(i)}
                className={`h-2 rounded-full shadow transition-all ${img === i ? "w-7 bg-gray-900" : "w-2 bg-white/90"}`} />)}
            </div>
          </div>
          <div className="flex gap-3 mt-3 items-center">
            {GALLERY_CROPS.map((crop, i) => (
              <button key={i} onClick={() => setImg(i)} aria-label={`View ${i + 1}`}
                className={`w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] rounded-xl overflow-hidden bg-white transition ${img === i ? "ring-[3px] ring-cta" : "ring-1 ring-line hover:ring-sun"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" style={crop} />
              </button>
            ))}
            <div className="ml-auto hidden sm:flex items-center gap-2 text-xs font-semibold text-gray-400">SHARE
              {[["WhatsApp", `https://wa.me/?text=${encodeURIComponent(p.title + " " + (typeof location !== "undefined" ? location.href : ""))}`],
                ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof location !== "undefined" ? location.href : "")}`]].map(([l, href]) => (
                <a key={l} href={href} target="_blank" rel="noreferrer" className="bg-white border border-line rounded-full px-3.5 py-2 text-gray-700 hover:text-cta">{l}</a>))}
              <button onClick={async () => { await navigator.clipboard.writeText(location.href).catch(() => {}); s.say("Link copied"); }} className="bg-white border border-line rounded-full px-3.5 py-2 text-gray-700">Copy</button>
            </div>
          </div>
        </div>

        {/* Buy box */}
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <p className="text-[13px] font-semibold text-save">{p.category?.name}</p>
            {p.is_combo && <span className="bg-sun text-pine text-[11px] font-bold px-3 py-1 rounded-full">COMBO PACK</span>}
            <span className="ml-auto bg-white border border-line rounded-xl px-3.5 py-2 shrink-0">
              <BrandMark name={p.brand || p.vendor || "Harvest"} size={15} /></span>
          </div>
          <h1 className="text-[30px] md:text-[37px] font-bold text-gray-900 leading-[1.14] mt-2.5">{p.title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5">
            {!!(reviews.count ?? p.reviews_count) && (
              <a href="#reviews" className="flex items-center gap-2 text-sm text-gray-500">
                <Stars n={reviews.average || p.rating || 5} size={16} />
                <b className="text-gray-900">{(reviews.average || p.rating || 0).toFixed(1)}</b> ({reviews.count ?? p.reviews_count} reviews)</a>
            )}
            {out
              ? <p className="text-danger font-bold text-sm">Out Of Stock</p>
              : <p className="text-bright font-semibold text-sm flex gap-1.5 items-center"><Icon d={I.check} size={15} /> In stock, ready to ship</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-3.5">
            <p className="text-[30px] leading-none font-extrabold text-gray-900">{tk(p.price)}</p>
            {p.compare_at_price > p.price && <p className="text-[20px] text-gray-400 line-through">{tk(p.compare_at_price)}</p>}
            {save > 0 && <span className="save-pill text-white text-xs font-bold px-3 h-7 inline-flex items-center rounded-full">SAVE {tk(save)}</span>}
            <span className="bn text-xs font-semibold text-cta bg-mint px-3 py-1.5 rounded-full">প্রিপেইডে আরও ৫% ছাড়</span>
          </div>
          {p.short_description && <p className="text-gray-600 leading-relaxed mt-2.5 text-[15px]">
            <span className="line-clamp-2">{p.short_description}</span>
            <a href="#details" className="text-save font-semibold text-sm">Read more</a></p>}

          {p.siblings?.length > 1 && (
            <div className="mt-4">
              <p className="text-sm font-bold text-gray-900 mb-2">Select Size: <span className="text-cta">{p.size_label}</span></p>
              <div className="flex flex-wrap gap-2.5">
                {p.siblings.map((x: any) => {
                  const cur = x.current || x.slug === slug;
                  return (
                    <Link key={x.slug} href={`/products/${x.slug}`}
                      className={`flex-1 min-w-[132px] h-[56px] rounded-xl px-4 flex flex-col items-center justify-center border-[1.5px] transition ${cur ? "bg-forest text-white border-forest shadow" : "bg-white border-line text-gray-900 hover:border-cta"}`}>
                      <span className="font-bold leading-tight">{x.size_label}</span>
                      <span className={`text-xs font-semibold ${cur ? "text-sun" : "text-gray-400"}`}>{tk(x.price)}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {!!p.fbt?.length && (
            <div className="bg-mint border border-[#D5E9D9] rounded-2xl p-3.5 mt-4">
              <h3 className="text-[11.5px] font-bold uppercase tracking-[.14em] text-forest">Frequently Bought Together</h3>
              <div className="grid grid-cols-3 gap-2.5 mt-2.5">
                {p.fbt.slice(0, 3).map((x: any) => {
                  const on = picked.includes(x.slug);
                  return (
                    <label key={x.slug} className={`relative bg-white rounded-xl p-2 cursor-pointer border-[1.5px] transition ${on ? "border-cta shadow-sm" : "border-transparent hover:border-line"}`}>
                      <input type="checkbox" checked={on} className="absolute top-2 right-2 z-10 w-[18px] h-[18px] accent-[#0B5A34]"
                        onChange={(e) => setPicked(e.target.checked ? [...picked, x.slug] : picked.filter((v) => v !== x.slug))} />
                      <span className="block h-[62px] rounded-lg overflow-hidden bg-white"><ProductImage p={x} className="w-full h-full object-contain" style={{ transform: "none", objectPosition: "50% 50%" }} /></span>
                      <span className="block text-[11.5px] font-semibold text-gray-900 leading-tight line-clamp-2 min-h-[30px] mt-2">{x.title}</span>
                      <b className="text-[13px] text-gray-900">{tk(x.price)}</b>
                    </label>
                  );
                })}
              </div>
              {picked.length > 0 && <p className="text-xs text-cta font-semibold mt-2.5">+ {picked.length} extra item{picked.length > 1 ? "s" : ""} will be added with this product.</p>}
            </div>
          )}

          {/* qty + orange Add + green Buy, side by side above the fold */}
          <div className="flex flex-wrap items-stretch gap-2.5 mt-4">
            <Stepper qty={qty} disabled={out} set={(q: number) => setQty(Math.max(1, Math.min(q, p.stock ?? q)))} />
            <button disabled={out} onClick={() => addAll()}
              className="btn flex-1 min-w-[150px] h-[54px] orange-grad text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_20px_#f9731633] hover:brightness-105">
              {!out && <Icon d={I.cart} size={18} />}{out ? "Out of Stock" : "Add to Cart"}</button>
            <button disabled={out} onClick={() => addAll(true)}
              className="btn flex-1 min-w-[150px] h-[54px] bg-forest hover:bg-cta text-white font-bold text-[15px] flex items-center justify-center gap-1.5 shadow-lg">
              {!out && <Icon d={I.bolt} size={16} fill />}{out ? "Sold Out" : "Buy Now"}</button>
          </div>
          {out && (
            <div className="bg-white border border-line rounded-2xl p-5 mt-3">
              <p className="font-bold text-gray-900 text-sm">Back in stock soon?</p>
              <p className="text-xs text-gray-400 mt-0.5 mb-1">Leave a number or email and we will tell you first.</p>
              <NotifyForm slug={slug} done={() => s.say("We will notify you when it is back")} />
            </div>
          )}
          <div className="flex items-center gap-4 mt-5">
            <span className="flex-1 h-px bg-line" />
            <span className="text-[11px] font-semibold uppercase tracking-[.16em] text-gray-400">or order instantly</span>
            <span className="flex-1 h-px bg-line" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <a href={wa} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-white h-12 font-semibold text-sm flex items-center justify-center gap-2"><Icon d={I.chat} size={17} /> WhatsApp Order</a>
            <a href={`tel:${s.settings.store?.phone || s.settings.store?.hotline || STORE.hotline}`} className="btn border-[1.5px] border-forest text-forest h-12 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-mint"><Icon d={I.phone} size={17} /> Call to Order</a>
          </div>

          <div className="bg-white border border-line rounded-2xl p-5 mt-5 space-y-3 text-sm">
            <p className="flex justify-between pb-3 border-b border-line"><span className="text-gray-400">SKU</span><b className="text-gray-900">{p.sku || "—"}</b></p>
            {[[I.truck, `Inside Dhaka ${tk(s.settings.delivery?.inside_dhaka ?? 70)} · Outside ${tk(s.settings.delivery?.outside_dhaka ?? 130)} — free over ${tk(s.settings.delivery?.free_shipping_threshold ?? 2500)}`],
              [I.check, `Cash on delivery, or bKash prepay and save ${s.settings.prepaid_discount_percent ?? 5}%`],
              [I.shield, "Lab tested lot · 7-day easy replacement"],
              [I.pin, "Delivered to all 64 districts, usually 1–3 days"]].map(([d, txt]: any, i) => (
              <p key={i} className="flex gap-3 text-gray-600"><span className="text-cta shrink-0"><Icon d={d} size={18} /></span>{txt}</p>
            ))}
          </div>
          {!!p.tags?.length && <div className="flex flex-wrap gap-2 mt-4">
            {p.tags.map((t: string) => <Link key={t} href={`/collections/${p.category?.slug}?tag=${encodeURIComponent(t)}`} className="text-xs font-semibold bg-white border border-line rounded-full px-3 py-1.5 text-gray-600 hover:border-cta">{t}</Link>)}
          </div>}
        </div>
      </div>

      {/* Specs / benefits / description */}
      <div id="details" className="grid lg:grid-cols-2 gap-6 mt-14 scroll-mt-6 items-start">
        <div className="bg-white border border-line rounded-2xl p-6 sm:p-7">
          <h2 className="flex items-center gap-3 text-[22px] font-bold text-gray-900">
            <span className="w-[5px] h-7 rounded bg-save" /> Product Details</h2>
          <table className="w-full text-sm mt-5 overflow-hidden rounded-xl"><tbody>
            {Object.entries(p.specs || {}).map(([k, v]: any, i) => (
              <tr key={k} className={i % 2 ? "bg-white" : "bg-[#FBF8F0]"}>
                <td className="py-3 px-4 text-gray-500 font-medium w-[32%] border border-line">{k}</td>
                <td className="py-3 px-4 font-semibold text-gray-900 border border-line">{String(v)}</td></tr>
            ))}
          </tbody></table>
          {!!p.benefits?.length && (
            <div className="bg-cream border border-[#F0E2C4] rounded-2xl p-5 mt-6">
              <h3 className="font-bold text-gray-900 bn">কেন এটাই নেবেন · Why this one</h3>
              <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-2.5 mt-3.5">{p.benefits.map((b: string) => (
                <li key={b} className="flex gap-2.5 text-sm text-gray-700 leading-snug">
                  <span className="w-5 h-5 rounded-full bg-bright text-white grid place-items-center shrink-0 mt-px"><Icon d={I.check} size={11} /></span>{b}</li>))}</ul>
            </div>
          )}
        </div>
        <div className="bg-white border border-line rounded-2xl p-6 sm:p-7">
          <h2 className="flex items-center gap-3 text-[22px] font-bold text-gray-900">
            <span className="w-[5px] h-7 rounded bg-save" /> Description</h2>
          <div className="prose-h text-[15px] mt-5">
            {String(p.description || p.short_description || "").split(/\n+/).filter(Boolean).map((para: string, i: number) => <p key={i}>{para.replace(/<[^>]+>/g, "")}</p>)}
          </div>
          <div className="flex flex-wrap gap-3 mt-2">
            <Link href="/pages/lab-test-report" className="btn inline-flex items-center gap-2 bg-forest text-white px-5 h-11 text-sm font-semibold">
              <Icon d={I.shield} size={16} /> View Lab Reports</Link>
            <Link href={`/collections/${p.category?.slug}`} className="btn inline-flex items-center border-[1.5px] border-cta text-cta px-5 h-11 text-sm font-semibold">
              More {p.category?.name}</Link>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="bg-white border border-line rounded-2xl p-6 sm:p-8 mt-6 scroll-mt-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <h2 className="flex items-center gap-3 text-[22px] font-bold text-gray-900"><span className="w-[5px] h-7 rounded bg-save" /> Customer Reviews</h2>
          <button onClick={() => setReviewOpen(true)} className="btn bg-forest text-white px-6 py-3 text-sm">Write a review</button>
        </div>
        <div className="grid md:grid-cols-[240px_1fr] gap-10 mt-7">
          <div>
            <p className="text-6xl font-extrabold text-forest">{(reviews.average || 0).toFixed(1)}</p>
            <Stars n={reviews.average || 0} size={18} />
            <p className="text-sm text-gray-400 mt-2">{reviews.count ?? 0} reviews</p>
            {reviews.recommend_percent != null && <p className="text-sm font-bold text-cta mt-1">{reviews.recommend_percent}% would recommend</p>}
            <div className="space-y-1.5 mt-5">
              {[5, 4, 3, 2, 1].map((n) => (
                <div key={n} className="flex items-center gap-2.5 text-xs font-bold text-gray-500">
                  <span className="w-3">{n}</span><span className="text-sun">★</span>
                  <span className="flex-1 h-2.5 bg-cream rounded-full overflow-hidden">
                    <span className="block h-full bg-sun rounded-full" style={{ width: `${(Number(dist[n] ?? dist[String(n)]) || 0) / distMax * 100}%` }} /></span>
                  <span className="w-8 text-right">{dist[n] ?? dist[String(n)] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-500 flex items-center gap-2 mb-4">Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto !py-2">
                <option value="recent">Most recent</option><option value="helpful">Most helpful</option>
                <option value="high">Highest rating</option><option value="low">Lowest rating</option>
              </select></label>
            {!items.length && <p className="text-gray-400 text-sm py-8">No reviews yet — be the first kitchen to report back.</p>}
            <div className="divide-y divide-cream">
              {items.map((r: any, i: number) => (
                <article key={r.id ?? i} className="py-5">
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-full bg-forest text-sun grid place-items-center font-extrabold">{(r.name || "H")[0]}</span>
                    <div className="flex-1"><p className="font-extrabold text-forest text-sm">{r.name}
                      {r.verified !== false && <span className="text-cta text-[11px] font-bold ml-2">✓ Verified purchase</span>}</p>
                      <p className="text-[11px] text-gray-400">{r.created_at ? new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}</p></div>
                    <Stars n={r.rating} />
                  </div>
                  {r.title && <h3 className="font-extrabold text-forest mt-3">{r.title}</h3>}
                  <p className="text-gray-600 text-[15px] leading-relaxed mt-1">{r.body}</p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-gray-400 font-bold">
                    <span>Was this helpful?</span>
                    {([["yes", r.helpful_yes], ["no", r.helpful_no]] as any[]).map(([v, n]) => (
                      <button key={v} disabled={!!voted[r.id]} onClick={async () => {
                        setVoted({ ...voted, [r.id]: v });
                        await api(`/reviews/${r.id}/helpful`, { method: "POST", body: JSON.stringify({ vote: v }) });
                      }} className={`rounded-full px-3.5 py-1.5 border ${voted[r.id] === v ? "bg-forest text-white border-forest" : "border-[#e2d5b8] text-gray-600"}`}>
                        {v === "yes" ? "Yes" : "No"} ({(n || 0) + (voted[r.id] === v ? 1 : 0)})</button>
                    ))}
                    <button onClick={() => s.say("Thanks — our team will take a look")} className="ml-auto underline">Report</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {!!p.related?.length && (
        <section className="pt-14">
          <SectionHead eyebrow="More from this shelf" title="You may also like" href={`/collections/${p.category?.slug}`} />
          <Carousel>{p.related.slice(0, 10).map((x: any) => <ProductCard key={x.slug} p={x} />)}</Carousel>
        </section>
      )}
      <div className="-mx-4 md:-mx-6"><Flagship data={s.settings.flagship} /></div>

      {/* Sticky PDP bar (desktop, after scroll) */}
      {scrolled && !barOff && (
        <div className="hidden lg:block fixed top-0 inset-x-0 z-50 bg-white/97 backdrop-blur border-b border-line shadow-[0_8px_30px_#063b2814] anim-up">
          <div className="wrap h-[68px] flex items-center gap-4">
            <img src={src} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900 text-sm line-clamp-1">{p.title}</p>
              <p className="text-sm"><b className="text-gray-900">{tk(p.price)}</b>
                {p.compare_at_price > p.price && <span className="text-gray-400 line-through ml-2">{tk(p.compare_at_price)}</span>}
                {save > 0 && <span className="text-save font-bold ml-2 text-xs">SAVE {tk(save)}</span>}</p>
            </div>
            <Stepper small qty={qty} disabled={out} set={(q: number) => setQty(Math.max(1, Math.min(q, p.stock ?? q)))} />
            <button disabled={out} onClick={() => addAll(true)} className="btn bg-forest text-white h-11 px-7 text-sm font-bold flex items-center gap-1.5">
              <Icon d={I.bolt} size={15} fill /> Buy Now</button>
            <button disabled={out} onClick={() => addAll()} className="btn orange-grad text-white h-11 px-7 text-sm font-bold flex items-center gap-2">
              <Icon d={I.cart} size={16} /> Add to Cart</button>
            <button aria-label="Dismiss" onClick={() => setBarOff(true)} className="w-9 h-9 rounded-full bg-cream grid place-items-center text-gray-500 shrink-0"><Icon d={I.x} size={15} /></button>
          </div>
        </div>
      )}

      {/* Mobile sticky buy bar */}
      <div className="lg:hidden fixed bottom-[58px] inset-x-0 z-40 bg-white border-t border-[#eee2c8] px-4 py-2.5 flex items-center gap-3">
        <div className="leading-none"><p className="font-extrabold text-forest">{tk(p.price)}</p>
          {save > 0 && <p className="text-[10px] font-extrabold text-save mt-0.5">SAVE {tk(save)}</p>}</div>
        <button disabled={out} onClick={() => addAll()} className="btn flex-1 orange-grad text-white font-bold py-3 text-sm">{out ? "Sold out" : "Add to Cart"}</button>
        <button disabled={out} onClick={() => addAll(true)} className="btn flex-1 bg-forest text-white py-3 text-sm">Buy Now</button>
      </div>

      {reviewOpen && <ReviewModal slug={slug} title={p.title} close={() => setReviewOpen(false)} />}
    </div>
  );
}

function ReviewModal({ slug, title, close }: any) {
  const { say } = useStore();
  const [step, setStep] = useState(1); const [rating, setRating] = useState(0);
  const [f, setF] = useState({ name: "", title: "", body: "", phone: "" }); const [err, setErr] = useState("");
  const submit = async () => {
    const r = await apiResult(`/products/${slug}/reviews`, { method: "POST", body: JSON.stringify({ ...f, rating, phone: f.phone || undefined }) });
    if (!r.ok) return setErr(typeof r.error === "string" ? r.error : "Could not send the review.");
    close(); say("Thank you — your review will appear once it is approved");
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/55" onClick={close} />
      <div className="relative bg-white rounded-[26px] w-full max-w-md p-7 anim-pop">
        <div className="flex justify-between items-start">
          <div><p className="eyebrow">Step {step} of 2</p><h2 className="text-xl font-extrabold text-forest mt-1">Review {title}</h2></div>
          <button onClick={close} className="w-9 h-9 bg-cream rounded-full grid place-items-center shrink-0"><Icon d={I.x} size={16} /></button>
        </div>
        <div className="h-1.5 bg-cream rounded-full mt-4"><div className="h-full bg-cta rounded-full transition-all" style={{ width: step === 1 ? "50%" : "100%" }} /></div>
        {step === 1 ? (<>
          <div className="flex justify-center gap-1.5 py-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={`${n} stars`} onClick={() => setRating(n)} className="hover:scale-110 transition">
                <svg width="42" height="42" viewBox="0 0 24 24" fill={n <= rating ? "#FFC61A" : "#E5DCC8"}><path d="M12 2l3 6.6 7 .8-5.2 4.8L18.2 21 12 17.5 5.8 21l1.4-6.8L2 9.4l7-.8z" /></svg>
              </button>))}
          </div>
          <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Headline (optional)" className="input" />
          <textarea value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} rows={4} placeholder="How was it in your kitchen? *" className="input mt-3" />
          <button disabled={!rating || !f.body.trim()} onClick={() => setStep(2)} className="btn w-full bg-cta text-white py-3.5 mt-5">Next</button>
        </>) : (<>
          <div className="space-y-3 mt-5">
            <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your name *" className="input !py-3" />
            <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="Mobile (optional — marks verified orders)" className="input !py-3" inputMode="tel" />
          </div>
          {err && <p className="text-danger text-sm font-semibold mt-3">{err}</p>}
          <div className="flex gap-3 mt-5">
            <button onClick={() => setStep(1)} className="btn border-2 border-forest text-forest px-6 py-3">Back</button>
            <button disabled={!f.name.trim()} onClick={submit} className="btn flex-1 bg-cta text-white py-3.5">Submit review</button>
          </div>
        </>)}
      </div>
    </div>
  );
}
