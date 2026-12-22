"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiResult, tk, api } from "@/lib/api";
import { CATEGORIES, FALLBACK_PRODUCTS } from "@/data/fallback";
import { Empty, I, Icon, ProductCard } from "./ui";
import { bannerSrc, categorySrc } from "@/lib/images";

export const SORTS: [string, string][] = [
  ["featured", "Featured"], ["best-selling", "Best selling"], ["title-asc", "Alphabetically, A–Z"],
  ["title-desc", "Alphabetically, Z–A"], ["price-asc", "Price, low to high"], ["price-desc", "Price, high to low"],
  ["date-asc", "Date, old to new"], ["date-desc", "Date, new to old"],
];

function localList(pool: any[], q: any, per: number) {
  let items = [...pool];
  const vendors = [...new Set(pool.map((p) => p.vendor || p.brand))].map((name) => ({ name, count: pool.filter((p) => (p.vendor || p.brand) === name).length }));
  const prices = pool.map((p) => p.price);
  if (q.vendor) items = items.filter((p) => q.vendor.split(",").includes(p.vendor || p.brand));
  if (q.price_min) items = items.filter((p) => p.price >= +q.price_min);
  if (q.price_max) items = items.filter((p) => p.price <= +q.price_max);
  if (q.availability === "in_stock" || q.availability === "1") items = items.filter((p) => p.in_stock !== false && p.stock !== 0);
  if (q.availability === "out_of_stock" || q.availability === "0") items = items.filter((p) => p.in_stock === false || p.stock === 0);
  if (q.tag) items = items.filter((p) => (p.tags || []).includes(q.tag));
  const by: any = {
    "title-asc": (a: any, b: any) => a.title.localeCompare(b.title), "title-desc": (a: any, b: any) => b.title.localeCompare(a.title),
    "price-asc": (a: any, b: any) => a.price - b.price, "price-desc": (a: any, b: any) => b.price - a.price,
    "best-selling": (a: any, b: any) => (b.reviews_count || 0) - (a.reviews_count || 0),
    "date-desc": (a: any, b: any) => String(b.id).localeCompare(String(a.id)), "date-asc": (a: any, b: any) => String(a.id).localeCompare(String(b.id)),
  };
  if (by[q.sort]) items.sort(by[q.sort]);
  const page = Math.max(1, +q.page || 1);
  return {
    products: items.slice((page - 1) * per, page * per), total: items.length, page,
    pages: Math.max(1, Math.ceil(items.length / per)), per_page: per,
    facets: { vendors, price: { min: Math.min(...prices, 0), max: Math.max(...prices, 2500) },
      availability: { in_stock: pool.filter((p) => p.in_stock).length, out_of_stock: pool.filter((p) => !p.in_stock).length },
      tags: [...new Set(pool.flatMap((p) => p.tags || []))] },
  };
}

