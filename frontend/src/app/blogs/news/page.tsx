"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { FALLBACK_POSTS } from "@/data/blog";
import { PostCard } from "@/components/blog";

export default function Blog() {
  const [posts, setPosts] = useState<any[]>(FALLBACK_POSTS);
  const [tag, setTag] = useState(""); const [page, setPage] = useState(1);
  useEffect(() => {
    document.title = "Blog – Harvest Food Service";
    api("/blog").then((d) => { const l = Array.isArray(d) ? d : d?.posts || d?.items; if (l?.length) setPosts(l); });
  }, []);
  const tags = [...new Set(posts.flatMap((p) => p.tags || [p.tag]).filter(Boolean))];
  const list = tag ? posts.filter((p) => (p.tags || [p.tag]).includes(tag)) : posts;
  const pages = Math.max(1, Math.ceil(list.length / 3));
  return (
    <div className="wrap py-10">
      <p className="eyebrow">The harvest journal</p>
      <h1 className="text-4xl md:text-5xl font-extrabold text-forest mt-2">Notes from the field & kitchen</h1>
      <p className="text-gray-500 mt-3 max-w-xl">Purity checks, seasons, and how to use what we ship you.</p>
      <div className="flex flex-wrap gap-2 mt-7 mb-7">
        {["", ...tags].map((t) => (
          <button key={t || "all"} onClick={() => { setTag(t); setPage(1); }}
            className={`rounded-full px-4.5 px-4 py-2 text-sm font-bold border-2 ${tag === t ? "bg-forest text-white border-forest" : "bg-white border-[#eee2c8] text-forest"}`}>{t || "All stories"}</button>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {list.slice((page - 1) * 3, page * 3).map((p) => <PostCard key={p.slug} p={p} />)}
      </div>
      {!list.length && <p className="text-center text-gray-400 py-16">No stories under this tag yet.</p>}
      {pages > 1 && <nav className="flex justify-center gap-2 mt-10">
        {[...Array(pages)].map((_, i) => (
          <button key={i} onClick={() => setPage(i + 1)} className={`w-11 h-11 rounded-full font-extrabold text-sm ${page === i + 1 ? "bg-forest text-white" : "bg-white border border-[#e2d5b8] text-forest"}`}>{i + 1}</button>
        ))}</nav>}
    </div>
  );
}
