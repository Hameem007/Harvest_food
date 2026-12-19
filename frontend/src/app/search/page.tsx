"use client";
import { useEffect, useState } from "react";
import { Listing } from "@/components/listing";
export default function Page() {
  const [q, setQ] = useState<string | null>(null);
  useEffect(() => { setQ(new URLSearchParams(location.search).get("q") || ""); document.title = "Search – Harvest Food Service"; }, []);
  if (q === null) return null;
  return q ? <Listing key={q} mode="search" query={q} />
    : <div className="max-w-3xl mx-auto px-4 py-20 text-center"><h1 className="text-3xl font-extrabold text-forest">Search the pantry</h1>
      <form className="flex gap-2 mt-6" onSubmit={(e: any) => { e.preventDefault(); location.href = `/search?q=${encodeURIComponent(e.target.q.value)}`; }}>
        <input name="q" autoFocus placeholder="Ghee, honey, mustard oil…" className="input !py-4 !rounded-full !px-6" />
        <button className="btn bg-forest text-white px-7 !rounded-full">Search</button></form></div>;
}
