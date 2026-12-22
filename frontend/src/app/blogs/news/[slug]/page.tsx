"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, apiResult } from "@/lib/api";
import { FALLBACK_POSTS } from "@/data/blog";
import { FALLBACK_PRODUCTS } from "@/data/fallback";
import { PackArt, ProductCard } from "@/components/ui";
import { PostCard, fmtDate } from "@/components/blog";

export default function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [p, setP] = useState<any>(undefined);
  const [all, setAll] = useState<any[]>(FALLBACK_POSTS);
  const [email, setEmail] = useState(""); const [done, setDone] = useState(false);
  useEffect(() => {
    apiResult(`/blog/${slug}`).then((r) => { const v = r.ok ? r.data : r.status === 404 ? null : FALLBACK_POSTS.find((x) => x.slug === slug) || null; setP(v); if (v) document.title = `${v.title} – Harvest Food Service`; });
    api("/blog").then((d) => { const l = Array.isArray(d) ? d : d?.posts || d?.items; if (l?.length) setAll(l); });
  }, [slug]);
  if (p === undefined) return <div className="max-w-3xl mx-auto px-4 py-14"><div className="card h-96 animate-pulse" /></div>;
  if (!p) return <div className="max-w-3xl mx-auto px-4 py-24 text-center"><h1 className="text-3xl font-extrabold text-forest">Story not found</h1>
    <Link href="/blogs/news" className="btn inline-block bg-cta text-white px-7 py-3 mt-6">All stories</Link></div>;
  const i = all.findIndex((x) => x.slug === slug);
  const related = all.filter((x) => x.slug !== slug).slice(0, 3);
  const paras = String(p.body || p.content || p.excerpt || "").replace(/<[^>]+>/g, "").split(/\n+/).filter(Boolean);
  const shop = p.products?.length ? p.products : FALLBACK_PRODUCTS.filter((x) => x.in_stock).slice(0, 3);
  return (
    <div className="wrap py-8">
      <div className="max-w-3xl mx-auto">
        <nav className="text-xs text-gray-400 mb-5"><Link href="/" className="hover:text-cta">Home</Link> / <Link href="/blogs/news" className="hover:text-cta">Blog</Link> / <span className="text-forest font-bold">{p.tag || p.tags?.[0] || "Story"}</span></nav>
        <span className="bg-sun text-pine text-[11px] font-extrabold px-3 py-1.5 rounded-full">{p.tag || p.tags?.[0] || "Journal"}</span>
        <h1 className="text-4xl md:text-5xl font-extrabold text-forest leading-[1.1] mt-4">{p.title}</h1>
        <div className="flex flex-wrap items-center gap-3 mt-5 text-sm text-gray-500">
          <span className="w-10 h-10 rounded-full bg-forest text-sun grid place-items-center font-extrabold">{(p.author || "H")[0]}</span>
          <b className="text-forest">{p.author || "Harvest team"}</b>
          <span>{fmtDate(p.created_at || p.published_at)}</span><span>· {p.read_time || Math.max(2, Math.ceil(paras.join(" ").length / 900))} min read</span>
          <span className="ml-auto flex gap-2">
            {[["WhatsApp", `https://wa.me/?text=${encodeURIComponent(p.title + " " + (typeof location !== "undefined" ? location.href : ""))}`],
              ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof location !== "undefined" ? location.href : "")}`]].map(([l, href]) => (
              <a key={l} href={href} target="_blank" rel="noreferrer" className="bg-white rounded-full px-3.5 py-2 text-xs font-bold text-forest shadow-sm">{l}</a>))}
          </span>
        </div>
        <div className="rounded-[26px] overflow-hidden h-[340px] mt-7">
          {p.image && /^https?:/.test(p.image) ? <img src={p.image} alt="" className="w-full h-full object-cover" />
            : <PackArt hue={p.hue ?? 90} sub={p.tag || "Harvest"} seed={slug.length} className="w-full h-full" />}
        </div>
        <div className="prose-h text-[17px] mt-9">
          {paras.slice(0, 2).map((x: string, n: number) => <p key={n}>{x}</p>)}
        </div>
        <div className="bg-white rounded-[24px] p-6 my-8">
          <p className="eyebrow mb-4">Shop this story</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{shop.slice(0, 3).map((x: any) => <ProductCard key={x.slug} p={x} />)}</div>
        </div>
        <div className="prose-h text-[17px]">{paras.slice(2).map((x: string, n: number) => <p key={n}>{x}</p>)}</div>
        {!!(p.tags?.length) && <div className="flex flex-wrap gap-2 mt-8">
          {p.tags.map((t: string) => <Link key={t} href="/blogs/news" className="text-xs font-bold bg-white border border-[#e2d5b8] rounded-full px-3.5 py-1.5 text-gray-600">#{t}</Link>)}
        </div>}
        <div className="grid sm:grid-cols-2 gap-3 mt-10">
          {all[i - 1] ? <Link href={`/blogs/news/${all[i - 1].slug}`} className="card p-5"><p className="text-[11px] font-extrabold text-gray-400 uppercase">← Previous</p><p className="font-extrabold text-forest mt-1.5 leading-snug">{all[i - 1].title}</p></Link> : <span />}
          {all[i + 1] && <Link href={`/blogs/news/${all[i + 1].slug}`} className="card p-5 text-right"><p className="text-[11px] font-extrabold text-gray-400 uppercase">Next →</p><p className="font-extrabold text-forest mt-1.5 leading-snug">{all[i + 1].title}</p></Link>}
        </div>
        <div className="bg-forest text-white rounded-[24px] p-8 mt-8 text-center">
          <h2 className="text-2xl font-extrabold">One letter a month, when the season turns</h2>
          {done ? <p className="text-sun font-bold mt-4">Subscribed — see you at the next harvest.</p> : (
            <form className="flex gap-2 max-w-md mx-auto mt-5" onSubmit={async (e) => { e.preventDefault(); const r = await apiResult("/newsletter", { method: "POST", body: JSON.stringify({ email }) }); if (r.ok) setDone(true); }}>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="flex-1 min-w-0 bg-white/10 border border-white/20 rounded-full px-5 py-3 text-sm outline-none placeholder:text-white/40" />
              <button className="btn bg-sun text-pine px-6 !rounded-full text-sm">Join</button>
            </form>)}
        </div>
      </div>
      {!!related.length && <section className="mt-16">
        <h2 className="text-2xl font-extrabold text-forest mb-6">Keep reading</h2>
        <div className="grid md:grid-cols-3 gap-5">{related.map((x) => <PostCard key={x.slug} p={x} />)}</div>
      </section>}
    </div>
  );
}
