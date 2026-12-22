"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { STORE, api, apiResult } from "@/lib/api";
import { CATEGORIES, FALLBACK_PRODUCTS } from "@/data/fallback";
import { useStore } from "@/context/store";
import { I, Icon, Logo, ProductImage } from "./ui";
import { AuthModal, CartDrawer, CheckoutModal, WishlistDrawer } from "./drawers";

const navOf = (cols: any[]) => [{ slug: "", name: "Home", href: "/" },
  ...cols.filter((c) => c.in_nav).map((c) => ({ ...c, href: `/collections/${c.slug}` }))];

function SearchBox() {
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false);
  const [sug, setSug] = useState<any>({ suggestions: [], products: [] });
  const router = useRouter(); const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: any) => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close);
  }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setSug({ suggestions: [], products: [] }); return; }
    const id = setTimeout(async () => {
      const r = await api(`/search/suggest?q=${encodeURIComponent(q)}`);
      if (r?.products) setSug(r);
      else {
        const m = FALLBACK_PRODUCTS.filter((p) => (p.title + p.category.name + p.brand).toLowerCase().includes(q.toLowerCase()));
        setSug({ suggestions: [...new Set(m.map((p) => p.category.name))].slice(0, 4), products: m.slice(0, 10) });
      }
    }, 220);
    return () => clearTimeout(id);
  }, [q]);
  const go = (term = q) => { if (term.trim()) { setOpen(false); router.push(`/search?q=${encodeURIComponent(term.trim())}`); } };
  return (
    <div ref={box} className="relative flex-1 min-w-0">
      <div className="flex items-center bg-[#EBF2E6] border border-[#C5D6BF] focus-within:border-cta rounded-md h-[50px] pl-4 pr-2 gap-3">
        <button onClick={() => go()} aria-label="Search" className="text-gray-500 shrink-0"><Icon d={I.search} size={21} /></button>
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Enter" && go()} placeholder="Search"
          className="flex-1 min-w-0 outline-none text-[16px] bg-transparent placeholder:text-gray-500" aria-label="Search products" />
        {q && <button onClick={() => setQ("")} aria-label="Clear" className="text-gray-400 shrink-0"><Icon d={I.x} size={15} /></button>}
      </div>
      {open && q.trim().length >= 2 && (
        <div className="absolute z-50 top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-[#eee2c8] overflow-hidden anim-pop">
          {!!sug.suggestions?.length && <div className="flex flex-wrap gap-2 p-4 pb-2">
            {sug.suggestions.map((s: string) => <button key={s} onClick={() => go(s)} className="text-xs font-bold bg-cream border border-[#e7dcc4] rounded-full px-3 py-1.5 text-forest hover:bg-sun">{s}</button>)}
          </div>}
          <div className="max-h-[380px] overflow-auto py-2">
            {sug.products?.length ? sug.products.map((p: any) => (
              <Link key={p.slug} href={`/products/${p.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-cream">
                <span className="w-11 h-11 rounded-lg overflow-hidden shrink-0"><ProductImage p={p} /></span>
                <span className="text-sm font-semibold text-forest line-clamp-1">{p.title}</span>
                <span className="ml-auto text-[11px] text-gray-400 shrink-0">{p.category?.name}</span>
              </Link>
            )) : <p className="px-4 py-4 text-sm text-gray-500">No matches for “{q}” yet.</p>}
          </div>
          <button onClick={() => go()} className="w-full text-left px-4 py-3 bg-cream text-sm font-bold text-cta">Search for “{q}” →</button>
        </div>
      )}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const s = useStore(); const path = usePathname();
  const [msg, setMsg] = useState(0); const [drawer, setDrawer] = useState(false);
  const [cols, setCols] = useState<any[]>(CATEGORIES); const NAV = navOf(cols);
  useEffect(() => { api("/collections").then((c) => { if (Array.isArray(c)) setCols(c); }); }, []);
  const [chat, setChat] = useState(false); const [popup, setPopup] = useState(false);
  const msgs: string[] = [...new Set([
    "প্রিপেইড অর্ডারে ৫% ছাড় — 5% off prepaid orders · Free shipping over ৳2,500",
    ...(Array.isArray(s.settings.announcement) ? s.settings.announcement : [s.settings.announcement])
      .map((m: any) => typeof m === "string" ? m : m?.text || m?.title || "").filter(Boolean),
    "সারা দেশে ক্যাশ অন ডেলিভারি — cash on delivery in all 64 districts",
  ])];
  useEffect(() => { const id = setInterval(() => setMsg((m) => m + 1), 4200); return () => clearInterval(id); }, []);
  useEffect(() => {
    if (document.cookie.includes("harvest_popup=1") || s.settings.popup?.enabled === false) return;
    if (path?.startsWith("/admin")) return;
    const id = setTimeout(() => setPopup(true), (Number(s.settings.popup?.delay_seconds) || 6) * 1000); return () => clearTimeout(id);
  }, [s.settings.popup?.enabled, s.settings.popup?.delay_seconds, path?.startsWith("/admin")]);
  const closePopup = () => { document.cookie = "harvest_popup=1; max-age=604800; path=/"; setPopup(false); };
  const store = s.settings.store || {};
  const wa = `https://wa.me/${String(store.whatsapp || STORE.whatsapp).replace(/\D/g, "")}`;
  const hotline = store.phone || store.hotline || STORE.hotline;
  const admin = path?.startsWith("/admin");
  if (admin) return <>{children}{s.toast && <Toast />}</>;

  return (
    <>
      {/* Announcement: 36px deep green, offer left, Track Order right */}
      <div className="bg-forest text-white">
        <div className="wrap h-9 flex items-center gap-4">
          <p key={msg} className="flex-1 min-w-0 flex items-center gap-2 text-[13px] font-semibold text-[#FFB020] anim-up">
            <span className="text-sun shrink-0 hidden sm:block"><Icon d={I.bolt} size={14} fill /></span>
            <span className="truncate bn">{msgs[((msg % msgs.length) + msgs.length) % msgs.length]}</span>
          </p>
          <a href={`tel:${hotline}`} className="hidden lg:flex items-center gap-1.5 text-[13px] text-white/80 hover:text-sun shrink-0"><Icon d={I.phone} size={13} /> {hotline}</a>
          <Link href="/pages/track-your-shipment" className="flex items-center gap-1.5 text-[13px] font-semibold text-white hover:text-sun shrink-0"><Icon d={I.truck} size={16} /> Track Order</Link>
        </div>
      </div>

      <header className="bg-white">
        <div className="wrap py-2.5 flex items-center gap-4 md:gap-8">
          <button className="md:hidden text-forest" aria-label="Menu" onClick={() => setDrawer(true)}><Icon d={I.menu} /></button>
          <Logo className="w-[76px] h-[65px] md:w-[92px] md:h-[78px]" />
          <div className="hidden md:flex flex-1 justify-center"><div className="w-full max-w-[750px] flex"><SearchBox /></div></div>
          <div className="flex items-center gap-2 md:gap-4 ml-auto md:ml-0">
            <Link href="/pages/track-your-shipment" className="hidden xl:inline-flex h-12 px-[18px] items-center gap-2 rounded-lg border-2 border-forest text-forest text-[16px] font-bold hover:bg-mint">
              <Icon d={I.pin} size={19} fill /> Track Parcel</Link>
            <a href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hidden sm:grid w-[46px] h-[46px] rounded-full bg-[#25D366] text-white place-items-center hover:scale-105 transition"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.6-.3z"/></svg></a>
            <button onClick={() => s.setWishOpen(true)} aria-label="Wishlist" className="relative w-10 h-10 grid place-items-center text-gray-800 hover:text-danger">
              <Icon d={I.heart} size={26} /><b className="absolute top-0 -right-0.5 bg-[#C0392B] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center ring-2 ring-white">{s.wishlist.length}</b>
            </button>
            <button onClick={() => s.setCartOpen(true)} aria-label="Cart" className="relative w-10 h-10 grid place-items-center text-gray-800 hover:text-cta">
              <Icon d={I.cart} size={26} />
              <b className="absolute top-0 -right-0.5 bg-[#C0392B] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center ring-2 ring-white">{s.count}</b>
            </button>
            {s.user
              ? <Link href="/account" aria-label="Account" className="w-[46px] h-[46px] rounded-full bg-forest text-sun grid place-items-center font-bold">{(s.user.name || "H")[0]}</Link>
              : <button onClick={() => s.setAuthOpen(true)} aria-label="Log in" className="w-[46px] h-[46px] rounded-full bg-forest text-white grid place-items-center hover:bg-cta"><Icon d={I.user} size={22} /></button>}
          </div>
        </div>
        <div className="md:hidden px-4 pb-3"><SearchBox /></div>
        {/* Flat green nav, yellow active, wraps on tablet — never clipped */}
        <nav className="bg-forest text-white hidden md:block">
          <div className="wrap flex flex-wrap items-center gap-x-5 lg:gap-x-6 xl:gap-x-7">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}
                className={`h-[46px] inline-flex items-center text-[14.5px] font-semibold whitespace-nowrap relative ${path === n.href ? "text-sun" : "text-white/92 hover:text-sun"}`}>
                {n.name}
                {path === n.href && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-sun rounded-t" />}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <main className="min-h-[60vh] pb-16 lg:pb-0">{children}</main>
      <Footer store={store} wa={wa} cols={cols} />

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[70]"><div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-[84%] max-w-xs bg-cream p-5 overflow-auto anim-l">
            <div className="flex justify-between items-center mb-6"><Logo /><button onClick={() => setDrawer(false)}><Icon d={I.x} /></button></div>
            {[...NAV, { name: "All Products", href: "/collections" }, { name: "Blog", href: "/blogs/news" }, { name: "Track Parcel", href: "/pages/track-your-shipment" }, { name: "About Us", href: "/pages/about-us" }, { name: "Contact", href: "/pages/contact" }].map((n: any) => (
              <Link key={n.href + n.name} href={n.href} onClick={() => setDrawer(false)} className="block py-3 border-b border-[#eee2c8] font-bold text-forest">{n.name}</Link>
            ))}
          </aside></div>
      )}

      {/* Floating: black square cart bottom-left, purple chat bottom-right */}
      <button onClick={() => s.setCartOpen(true)} aria-label="Open cart"
        className="hidden lg:grid fixed z-40 left-4 bottom-6 w-14 h-14 bg-black text-white rounded-xl place-items-center shadow-2xl hover:scale-105 transition">
        <span className="relative"><Icon d={I.cart} size={23} />
          {s.count > 0 && <b className="absolute -top-2.5 -right-3 bg-save text-[10px] min-w-5 h-5 px-1 rounded-full grid place-items-center">{s.count}</b>}</span>
      </button>
      {s.settings.chat?.enabled !== false && <div className="fixed z-40 right-3 lg:right-4 bottom-[150px] lg:bottom-6 flex flex-col items-end gap-3">
        {chat && <ChatPanel wa={wa} store={store} close={() => setChat(false)} />}
        <div className="flex items-center gap-2">
          <button onClick={() => setChat(!chat)} className={`${path?.startsWith("/products/") ? "hidden" : "hidden lg:inline-flex"} h-11 px-5 bg-chat text-white rounded-full items-center shadow-2xl font-semibold text-sm hover:brightness-110`}>Chat with us</button>
          <button onClick={() => setChat(!chat)} aria-label="Chat with us" className="w-12 h-12 lg:w-14 lg:h-14 bg-chat text-white rounded-full grid place-items-center shadow-2xl hover:scale-105 transition">
            <Icon d={chat ? I.x : I.chat} size={22} /></button>
        </div>
      </div>}

      {/* Mobile bottom bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#eee2c8] grid grid-cols-5 text-[10px] font-bold text-forest">
        {([["Home", I.home, () => location.assign("/")], ["Shop", I.search, () => location.assign("/collections")],
           ["Wishlist", I.heart, () => s.setWishOpen(true)], ["Cart", I.cart, () => s.setCartOpen(true)],
           ["Account", I.user, () => s.user ? location.assign("/account") : s.setAuthOpen(true)]] as any[]).map(([l, d, fn]) => (
          <button key={l} onClick={fn} className="py-2.5 flex flex-col items-center gap-1 relative"><Icon d={d} size={20} />{l}
            {l === "Cart" && s.count > 0 && <b className="absolute top-1 right-[22%] bg-save text-white text-[9px] w-4 h-4 rounded-full grid place-items-center">{s.count}</b>}</button>
        ))}
      </nav>

      {popup && <LeadPopup data={s.settings.popup} close={closePopup} />}
      <CartDrawer /><WishlistDrawer /><CheckoutModal /><AuthModal />
      {s.toast && <Toast />}
    </>
  );
}

const Toast = () => { const s = useStore(); return <div className="fixed z-[100] bottom-24 left-1/2 -translate-x-1/2 bg-[#14201a] text-white text-sm font-semibold px-5 py-3 rounded-full shadow-2xl anim-pop flex gap-2 items-center"><span className="text-sun"><Icon d={I.check} size={16} /></span>{s.toast}</div>; };

function ChatPanel({ wa, store, close }: any) {
  const [msgs, setMsgs] = useState([{ from: "us", text: "Assalamu alaikum! Ask us about a product, delivery or your order — we reply 10 AM to 9 PM." }]);
  const [text, setText] = useState("");
  const send = async () => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text }, { from: "us", text: "Thank you! For the fastest reply, tap WhatsApp below — or leave your number and we will call you back." }]);
    api("/contact", { method: "POST", body: JSON.stringify({ name: "Chat visitor", subject: "Website chat", message: text }) });
    setText("");
  };
  return (
    <div className="w-[320px] max-w-[86vw] bg-white rounded-3xl shadow-2xl overflow-hidden anim-pop">
      <div className="bg-chat text-white p-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-white/20 grid place-items-center"><Icon d={I.leaf} /></span>
        <div className="flex-1"><p className="font-extrabold text-sm">Harvest support</p><p className="text-xs text-white/75">● Online · typically replies fast</p></div>
        <button onClick={close}><Icon d={I.x} size={18} /></button>
      </div>
      <div className="p-4 space-y-2.5 max-h-64 overflow-auto bg-cream">
        {msgs.map((m, i) => <p key={i} className={`text-sm p-3 rounded-2xl max-w-[85%] ${m.from === "me" ? "bg-chat text-white ml-auto rounded-br-md" : "bg-white text-gray-700 rounded-bl-md shadow-sm"}`}>{m.text}</p>)}
      </div>
      <div className="p-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type a message…" className="input !rounded-full" />
        <button onClick={send} className="btn bg-chat text-white px-4 shrink-0">Send</button>
      </div>
      <div className="px-3 pb-3 grid grid-cols-2 gap-2">
        <a href={wa} target="_blank" rel="noreferrer" className="btn bg-cta text-white text-center py-2.5 text-sm">WhatsApp</a>
        <a href={`tel:${store.phone || store.hotline || STORE.hotline}`} className="btn border-2 border-forest text-forest text-center py-2 text-sm">Call us</a>
      </div>
    </div>
  );
}

function LeadPopup({ data, close }: any) {
  const [phone, setPhone] = useState(""); const [done, setDone] = useState(false); const [err, setErr] = useState("");
  const submit = async () => {
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) { setErr("Enter a valid Bangladeshi mobile number."); return; }
    const r = await apiResult("/leads", { method: "POST", body: JSON.stringify({ phone, source: "popup" }) });
    if (!r.ok) { setErr("Could not save that. Please try again."); return; }
    setDone(true);
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/55" onClick={close} />
      <div className="relative bg-[#EAF3FF] rounded-[26px] max-w-md w-full p-8 text-center anim-pop overflow-hidden">
        <button onClick={close} className="absolute top-4 right-4 w-9 h-9 bg-white rounded-full grid place-items-center"><Icon d={I.x} size={17} /></button>
        <div className="w-16 h-16 mx-auto rounded-full bg-sun grid place-items-center text-pine"><Icon d={I.leaf} size={30} /></div>
        <h2 className="text-2xl font-extrabold text-forest mt-4">{data?.title || "Get 10% off your first order"}</h2>
        <p className="text-gray-600 text-sm mt-2">{data?.body || "Leave your mobile number and we will send a welcome code."}</p>
        {done ? (
          <div className="mt-6"><p className="bg-white border-2 border-dashed border-cta rounded-xl py-4 font-extrabold text-forest tracking-widest">{data?.coupon || "WELCOME10"}</p>
            <button onClick={close} className="btn bg-cta text-white w-full py-3 mt-4">Start shopping</button></div>
        ) : (<>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="input mt-6 text-center !py-3.5" inputMode="tel" />
          {err && <p className="text-danger text-xs mt-2">{err}</p>}
          <button onClick={submit} className="btn bg-forest text-white w-full py-3.5 mt-3">Send my code</button>
          <button onClick={close} className="text-xs text-gray-500 underline mt-3">No thanks</button>
        </>)}
      </div>
    </div>
  );
}

function Footer({ store, wa, cols }: any) {
  const [cookies, setCookies] = useState(false);
  const col = "space-y-2.5 text-sm text-white/78";
  const link = "block hover:text-sun transition";
  const h3 = "text-[17px] font-bold text-sun mb-4";
  const hotline = store.phone || store.hotline || STORE.hotline;
  return (
    <footer className="bg-forest text-white relative overflow-hidden">
      {/* watermark: field rows + oversized wordmark, as on the reference */}
      <svg className="absolute -bottom-6 right-0 opacity-[.08] pointer-events-none" width="560" height="340" viewBox="0 0 560 340" aria-hidden>
        {[...Array(12)].map((_, i) => <path key={i} d={`M${16 + i * 48} 340 q14 -140 46 -196 q7 104 -12 196z`} fill="#FFF6E3" />)}
        <circle cx="486" cy="58" r="38" fill="#FFC61A" />
      </svg>
      <p aria-hidden className="absolute -bottom-7 left-0 text-[150px] leading-none font-extrabold tracking-tight text-white/[.045] pointer-events-none select-none hidden lg:block">HARVEST</p>
      <div className="wrap pt-14 pb-16 grid sm:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_.8fr_.9fr_1.15fr] gap-10 relative">
        <div>
          <Logo />
          <p className="text-sm text-white/72 leading-relaxed mt-4 max-w-xs">খাঁটি খাবার, সরাসরি কৃষকের কাছ থেকে। Pantry food sourced from Bangladeshi farms, lab tested lot by lot, delivered to all 64 districts.</p>
          <ul className="text-sm text-white/85 mt-5 space-y-2.5">
            <li className="flex gap-2.5"><span className="text-sun shrink-0 mt-0.5"><Icon d={I.pin} size={16} /></span>{store.address || STORE.address}</li>
            <li className="flex gap-2.5"><span className="text-sun shrink-0"><Icon d={I.phone} size={16} /></span><a href={`tel:${hotline}`} className="hover:text-sun font-semibold">{hotline}</a><span className="text-white/50">10 AM – 9 PM</span></li>
            <li className="flex gap-2.5"><span className="text-sun shrink-0"><Icon d={I.chat} size={16} /></span><a href={wa} target="_blank" rel="noreferrer" className="hover:text-sun">WhatsApp · {store.whatsapp || STORE.whatsapp}</a></li>
            <li className="pl-[26px]"><a href={`mailto:${store.email || STORE.email}`} className="hover:text-sun">{store.email || STORE.email}</a></li>
          </ul>
        </div>
        <div><h3 className={h3}>Shop</h3><div className={col}>
          {cols.filter((c: any) => c.in_nav).slice(0, 7).map((c: any) => <Link key={c.slug} className={link} href={`/collections/${c.slug}`}>{c.name}</Link>)}
          <Link className={`${link} text-sun font-semibold`} href="/collections">All Products →</Link>
        </div></div>
        <div><h3 className={h3}>Company</h3><div className={col}>
          <Link className={link} href="/pages/about-us">About Us</Link>
          <Link className={link} href="/pages/corporate-deal">Corporate Deal</Link>
          <Link className={link} href="/pages/career">Career</Link>
          <Link className={link} href="/pages/lab-test-report">Lab Test Reports</Link>
          <Link className={link} href="/blogs/news">Blog</Link>
        </div></div>
        <div><h3 className={h3}>Customer Care</h3><div className={col}>
          <Link className={link} href="/pages/track-your-shipment">Track Your Shipment</Link>
          <Link className={link} href="/pages/return-refund-policy">Return & Refund Policy</Link>
          <Link className={link} href="/pages/terms-conditions">Terms & Conditions</Link>
          <Link className={link} href="/pages/privacy-policy">Privacy Policy</Link>
          <Link className={link} href="/pages/contact">Contact Us</Link>
        </div></div>
        <div>
          <div className="bg-black border border-white/18 rounded-2xl p-5">
            <p className="text-[11px] font-bold uppercase tracking-[.18em] text-sun">Purity Promise</p>
            <p className="text-sm text-white/82 mt-2.5 leading-relaxed">Every lot tested before it is packed. If it is not pure, it does not ship — and the reports stay public.</p>
            <div className="grid grid-cols-4 gap-2 mt-5">
              {([[I.shield, "Lab Tested"], [I.leaf, "Farm Sourced"], [I.truck, "64 Districts"], [I.check, "COD Available"]] as any[]).map(([d, l]) => (
                <div key={l} className="text-center"><span className="text-sun grid place-items-center"><Icon d={d} size={23} /></span>
                  <p className="text-[9.5px] font-semibold text-white/65 leading-tight mt-1.5">{l}</p></div>
              ))}
            </div>
            <Link href="/pages/lab-test-report" className="btn inline-block bg-sun text-pine px-5 py-2.5 text-[13px] font-bold mt-5">View Lab Reports</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/12 relative bg-pine/60">
        <div className="wrap py-5 flex flex-wrap gap-3 items-center justify-between text-xs text-white/58">
          <p>© {new Date().getFullYear()} Harvest Food Service. All rights reserved.</p>
          <p className="hidden md:block font-medium text-white/70">Cash on Delivery · bKash · Free shipping over ৳2,500</p>
          <button onClick={() => setCookies(true)} className="hover:text-sun underline underline-offset-2">Cookie Preferences</button>
        </div>
      </div>
      {cookies && (

        <div className="fixed inset-0 z-[90] grid place-items-center p-4"><div className="absolute inset-0 bg-black/55" onClick={() => setCookies(false)} />
          <div className="relative bg-white text-gray-700 rounded-3xl max-w-sm w-full p-6 anim-pop">
            <h3 className="font-extrabold text-forest text-lg">Cookie preferences</h3>
            <p className="text-sm mt-2">We use essential cookies for your cart and wishlist, and one cookie so the welcome popup does not nag you.</p>
            {[["Essential (always on)", true, true], ["Popup suppression", true, false], ["Analytics", false, false]].map(([l, v, dis]: any) => (
              <label key={l} className="flex justify-between items-center py-3 border-b border-gray-100 text-sm font-semibold">{l}
                <input type="checkbox" defaultChecked={v} disabled={dis} className="w-5 h-5 accent-[#149A4A]" /></label>
            ))}
            <button onClick={() => setCookies(false)} className="btn bg-forest text-white w-full py-3 mt-5">Save preferences</button>
          </div></div>
      )}
    </footer>
  );
}
