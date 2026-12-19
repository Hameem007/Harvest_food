"use client";
import Link from "next/link";
import { PackArt } from "./ui";

export const fmtDate = (d: any) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export function PostCard({ p }: any) {
  return (
    <article className="card overflow-hidden flex flex-col hover:shadow-lg transition">
      <Link href={`/blogs/news/${p.slug}`} className="block h-52 relative">
        {p.image && /^https?:/.test(p.image) ? <img src={p.image} alt="" className="w-full h-full object-cover" />
          : <PackArt hue={p.hue ?? 90} sub={p.tag || p.tags?.[0] || "Harvest"} seed={p.slug?.length} className="w-full h-full" />}
        <span className="absolute top-3.5 left-3.5 bg-sun text-pine text-[11px] font-extrabold px-3 py-1.5 rounded-full">{p.tag || p.tags?.[0] || "Journal"}</span>
      </Link>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-[11px] text-gray-400 font-bold">{fmtDate(p.created_at || p.published_at)} · {p.read_time || 4} min read</p>
        <Link href={`/blogs/news/${p.slug}`} className="text-lg font-extrabold text-forest leading-snug mt-2 hover:text-cta">{p.title}</Link>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed line-clamp-3">{p.excerpt || String(p.body || "").slice(0, 160)}</p>
        <Link href={`/blogs/news/${p.slug}`} className="text-sm font-extrabold text-cta mt-auto pt-4">Read the story →</Link>
      </div>
    </article>
  );
}