export function Listing({ mode, slug, query = "" }: { mode: "all" | "collection" | "search"; slug?: string; query?: string }) {
  const per = mode === "collection" ? 16 : 12;
  const [params, setParams] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [collections, setCollections] = useState<any[]>([]);
  const [grid, setGrid] = useState(4);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true); const [missing, setMissing] = useState(false);

  useEffect(() => {
    const u = new URLSearchParams(location.search);
    setParams({ page: u.get("page") || "1", sort: u.get("sort") || (mode === "search" ? "relevance" : "featured"),
      vendor: u.get("vendor") || "", price_min: u.get("price_min") || "", price_max: u.get("price_max") || "",
      availability: u.get("availability") || "", tag: u.get("tag") || "" });
    if (mode === "all") api("/collections").then((c) => setCollections(Array.isArray(c) && c.length ? c
      : CATEGORIES.map((x) => ({ ...x, count: FALLBACK_PRODUCTS.filter((p) => p.category.slug === x.slug).length }))));
  }, [mode, slug, query]);

  useEffect(() => {
    if (!params) return;
    let live = true;
    const u = new URLSearchParams();
    Object.entries(params).forEach(([k, v]: any) => v && u.set(k, v));
    if (mode === "search") u.set("q", query);
    history.replaceState(null, "", `${location.pathname}?${u}`);
    setLoading(true);
    const apiParams = new URLSearchParams(u); apiParams.set("per_page", String(per));
    const path = mode === "search" ? `/search?${apiParams}` : `/collections/${mode === "all" ? "all" : slug}?${apiParams}`;
    apiResult(path).then(({ ok, status, data: d }) => {
      if (!live) return;   // a newer filter or page was picked meanwhile
      if (ok && d?.products) setData(d);
      else if (status === 404) setMissing(true);
      else {
        const pool = mode === "search"
          ? FALLBACK_PRODUCTS.filter((p) => (p.title + " " + p.category.name + " " + p.brand + " " + (p.tags || []).join(" ")).toLowerCase().includes(query.toLowerCase()))
          : mode === "collection" ? FALLBACK_PRODUCTS.filter((p) => p.category.slug === slug || p.collections?.includes(slug!) || (p.brand || "").toLowerCase().replace(/\s+/g, "-") === slug)
          : FALLBACK_PRODUCTS;
        setData({ ...localList(pool, params, per), collection: CATEGORIES.find((c) => c.slug === slug) });
      }
      setLoading(false);
    });
    return () => { live = false; };
  }, [params, mode, slug, query, per]);

  const set = (patch: any) => setParams((p: any) => ({ ...p, page: "1", ...patch }));
  const col = data?.collection || CATEGORIES.find((c) => c.slug === slug);
  const title = mode === "all" ? "All Products" : mode === "search" ? `Results for “${query}”` : col?.name || slug?.replace(/-/g, " ");
  const facets = data?.facets || {};
  const selectedVendors = useMemo(() => (params?.vendor ? params.vendor.split(",") : []), [params]);
  const activeCount = params ? [params.vendor, params.price_min, params.price_max, params.availability, params.tag].filter(Boolean).length : 0;
  if (missing) return <div className="max-w-3xl mx-auto px-4 py-24 text-center">
    <h1 className="text-3xl font-extrabold text-forest">Collection not found</h1>
    <Link href="/collections" className="btn inline-block bg-cta text-white px-7 py-3 mt-6">See all products</Link></div>;
  if (!params) return <div className="wrap py-16 text-gray-400">Loading…</div>;
  const from = data?.total ? (data.page - 1) * (data.per_page || per) + 1 : 0;
  const to = Math.min(data?.total || 0, (data?.page || 1) * (data?.per_page || per));

  const sidebar = (
    <aside className="bg-white border border-line rounded-2xl p-[22px] shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-[17px] font-bold text-gray-900">Filters <span className="text-gray-400 text-xs">({activeCount} selected)</span></h3>
        {activeCount > 0 && <button onClick={() => set({ vendor: "", price_min: "", price_max: "", availability: "", tag: "" })} className="text-xs font-bold text-danger underline">Clear all</button>}
      </div>
      <div className="border-t border-line pt-5 mt-5">
        <h4 className="font-bold text-gray-900 text-sm mb-3">Brand</h4>
        {(facets.vendors || []).map((v: any) => {
          const name = typeof v === "string" ? v : v.name;
          return (
            <label key={name} className="flex items-center gap-2.5 py-1.5 text-sm cursor-pointer">
              <input type="checkbox" className="w-4.5 h-4.5 accent-[#0B5A34]" checked={selectedVendors.includes(name)}
                onChange={(e) => set({ vendor: (e.target.checked ? [...selectedVendors, name] : selectedVendors.filter((x: string) => x !== name)).join(",") })} />
              <span className="flex-1 text-gray-700">{name}</span><span className="text-xs text-gray-400">{v.count ?? ""}</span>
            </label>
          );
        })}
        {!(facets.vendors || []).length && <p className="text-xs text-gray-400">No brands in this view.</p>}
      </div>
      <div className="border-t border-line pt-5 mt-5">
        <h4 className="font-bold text-gray-900 text-sm mb-1">Price</h4>
        <p className="text-xs text-gray-400 mb-3">Highest price is {tk(facets.price?.max)}</p>
        <input type="range" className="w-full" min={facets.price?.min ?? 0} max={facets.price?.max ?? 2500}
          value={params.price_max || facets.price?.max || 2500} onChange={(e) => setParams((p: any) => ({ ...p, price_max: e.target.value }))}
          onMouseUp={() => set({})} onTouchEnd={() => set({})} aria-label="Maximum price" />
        <div className="flex items-center gap-2 mt-3">
          <input type="number" placeholder={String(facets.price?.min ?? 0)} value={params.price_min} className="input !py-2"
            onChange={(e) => setParams((p: any) => ({ ...p, price_min: e.target.value }))} onBlur={() => set({})} />
          <span className="text-gray-300">—</span>
          <input type="number" placeholder={String(facets.price?.max ?? 2500)} value={params.price_max} className="input !py-2"
            onChange={(e) => setParams((p: any) => ({ ...p, price_max: e.target.value }))} onBlur={() => set({})} />
        </div>
        <button onClick={() => set({})} className="btn w-full bg-forest text-white py-2.5 text-sm mt-3">Apply price</button>
      </div>
      <div className="border-t border-line pt-5 mt-5">
        <h4 className="font-bold text-gray-900 text-sm mb-3">Availability</h4>
        {[["", "All"], ["in_stock", "In stock"], ["out_of_stock", "Out of stock"]].map(([v, l]) => (
          <button key={l} onClick={() => set({ availability: v })}
            className={`flex w-full justify-between items-center rounded-xl px-3.5 py-2.5 text-sm font-bold mb-1.5 ${params.availability === v ? "bg-forest text-white" : "bg-mint/70 text-gray-600"}`}>
            {l}<span className="text-xs opacity-60">{v === "in_stock" ? facets.availability?.in_stock ?? "" : v === "out_of_stock" ? facets.availability?.out_of_stock ?? "" : ""}</span>
          </button>
        ))}
      </div>
      {!!(facets.tags || []).length && (
        <div className="border-t border-line pt-5 mt-5">
          <h4 className="font-bold text-gray-900 text-sm mb-3">Tags</h4>
          <div className="flex flex-wrap gap-2">
            {facets.tags.map((tg: any) => { const name = typeof tg === "string" ? tg : tg.name; return (
              <button key={name} onClick={() => set({ tag: params.tag === name ? "" : name })}
                className={`text-xs font-bold rounded-full px-3 py-1.5 border ${params.tag === name ? "bg-sun border-sun text-pine" : "border-line text-gray-600"}`}>{name}</button>); })}
          </div>
        </div>
      )}
    </aside>
  );

  return (
    <div className="wrap py-8">
      <nav className="text-xs text-gray-400 mb-4"><Link href="/" className="hover:text-cta">Home</Link> / <Link href="/collections" className="hover:text-cta">Collections</Link> / <span className="text-forest font-bold">{title}</span></nav>

      {mode === "collection" && (
        <div className="relative rounded-2xl overflow-hidden mb-7 h-[260px] sm:h-[330px] lg:h-[400px]">
          <img src={col?.banner && /^https?:/.test(col.banner) ? col.banner : bannerSrc(slug || "")} alt=""
            className="absolute inset-0 w-full h-full object-cover object-[72%_50%]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,46,31,.96)_0%,rgba(6,59,40,.86)_36%,rgba(6,59,40,.35)_62%,rgba(6,59,40,0)_82%)]" />
          <div className="relative h-full flex flex-col justify-center px-6 sm:px-10 lg:px-14 max-w-[680px] text-white">
            <p><span className="eyebrow !bg-sun !text-pine bn">ল্যাব টেস্টেড · Lab Tested Collection</span></p>
            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold leading-[1.05] mt-4 capitalize">{title}</h1>
            <p className="text-white/82 text-sm lg:text-[15px] mt-3.5 leading-relaxed max-w-[470px] line-clamp-3">{col?.description || "Sourced from named farms, tested lot by lot, packed without shortcuts."}</p>
            <div className="flex flex-wrap gap-2.5 mt-6">
              <span className="bg-sun text-pine text-[13px] font-bold px-4 h-10 inline-flex items-center rounded-full">{data?.total ?? col?.count ?? 0} Products</span>
              <span className="bg-white/14 backdrop-blur border border-white/30 text-[13px] font-semibold px-4 h-10 inline-flex items-center rounded-full bn">ক্যাশ অন ডেলিভারি · ৬৪ জেলা</span>
              <span className="save-pill text-white text-[13px] font-bold px-4 h-10 hidden sm:inline-flex items-center rounded-full">Free shipping ৳2,500+</span>
            </div>
          </div>
        </div>
      )}
      {mode !== "collection" && (
        <div className="mb-7"><p className="eyebrow">{mode === "search" ? "Search" : "The whole pantry"}</p>
          <h1 className="text-4xl md:text-[42px] font-bold text-gray-900 mt-2.5">{title}</h1>
          <p className="text-gray-500 text-sm mt-2">{data?.total ?? 0} products{mode === "all" ? " · free shipping over ৳2,500" : ""}</p></div>
      )}

      {mode === "all" && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-3 mb-7">
          {collections.map((c: any, i: number) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="shrink-0 w-[118px] lg:w-[142px] text-center group">
              <span className="block w-[108px] h-[108px] lg:w-[132px] lg:h-[132px] mx-auto rounded-full overflow-hidden ring-4 ring-mint group-hover:ring-sun transition">
                <img src={categorySrc(c.slug)} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
              </span>
              <span className="block text-[13px] font-bold text-gray-900 mt-2.5 leading-tight">{c.name}</span>
              <span className="text-[11px] text-gray-400">{c.count ?? 0} items</span>
            </Link>
          ))}
        </div>
      )}

      <div className={mode === "all" ? "" : "grid lg:grid-cols-[330px_1fr] gap-6 items-start"}>
        {mode !== "all" && <div className="hidden lg:block sticky top-5">{sidebar}</div>}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-5 bg-mint rounded-xl px-4 sm:px-5 min-h-[62px] py-2.5">
            <p className="text-sm text-gray-500 flex-1">Showing <b className="text-gray-900">{from}–{to}</b> of <b className="text-gray-900">{data?.total ?? 0}</b></p>
            {mode !== "all" && <button onClick={() => setFiltersOpen(true)} className="lg:hidden btn border-2 border-forest text-forest px-4 py-2 text-sm">Filters{activeCount ? ` (${activeCount})` : ""}</button>}
            <label className="text-sm text-gray-500 flex items-center gap-2">Sort by
              <select value={params.sort} onChange={(e) => set({ sort: e.target.value })} className="bg-white border border-line rounded-full pl-4 pr-3 h-10 text-sm font-semibold text-gray-800 outline-none cursor-pointer">
                {mode === "search" && <option value="relevance">Relevance</option>}
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select></label>
            <div className="hidden md:flex bg-white rounded-lg p-1 border border-line gap-1">
              {[3, 4].map((n) => <button key={n} aria-label={`${n} column grid`} onClick={() => setGrid(n)}
                className={`w-9 h-8 rounded-md grid place-items-center ${grid === n ? "bg-forest text-white" : "text-gray-400"}`}>
                  <span className="grid gap-[2.5px]" style={{ gridTemplateColumns: `repeat(${n},5px)` }}>{[...Array(n * 2)].map((_, i) => <span key={i} className="w-[5px] h-[5px] rounded-[1px] bg-current" />)}</span>
                </button>)}
            </div>
          </div>

          {loading && !data ? <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">{[...Array(8)].map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse" />)}</div>
          : !data?.products?.length
            ? <Empty title={mode === "search" ? `No results for “${query}”` : "Nothing matches those filters"}
                text="Try a shorter word, a category like honey or spices, or clear the filters." />
            : <div className={`grid grid-cols-2 md:grid-cols-3 ${grid === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"} gap-5 ${loading ? "opacity-60" : ""}`}>
                {data.products.map((p: any) => <ProductCard key={p.slug} p={p} />)}
              </div>}

          {data?.pages > 1 && (
            <nav className="flex flex-wrap justify-center gap-2 mt-10" aria-label="Pagination">
              <button disabled={data.page <= 1} onClick={() => setParams((p: any) => ({ ...p, page: String(data.page - 1) }))} className="btn bg-white border border-line px-4 py-2.5 text-sm disabled:opacity-40">‹ Prev</button>
              {[...Array(data.pages)].map((_, i) => i + 1)
                .filter((n) => n === 1 || n === data.pages || Math.abs(n - data.page) <= 2)
                .map((n, i, a) => (
                  <span key={n} className="flex gap-2 items-center">
                    {i > 0 && n - a[i - 1] > 1 && <span className="text-gray-300">…</span>}
                    <button onClick={() => setParams((p: any) => ({ ...p, page: String(n) }))}
                      className={`w-11 h-11 rounded-lg font-bold text-sm border ${n === data.page ? "bg-forest text-white border-forest" : "bg-white border-line text-gray-700 hover:border-cta"}`}>{n}</button>
                  </span>
                ))}
              <button disabled={data.page >= data.pages} onClick={() => setParams((p: any) => ({ ...p, page: String(data.page + 1) }))} className="btn bg-white border border-line px-4 py-2.5 text-sm disabled:opacity-40">Next ›</button>
            </nav>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[86%] max-w-sm bg-[#FFFEF9] p-4 overflow-auto anim-l">
            <button onClick={() => setFiltersOpen(false)} className="float-right w-9 h-9 bg-white rounded-full grid place-items-center"><Icon d={I.x} size={16} /></button>
            {sidebar}
            <button onClick={() => setFiltersOpen(false)} className="btn w-full bg-cta text-white py-3.5 mt-5">Show {data?.total ?? 0} products</button>
          </div></div>
      )}
    </div>
  );
}
