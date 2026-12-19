"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DISTRICTS, api, apiResult, tk } from "@/lib/api";
import { useStore } from "@/context/store";
import { I, Icon, ProductCard } from "./ui";

export function AccountShell({ children, title }: any) {
  const s = useStore(); const path = usePathname(); const router = useRouter();
  const [checked, setChecked] = useState(false);
  useEffect(() => { setChecked(true); document.title = `${title} – Harvest Food Service`; }, [title]);
  const guestWishlist = path === "/account/wishlist";
  if (checked && !localStorage.getItem("harvest_token") && !guestWishlist) return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <span className="w-16 h-16 mx-auto rounded-full bg-forest text-sun grid place-items-center"><Icon d={I.user} size={30} /></span>
      <h1 className="text-3xl font-extrabold text-forest mt-4">Log in with your mobile</h1>
      <p className="text-gray-500 text-sm mt-2">No password. We SMS a 6-digit code, and your orders, addresses and wishlist are here.</p>
      <button onClick={() => s.setAuthOpen(true)} className="btn bg-cta text-white px-8 py-3.5 mt-6">Send me a code</button>
    </div>
  );
  const nav = [["Dashboard", "/account", I.home], ["Orders", "/account/orders", I.truck], ["Addresses", "/account/addresses", I.pin],
               ["Wishlist", "/account/wishlist", I.heart], ["Profile", "/account/profile", I.user]];
  return (
    <div className="wrap py-9 grid lg:grid-cols-[260px_1fr] gap-7 items-start">
      <aside className="bg-forest text-white rounded-[24px] p-6 lg:sticky lg:top-5">
        <span className="w-14 h-14 rounded-full bg-sun text-pine grid place-items-center text-xl font-extrabold">{(s.user?.name || s.user?.phone || "H")[0]}</span>
        <h2 className="font-extrabold mt-3">{s.user?.name || "Harvest customer"}</h2>
        <p className="text-white/60 text-sm">{s.user?.phone || "Guest"}</p>
        <nav className="mt-6 space-y-1">
          {nav.map(([l, href, d]: any) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${path === href ? "bg-white text-forest" : "text-white/80 hover:bg-white/10"}`}>
              <Icon d={d} size={17} />{l}{l === "Wishlist" && s.wishlist.length > 0 && <b className="ml-auto bg-save text-white text-[10px] w-5 h-5 rounded-full grid place-items-center">{s.wishlist.length}</b>}
            </Link>
          ))}
          <Link href="/pages/track-your-shipment" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-white/80 hover:bg-white/10"><Icon d={I.search} size={17} />Track a parcel</Link>
          {s.user && <button onClick={() => { localStorage.removeItem("harvest_token"); s.setUser(null); router.push("/"); }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-white/60 hover:bg-white/10"><Icon d={I.x} size={17} />Log out</button>}
        </nav>
      </aside>
      <div className="min-w-0"><h1 className="text-3xl font-extrabold text-forest mb-6">{title}</h1>{children}</div>
    </div>
  );
}

const statusChip = (st: string) => (
  <span className={`text-[11px] font-extrabold px-3 py-1.5 rounded-full capitalize ${/deliver|complete|paid/i.test(st) ? "bg-cta/10 text-cta" : /cancel|fail|return/i.test(st) ? "bg-danger/10 text-danger" : "bg-sun/30 text-pine"}`}>
    {String(st || "pending").replace(/_/g, " ")}</span>
);

export function Orders({ limit }: any) {
  const [orders, setOrders] = useState<any>(undefined);
  useEffect(() => { api("/me/orders").then((d) => setOrders(Array.isArray(d) ? d : d?.orders || [])); }, []);
  if (orders === undefined) return <div className="card h-40 animate-pulse" />;
  if (!orders.length) return <div className="bg-white rounded-[24px] p-10 text-center">
    <h3 className="font-extrabold text-forest text-lg">No orders yet</h3>
    <p className="text-sm text-gray-500 mt-1">Guest orders with this mobile number appear here too.</p>
    <Link href="/collections" className="btn inline-block bg-cta text-white px-7 py-3 mt-5">Start shopping</Link></div>;
  return <div className="space-y-3.5">{orders.slice(0, limit || 50).map((o: any) => (
    <article key={o.order_number} className="card p-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[160px]"><p className="font-extrabold text-forest">{o.order_number}</p>
          <p className="text-xs text-gray-400">{o.created_at ? new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}{o.district ? ` · ${o.district}` : ""}</p></div>
        {statusChip(o.status)}{o.payment_status && statusChip(o.payment_status)}
        <b className="text-forest">{tk(o.total)}</b>
        <Link href={`/pages/track-your-shipment?order=${o.order_number}`} className="btn border-2 border-forest text-forest px-4 py-2 text-xs">Track</Link>
      </div>
      {!!o.lines?.length && <p className="text-sm text-gray-500 mt-3">{o.lines.map((l: any) => `${l.title} × ${l.qty}`).join(" · ")}</p>}
    </article>
  ))}</div>;
}

export function Dashboard() {
  const s = useStore(); const [orders, setOrders] = useState<any[]>([]); const [addresses, setAddresses] = useState<any[]>([]);
  useEffect(() => {
    api("/me/orders").then((d) => setOrders(Array.isArray(d) ? d : d?.orders || []));
    api("/me/addresses").then((d) => setAddresses(Array.isArray(d) ? d : d?.addresses || []));
  }, []);
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[[orders.length, "Orders", "/account/orders"], [s.wishlist.length, "Wishlist items", "/account/wishlist"],
          [addresses.length, "Saved addresses", "/account/addresses"], [tk(orders.reduce((a, o) => a + (o.total || 0), 0)), "Lifetime total", "/account/orders"]].map(([n, l, href]: any) => (
          <Link key={l} href={href} className="card p-6 hover:shadow-lg transition"><p className="text-3xl font-extrabold text-forest">{n}</p><p className="text-sm text-gray-400 font-bold mt-1">{l}</p></Link>
        ))}
      </div>
      <div className="bg-sun/25 border border-sun/60 rounded-[24px] p-6 mb-7 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[220px]"><h3 className="font-extrabold text-forest">Gifts start at ৳2,500</h3>
          <p className="text-sm text-gray-600 mt-0.5">Free shipping, then mustard oil, then oil and chilli — added automatically.</p></div>
        <Link href="/collections" className="btn bg-forest text-white px-6 py-3 text-sm">Shop the pantry</Link>
      </div>
      <h2 className="text-xl font-extrabold text-forest mb-4">Recent orders</h2>
      <Orders limit={3} />
    </>
  );
}

export function Addresses() {
  const { say } = useStore();
  const [list, setList] = useState<any[]>([]); const [f, setF] = useState<any>({ label: "Home", district: "Dhaka" }); const [err, setErr] = useState("");
  const load = () => api("/me/addresses").then((d) => setList(Array.isArray(d) ? d : d?.addresses || []));
  useEffect(() => { load(); }, []);
  return (
    <div className="grid xl:grid-cols-2 gap-5 items-start">
      <div className="space-y-3.5">
        {!list.length && <div className="bg-white rounded-[24px] p-8 text-center text-gray-400 text-sm">No saved addresses yet.</div>}
        {list.map((a) => (
          <article key={a.id} className="card p-6 flex gap-4">
            <span className="w-11 h-11 rounded-2xl bg-cta/10 text-cta grid place-items-center shrink-0"><Icon d={I.pin} size={20} /></span>
            <div className="flex-1"><p className="font-extrabold text-forest">{a.label || "Address"}{a.is_default && <span className="text-[10px] bg-cta/10 text-cta px-2 py-0.5 rounded-full ml-2">DEFAULT</span>}</p>
              <p className="text-sm text-gray-500 mt-1">{a.name}{a.phone ? ` · ${a.phone}` : ""}<br />{a.address}, {a.district}</p></div>
            <button aria-label="Delete" className="text-gray-300 hover:text-danger h-fit"
              onClick={async () => { await api(`/me/addresses/${a.id}`, { method: "DELETE" }); load(); say("Address removed"); }}><Icon d={I.trash} size={17} /></button>
          </article>
        ))}
      </div>
      <form className="bg-white rounded-[24px] p-7" onSubmit={async (e) => {
        e.preventDefault(); const r = await apiResult("/me/addresses", { method: "POST", body: JSON.stringify(f) });
        r.ok ? (load(), say("Address saved"), setF({ label: "Home", district: "Dhaka" })) : setErr(typeof r.error === "string" ? r.error : "Could not save.");
      }}>
        <h3 className="font-extrabold text-forest mb-4">Add an address</h3>
        <div className="space-y-3.5">
          {([["label", "Label (Home, Office…)"], ["name", "Recipient name"], ["phone", "Mobile"], ["address", "House/Road, Area, Thana"]] as any[]).map(([k, l]) => (
            <input key={k} required={k !== "label"} value={f[k] || ""} placeholder={l} className="input !py-3" onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          ))}
          <select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} className="input !py-3">
            {DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
          </select>
          <label className="flex gap-2.5 text-sm font-semibold text-gray-600"><input type="checkbox" className="accent-[#149A4A] w-4.5 h-4.5" onChange={(e) => setF({ ...f, is_default: e.target.checked })} /> Make this my default address</label>
        </div>
        {err && <p className="text-danger text-sm font-semibold mt-3">{err}</p>}
        <button className="btn w-full bg-cta text-white py-3.5 mt-5">Save address</button>
      </form>
    </div>
  );
}

export function WishlistPage() {
  const s = useStore();
  useEffect(() => {
    const items = new URLSearchParams(location.search).get("items");
    if (items && !s.wishlist.length) Promise.all(items.split(",").slice(0, 12).map((x) => api(`/products/${x}`)))
      .then((ps) => ps.filter(Boolean).forEach((p: any) => !s.isWished(p.slug) && s.toggleWish(p)));
    if (localStorage.getItem("harvest_token")) api("/me/wishlist").then((d) => {
      const l = Array.isArray(d) ? d : d?.items || d?.products || [];
      l.forEach((p: any) => p?.slug && !s.wishlist.some((w) => w.slug === p.slug) && s.toggleWish(p));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!s.wishlist.length) return <div className="bg-white rounded-[24px] p-12 text-center">
    <span className="w-16 h-16 mx-auto rounded-full bg-cream grid place-items-center text-danger"><Icon d={I.heart} size={30} /></span>
    <h3 className="font-extrabold text-forest text-lg mt-4">Nothing saved yet</h3>
    <p className="text-sm text-gray-500 mt-1">Hearts work without an account — they live on this device until you log in.</p>
    <Link href="/collections" className="btn inline-block bg-cta text-white px-7 py-3 mt-5">Browse products</Link></div>;
  return (
    <>
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => { s.wishlist.filter((p) => p.in_stock !== false).forEach((p) => s.add(p, 1, false)); s.setCartOpen(true); }}
          className="btn bg-black text-white px-6 py-3 text-sm">Add all in stock to cart</button>
        <button onClick={async () => { await navigator.clipboard.writeText(`${location.origin}/account/wishlist?items=${s.wishlist.map((w) => w.slug).join(",")}`).catch(() => {}); s.say("Wishlist link copied"); }}
          className="btn border-2 border-forest text-forest px-6 py-2.5 text-sm">Share wishlist</button>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">{s.wishlist.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
    </>
  );
}

export function Profile() {
  const s = useStore(); const [f, setF] = useState<any>({}); const [err, setErr] = useState("");
  useEffect(() => { api("/me").then((u) => u && setF(u)); }, []);
  return (
    <form className="bg-white rounded-[24px] p-7 max-w-xl" onSubmit={async (e) => {
      e.preventDefault();
      const r = await apiResult("/me", { method: "PATCH", body: JSON.stringify({ name: f.name, email: f.email || undefined, district: f.district || undefined }) });
      r.ok ? (s.setUser({ ...s.user, ...f }), s.say("Profile saved")) : setErr(typeof r.error === "string" ? r.error : "Could not save.");
    }}>
      <label className="block"><span className="text-sm font-bold text-forest">Mobile (your login)</span>
        <input value={f.phone || s.user?.phone || ""} disabled className="input mt-1.5 !py-3 bg-cream text-gray-400" /></label>
      {([["name", "Full name"], ["email", "Email (optional)"]] as any[]).map(([k, l]) => (
        <label key={k} className="block mt-4"><span className="text-sm font-bold text-forest">{l}</span>
          <input value={f[k] || ""} className="input mt-1.5 !py-3" onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
      ))}
      <label className="block mt-4"><span className="text-sm font-bold text-forest">Home district</span>
        <select value={f.district || "Dhaka"} onChange={(e) => setF({ ...f, district: e.target.value })} className="input mt-1.5 !py-3">
          {DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}</select></label>
      {err && <p className="text-danger text-sm font-semibold mt-3">{err}</p>}
      <button className="btn w-full bg-cta text-white py-3.5 mt-6">Save profile</button>
      <p className="text-xs text-gray-400 mt-4">Login is by one-time SMS code — there is no password to change or leak.</p>
    </form>
  );
}
