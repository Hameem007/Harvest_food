"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DISTRICTS, api, apiResult, tk } from "@/lib/api";
import { FALLBACK_PRODUCTS } from "@/data/fallback";
import { fetchQuote, useStore } from "@/context/store";
import { Countdown, I, Icon, Logo, ProductImage, Stepper } from "./ui";

const Overlay = ({ close, children }: any) => (
  <div className="fixed inset-0 z-[70]"><div className="absolute inset-0 bg-black/55" onClick={close} />{children}</div>
);

export function GiftProgress({ quote }: any) {
  if (!quote) return null;
  const gifts = quote.gifts || []; const pct = quote.gift_progress_percent ?? 0;
  /* Milestones sit evenly along the bar (2500/3000/3500 would bunch at the
     right); the fill is interpolated between tiers to match them. */
  const at = (i: number) => gifts.length < 2 ? 100 : 8 + (i / (gifts.length - 1)) * 84;
  const fill = (() => {
    const v = quote.subtotal ?? 0; let prev = 0, prevAt = 0;
    for (let i = 0; i < gifts.length; i++) {
      if (v < gifts[i].threshold) return prevAt + (at(i) - prevAt) * ((v - prev) / Math.max(1, gifts[i].threshold - prev));
      prev = gifts[i].threshold; prevAt = at(i);
    }
    return 100;
  })();
  return (
    <div className="bg-cream border border-[#F0E2C4] rounded-2xl p-5">
      <div className="flex justify-between items-baseline">
        <p className="font-extrabold text-forest text-sm">Available Offers ({gifts.length})</p>
        <p className="text-xs font-extrabold text-cta">{pct}% complete</p>
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {quote.next_gift ? <>Add <b className="text-save">{tk(quote.next_gift.threshold - quote.subtotal)}</b> more for {quote.next_gift.label}.</> : "All gifts unlocked — nicely done."} Gifts are added automatically.
      </p>
      <div className="relative h-2.5 bg-[#EADFC6] rounded-full mt-6 mb-2 mx-1">
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-bright to-cta rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(0, fill))}%` }} />
        {gifts.map((g: any, i: number) => (
          <span key={g.threshold} style={{ left: `calc(${at(i)}% - 15px)` }}
            className={`absolute -top-[9px] w-[30px] h-[30px] rounded-full grid place-items-center border-2 shadow-sm ${g.unlocked ? "bg-cta text-white border-cta" : "bg-white text-gray-400 border-[#e2d5b8]"}`}>
            <Icon d={g.unlocked ? I.check : I.lock} size={13} /></span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        {gifts.map((g: any) => (
          <div key={g.threshold} className={`text-center rounded-xl px-1.5 py-2 ${g.unlocked ? "bg-cta/10 text-forest" : "text-gray-400"}`}>
            <p className="text-[11px] font-extrabold leading-tight">{g.label}</p>
            <p className="text-[11px] mt-0.5">{tk(g.threshold)}{g.unlocked ? " ✓" : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CartDrawer() {
  const s = useStore(); const [quote, setQuote] = useState<any>(null);
  useEffect(() => { if (!s.cartOpen) return; let live = true; fetchQuote(s.cart, { settings: s.settings }).then((q) => live && setQuote(q)); return () => { live = false; }; }, [s.cartOpen, s.cart, s.settings]);
  if (!s.cartOpen) return null;
  const suggested = (quote?.suggested?.length ? quote.suggested
    : FALLBACK_PRODUCTS.filter((p) => p.in_stock && !s.cart.some((l) => l.product.slug === p.slug)).slice(0, 3)).slice(0, 3);
  const giftLines = (quote?.lines || []).filter((l: any) => l.is_gift || l.gift || l.price === 0);
  return (
    <Overlay close={() => s.setCartOpen(false)}>
      <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-[480px] bg-white flex flex-col anim-r shadow-2xl">
        <div className="p-5 border-b border-line flex items-center gap-3">
          <h2 className="flex-1"><span className="text-[19px] font-extrabold tracking-[.22em] text-gray-900">CART</span>
            {s.count > 0 && <span className="text-sm text-gray-400 font-semibold ml-2.5">{`${s.count} item${s.count > 1 ? "s" : ""} · ${tk(s.subtotal)}`}</span>}</h2>
          <button onClick={() => s.setCartOpen(false)} className="w-9 h-9 bg-cream rounded-full grid place-items-center"><Icon d={I.x} size={17} /></button>
        </div>
        {!s.cart.length ? (
          <div className="flex-1 grid place-items-center p-8 text-center"><div>
            <div className="w-20 h-20 mx-auto rounded-full bg-mist grid place-items-center text-forest"><Icon d={I.cart} size={32} /></div>
            <h3 className="font-extrabold text-forest text-lg mt-4">Your cart is empty</h3>
            <p className="text-sm text-gray-500 mt-1">Free shipping starts at ৳2,500 — with gifts after that.</p>
            <Link href="/collections" onClick={() => s.setCartOpen(false)} className="btn inline-block bg-cta text-white px-7 py-3 mt-5">Continue shopping</Link>
          </div></div>
        ) : (<>
          <div className="flex-1 overflow-auto p-5 space-y-4">
            {s.reservedUntil > Date.now() && (
              <div className="flex items-center gap-3 bg-forest text-white rounded-xl px-4 py-3 -mx-1">
                <span className="text-sun"><Icon d={I.lock} size={17} /></span>
                <p className="text-[13px] font-semibold flex-1 bn">আপনার পণ্য সংরক্ষিত আছে <span className="text-white/65 font-medium">· items reserved for</span></p>
                <Countdown to={s.reservedUntil} compact />
              </div>
            )}
            <GiftProgress quote={quote} />
            {s.cart.map(({ product: p, qty }) => (
              <div key={p.slug} className="flex gap-3.5">
                <Link href={`/products/${p.slug}`} onClick={() => s.setCartOpen(false)} className="w-20 h-20 rounded-2xl overflow-hidden shrink-0"><ProductImage p={p} /></Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-save">{p.category?.name}</p>
                  <Link href={`/products/${p.slug}`} onClick={() => s.setCartOpen(false)} className="font-bold text-forest text-sm line-clamp-2">{p.title}</Link>
                  <div className="flex items-center justify-between mt-2">
                    <Stepper small qty={qty} set={(q: number) => s.setQty(p.slug, q)} />
                    <p className="font-extrabold text-forest">{tk(p.price * qty)}</p>
                  </div>
                </div>
                <button aria-label="Remove" onClick={() => s.remove(p.slug)} className="text-gray-300 hover:text-danger h-fit"><Icon d={I.trash} size={17} /></button>
              </div>
            ))}
            {giftLines.map((l: any, i: number) => (
              <div key={i} className="flex gap-3.5 items-center bg-cta/[.07] border border-cta/25 rounded-2xl p-3">
                <span className="w-11 h-11 rounded-xl bg-cta text-white grid place-items-center"><Icon d={I.check} /></span>
                <div className="flex-1"><p className="text-[10px] font-extrabold uppercase tracking-wider text-cta">Free gift</p>
                  <p className="font-bold text-forest text-sm">{l.title || l.label}</p></div>
                <p className="font-extrabold text-cta">{tk(0)}</p>
              </div>
            ))}
            <div>
              <h3 className="font-extrabold text-forest mt-2 mb-3">You may also need</h3>
              <div className="space-y-3">{suggested.map((p: any) => (
                <div key={p.slug} className="flex items-center gap-3">
                  <span className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><ProductImage p={p} /></span>
                  <div className="flex-1 min-w-0"><p className="font-bold text-forest text-sm line-clamp-1">{p.title}</p><p className="text-sm font-extrabold text-cta">{tk(p.price)}</p></div>
                  <button onClick={() => s.add(p, 1, false)} className="btn border-2 border-forest text-forest px-4 py-2 text-xs">Add</button>
                </div>))}</div>
            </div>
          </div>
          <div className="border-t border-line p-5 space-y-2 bg-cream/60">
            <p className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><b className="text-forest">{tk(quote?.subtotal ?? s.subtotal)}</b></p>
            <p className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span>
              <b className={quote?.free_shipping ? "text-cta" : "text-forest"}>{quote?.free_shipping ? "FREE" : "Calculated at checkout"}</b></p>
            <p className="flex justify-between text-lg pt-1"><span className="font-extrabold text-forest">Total</span><b className="text-forest">{tk(quote?.subtotal ?? s.subtotal)}</b></p>
            <button onClick={() => { s.setCartOpen(false); s.setCheckoutOpen(true); }} className="btn w-full bg-black text-white h-[52px] text-[15px] font-bold !rounded-lg flex items-center justify-center gap-2"><Icon d={I.lock} size={16} /> Checkout · {tk(quote?.subtotal ?? s.subtotal)} →</button>
            <p className="text-center text-[11px] text-gray-400">Cash on delivery · bKash prepay saves {s.settings.prepaid_discount_percent ?? 5}%</p>
          </div>
        </>)}
      </aside>
    </Overlay>
  );
}

export function WishlistDrawer() {
  const s = useStore(); const [grid, setGrid] = useState(false); const [notify, setNotify] = useState("");
  if (!s.wishOpen) return null;
  const like = FALLBACK_PRODUCTS.filter((p) => p.in_stock && !s.wishlist.some((w) => w.slug === p.slug)).slice(0, 3);
  const share = async () => {
    const url = `${location.origin}/account/wishlist?items=${s.wishlist.map((w) => w.slug).join(",")}`;
    try { await navigator.clipboard.writeText(url); s.say("Wishlist link copied"); } catch { s.say(url); }
  };
  return (
    <Overlay close={() => s.setWishOpen(false)}>
      <aside className="absolute left-0 top-0 bottom-0 w-full sm:w-[440px] bg-cream flex flex-col anim-l shadow-2xl">
        <div className="p-5 border-b border-line flex items-center gap-3">
          <h2 className="text-xl font-extrabold text-forest flex-1">Wishlist <span className="text-sm text-gray-400">({s.wishlist.length})</span></h2>
          <div className="flex bg-white rounded-full p-1 text-xs font-bold">
            {[["List", false], ["Grid", true]].map(([l, v]: any) => <button key={l} onClick={() => setGrid(v)} className={`px-3 py-1.5 rounded-full ${grid === v ? "bg-forest text-white" : "text-gray-500"}`}>{l}</button>)}
          </div>
          <button onClick={() => s.setWishOpen(false)} className="w-9 h-9 bg-white rounded-full grid place-items-center"><Icon d={I.x} size={17} /></button>
        </div>
        <div className="flex-1 overflow-auto p-5">
          {!s.wishlist.length ? <div className="text-center py-14">
            <div className="w-20 h-20 mx-auto rounded-full bg-white grid place-items-center text-danger"><Icon d={I.heart} size={32} /></div>
            <h3 className="font-extrabold text-forest text-lg mt-4">Nothing saved yet</h3>
            <p className="text-sm text-gray-500 mt-1">Tap the heart on any product — no account needed.</p></div>
          : <div className={grid ? "grid grid-cols-2 gap-3" : "space-y-3"}>
            {s.wishlist.map((p) => {
              const out = p.in_stock === false || p.stock === 0;
              return (
                <div key={p.slug} className={`bg-white rounded-2xl p-3 ${grid ? "" : "flex gap-3.5"}`}>
                  <Link href={`/products/${p.slug}`} onClick={() => s.setWishOpen(false)} className={`${grid ? "block aspect-square mb-3" : "w-20 h-20 shrink-0"} rounded-xl overflow-hidden`}><ProductImage p={p} /></Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${p.slug}`} onClick={() => s.setWishOpen(false)} className="font-bold text-forest text-sm line-clamp-2">{p.title}</Link>
                    <p className="font-extrabold text-cta text-sm mt-1">{tk(p.price)} {out && <span className="text-danger text-xs">· Sold out</span>}</p>
                    {out
                      ? notify === p.slug
                        ? <NotifyForm slug={p.slug} done={() => { setNotify(""); s.say("We will notify you when it is back"); }} />
                        : <button onClick={() => setNotify(p.slug)} className="btn w-full border-2 border-save text-save py-2 text-xs mt-2">Notify me</button>
                      : <button onClick={() => { s.add(p, 1, false); s.say("Added to cart"); }} className="btn w-full bg-black text-white py-2.5 text-xs mt-2">Add to cart</button>}
                  </div>
                  <button aria-label="Remove" onClick={() => s.toggleWish(p)} className="text-gray-300 hover:text-danger h-fit"><Icon d={I.trash} size={16} /></button>
                </div>
              );
            })}
          </div>}
          <h3 className="font-extrabold text-forest mt-8 mb-3">You Might Also Like</h3>
          <div className="space-y-3">{like.map((p) => (
            <div key={p.slug} className="flex items-center gap-3 bg-white rounded-2xl p-2.5">
              <span className="w-12 h-12 rounded-lg overflow-hidden"><ProductImage p={p} /></span>
              <div className="flex-1 min-w-0"><p className="font-bold text-forest text-sm line-clamp-1">{p.title}</p><p className="text-xs font-extrabold text-cta">{tk(p.price)}</p></div>
              <button onClick={() => s.toggleWish(p)} className="text-danger px-2"><Icon d={I.heart} size={18} /></button>
            </div>))}</div>
        </div>
        {!!s.wishlist.length && <div className="p-5 border-t border-line">
          <p className="text-[11px] font-extrabold tracking-widest text-gray-400 mb-2">SHARE WISHLIST</p>
          <div className="flex gap-2">
            <button onClick={share} className="btn flex-1 bg-forest text-white py-3 text-sm">Copy link</button>
            <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("My Harvest wishlist: " + s.wishlist.map((w) => w.title).join(", "))}`} className="btn flex-1 bg-cta text-white py-3 text-sm text-center">WhatsApp</a>
            <a target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof location !== "undefined" ? location.origin : "")}`} className="btn flex-1 bg-[#1877F2] text-white py-3 text-sm text-center">Facebook</a>
          </div></div>}
      </aside>
    </Overlay>
  );
}

export function NotifyForm({ slug, done }: any) {
  const { say } = useStore(); const [v, setV] = useState("");
  return (
    <form className="flex gap-1.5 mt-2" onSubmit={async (e) => { e.preventDefault(); await apiResult("/notify", { method: "POST", body: JSON.stringify({ slug, ...(v.includes("@") ? { email: v } : { phone: v }) }) }).then((r) => r.ok ? (setV(""), done?.()) : say("Could not save that. Please try again.")); }}>
      <input required value={v} onChange={(e) => setV(e.target.value)} placeholder="Mobile or email" className="input !py-2 !text-xs" />
      <button className="btn bg-save text-white px-3 text-xs shrink-0">Notify</button>
    </form>
  );
}

const BN: any = {
  en: { title: "Checkout", name: "Full name", mobile: "Mobile number", address: "Full address (House/Road, Area, Thana)", district: "District", note: "Order note (optional)", subtotal: "Subtotal", shipping: "Shipping", total: "Total", cod: "Cash on Delivery", bkash: "bKash (full prepayment)", confirm: "Confirm order", pay: "Pay with bKash", coupon: "Discount code", apply: "Apply", prepaid: "Prepaid discount", inside: "Inside Dhaka", outside: "Outside Dhaka", free: "FREE", summary: "Order summary", trxid: "bKash Transaction ID (TrxID)" },
  bn: { title: "চেকআউট", name: "পুরো নাম", mobile: "মোবাইল নম্বর", address: "সম্পূর্ণ ঠিকানা (বাসা/রোড, এলাকা, থানা)", district: "জেলা", note: "অর্ডার নোট (ঐচ্ছিক)", subtotal: "সাবটোটাল", shipping: "ডেলিভারি চার্জ", total: "সর্বমোট", cod: "ক্যাশ অন ডেলিভারি", bkash: "বিকাশ (সম্পূর্ণ অগ্রিম)", confirm: "অর্ডার নিশ্চিত করুন", pay: "বিকাশে পেমেন্ট করুন", coupon: "ডিসকাউন্ট কোড", apply: "প্রয়োগ", prepaid: "অগ্রিম পেমেন্ট ছাড়", inside: "ঢাকার ভিতরে", outside: "ঢাকার বাইরে", free: "ফ্রি", summary: "অর্ডারের বিবরণ", trxid: "বিকাশ ট্রান্সাকশন আইডি (TrxID)" },
};

export function CheckoutModal() {
  const s = useStore(); const router = useRouter();
  const [lang, setLang] = useState("en"); const t = BN[lang];
  const [f, setF] = useState({ name: "", mobile: "", address: "", district: "Dhaka", note: "", trxid: "" });
  const [payment, setPayment] = useState("cod"); const [coupon, setCoupon] = useState(""); const [applied, setApplied] = useState("");
  const [quote, setQuote] = useState<any>(null); const [districts, setDistricts] = useState<any[]>(DISTRICTS);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [dq, setDq] = useState(""); const [dOpen, setDOpen] = useState(false);
  useEffect(() => { if (s.checkoutOpen) api("/districts").then((d) => Array.isArray(d) && d.length && setDistricts(d)); }, [s.checkoutOpen]);
  useEffect(() => {
    if (!s.checkoutOpen) return; let live = true;
    fetchQuote(s.cart, { district: f.district, coupon: applied, payment, settings: s.settings }).then((q) => live && setQuote(q));
    return () => { live = false; };
  }, [s.checkoutOpen, s.cart, f.district, applied, payment, s.settings]);
  const pay = s.settings.payments || {}; const bk = pay.bkash || {};
  const codOn = pay.cod?.enabled !== false; const bkOn = bk.enabled !== false && bk.configured !== false; const onlineOn = !!(pay.online?.enabled && pay.online?.configured);
  useEffect(() => {
    const on = [codOn && "cod", bkOn && "bkash", onlineOn && "online"].filter(Boolean) as string[];
    if (on.length && !on.includes(payment)) setPayment(on[0]);
  }, [codOn, bkOn, onlineOn, payment]);
  if (!s.checkoutOpen) return null;
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const submit = async () => {
    setErr("");
    if (!f.name.trim() || !f.address.trim()) return setErr("Please fill in your name and full address.");
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(f.mobile.replace(/[\s-]/g, ""))) return setErr("Enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
    if (payment === "bkash" && bk.mode !== "api" && !f.trxid.trim()) return setErr("Enter the bKash TrxID after sending the payment.");
    setBusy(true);
    const r = await apiResult("/orders", { method: "POST", body: JSON.stringify({
      name: f.name, mobile: f.mobile, address: f.address, district: f.district, note: f.note || undefined,
      items: s.cart.map((l) => ({ slug: l.product.slug, qty: l.qty })), payment_method: payment,
      bkash_trxid: payment === "bkash" ? f.trxid.trim() : undefined, coupon: applied || undefined }) });
    setBusy(false);
    if (!r.ok) return setErr(typeof r.error === "string" ? r.error : "Order could not be placed.");
    sessionStorage.setItem("harvest_last_order", JSON.stringify({ ...r.data, name: f.name, mobile: f.mobile, district: f.district, payment }));
    s.clearCart(); s.setCheckoutOpen(false); setApplied(""); setCoupon(""); setF((x) => ({ ...x, note: "", trxid: "" }));
    router.push(`/order-confirmation/${r.data.order_number}`);
  };
  const row = (l: any, v: any, cls = "") => <p className={`flex justify-between text-sm ${cls}`}><span className="text-gray-500">{l}</span><b className="text-forest">{v}</b></p>;
  return (
    <Overlay close={() => s.setCheckoutOpen(false)}>
      <div className={`absolute inset-x-0 bottom-0 top-6 sm:inset-6 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-[980px] bg-cream rounded-t-[26px] sm:rounded-[26px] flex flex-col overflow-hidden anim-pop ${lang === "bn" ? "bn" : ""}`}>
        <div className="bg-forest text-white px-5 md:px-8 py-4 flex items-center gap-4 shrink-0">
          <h2 className="text-xl font-extrabold flex-1">{t.title} <span className="text-white/60 text-xs font-bold ml-1">Guest checkout · no account needed</span></h2>
          <div className="flex bg-white/15 rounded-full p-1 text-xs font-extrabold">
            {[["EN", "en"], ["বাংলা", "bn"]].map(([l, v]) => <button key={v} onClick={() => setLang(v)} className={`px-3.5 py-1.5 rounded-full ${lang === v ? "bg-sun text-pine" : "text-white"}`}>{l}</button>)}
          </div>
          <button onClick={() => s.setCheckoutOpen(false)} className="w-9 h-9 bg-white/15 rounded-full grid place-items-center"><Icon d={I.x} size={17} /></button>
        </div>
        {!s.cart.length ? <div className="flex-1 grid place-items-center p-10 text-center"><div>
            <h3 className="font-extrabold text-forest text-lg">Your cart is empty</h3>
            <button onClick={() => s.setCheckoutOpen(false)} className="btn bg-cta text-white px-7 py-3 mt-4">Continue shopping</button></div></div>
        : (<>
          <div className="flex-1 overflow-auto grid lg:grid-cols-[1.15fr_1fr] gap-0">
            <div className="p-5 md:p-8 space-y-4">
              {([[t.name, "name", "e.g. Rahima Khatun"], [t.mobile, "mobile", "01XXXXXXXXX"], [t.address, "address", "House 12, Road 5, Mirpur 10, Mirpur"]] as any[]).map(([l, k, ph]) => (
                <label key={k} className="block"><span className="text-sm font-bold text-forest">{l} *</span>
                  <input value={(f as any)[k]} onChange={set(k)} placeholder={ph} className="input mt-1.5 !py-3" inputMode={k === "mobile" ? "tel" : undefined} /></label>
              ))}
              <div className="relative">
                <span className="text-sm font-bold text-forest">{t.district} * <span className="text-gray-400 font-semibold">({districts.length})</span></span>
                <input value={dOpen ? dq : f.district} placeholder="Search district…" className="input mt-1.5 !py-3"
                  onFocus={() => { setDOpen(true); setDq(""); }} onBlur={() => setTimeout(() => setDOpen(false), 180)} onChange={(e) => setDq(e.target.value)} />
                {dOpen && <div className="absolute z-20 top-full mt-1 inset-x-0 bg-white rounded-2xl shadow-2xl border border-line max-h-60 overflow-auto">
                  {districts.filter((d) => d.name.toLowerCase().includes(dq.toLowerCase())).map((d) => (
                    <button key={d.name} onClick={() => { setF({ ...f, district: d.name }); setDOpen(false); }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-cream flex justify-between">
                      <b className="text-forest">{d.name}</b><span className="text-xs text-gray-400">{d.zone === "inside_dhaka" ? `${t.inside} ${tk(s.settings.delivery?.inside_dhaka ?? 70)}` : `${t.outside} ${tk(s.settings.delivery?.outside_dhaka ?? 130)}`}</span>
                    </button>))}
                  {!districts.some((d) => d.name.toLowerCase().includes(dq.toLowerCase())) && <p className="p-4 text-sm text-gray-400">No district matches.</p>}
                </div>}
              </div>
              <label className="block"><span className="text-sm font-bold text-forest">{t.note}</span>
                <textarea value={f.note} onChange={set("note")} rows={2} className="input mt-1.5" placeholder="Call before delivery, gate instructions…" /></label>

              <div className="space-y-2.5 pt-2">
                <p className="text-sm font-extrabold text-forest">Payment</p>
                {codOn && (
                  <label className={`flex gap-3 items-start bg-white rounded-2xl p-4 border-2 cursor-pointer ${payment === "cod" ? "border-cta" : "border-transparent"}`}>
                    <input type="radio" checked={payment === "cod"} onChange={() => setPayment("cod")} className="mt-1 accent-[#149A4A]" />
                    <span><b className="text-forest text-sm">{t.cod}</b><span className="block text-xs text-gray-500 mt-0.5">Pay in cash when your parcel arrives.</span></span>
                  </label>)}
                {bkOn && (
                  <label className={`block bg-white rounded-2xl p-4 border-2 cursor-pointer ${payment === "bkash" ? "border-[#E2136E]" : "border-transparent"}`}>
                    <span className="flex gap-3 items-start">
                      <input type="radio" checked={payment === "bkash"} onChange={() => setPayment("bkash")} className="mt-1 accent-[#E2136E]" />
                      <span className="flex-1"><b className="text-forest text-sm">{t.bkash}</b>
                        <span className="ml-2 bg-cta/10 text-cta text-[11px] font-extrabold px-2 py-0.5 rounded-full">−{s.settings.prepaid_discount_percent ?? 5}% prepaid</span>
                        <span className="block text-xs text-gray-500 mt-0.5">{bk.mode !== "api" ? `Send money to ${bk.merchant_number || "our bKash number"}, then enter the TrxID.` : "You will be redirected to bKash to complete the full prepayment."}</span></span>
                      <b className="text-[#E2136E] italic">bKash</b>
                    </span>
                    {payment === "bkash" && bk.mode !== "api" && (
                      <input value={f.trxid} onChange={set("trxid")} placeholder={t.trxid} className="input mt-3" />)}
                  </label>)}
                {onlineOn && (
                  <label className={`flex gap-3 items-start bg-white rounded-2xl p-4 border-2 cursor-pointer ${payment === "online" ? "border-cta" : "border-transparent"}`}>
                    <input type="radio" checked={payment === "online"} onChange={() => setPayment("online")} className="mt-1 accent-[#149A4A]" />
                    <span><b className="text-forest text-sm">Card / online payment</b><span className="block text-xs text-gray-500 mt-0.5">Prepaid discount applies.</span></span>
                  </label>)}
              </div>
            </div>

            <div className="bg-white p-5 md:p-8 space-y-4 lg:border-l border-line">
              <h3 className="font-extrabold text-forest">{t.summary}</h3>
              {s.cart.map(({ product: p, qty }) => (
                <div key={p.slug} className="flex gap-3 items-center">
                  <span className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><ProductImage p={p} /></span>
                  <div className="flex-1 min-w-0"><p className="font-bold text-forest text-sm line-clamp-2">{p.title}</p>
                    <div className="flex items-center gap-2 mt-1"><Stepper small qty={qty} set={(q: number) => s.setQty(p.slug, q)} />
                      <button onClick={() => s.remove(p.slug)} className="text-gray-300 hover:text-danger"><Icon d={I.trash} size={15} /></button></div></div>
                  <b className="text-forest text-sm">{tk(p.price * qty)}</b>
                </div>))}
              {(quote?.lines || []).filter((l: any) => l.is_gift || l.gift || l.price === 0).map((l: any, i: number) => (
                <p key={i} className="flex justify-between text-sm bg-cta/[.07] rounded-xl px-3 py-2.5"><span className="font-bold text-forest">{l.title || l.label}</span><b className="text-cta">{t.free}</b></p>
              ))}
              <GiftProgress quote={quote} />
              <div className="flex gap-2">
                <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder={t.coupon} className="input" />
                <button disabled={!coupon.trim()} onClick={() => setApplied(coupon.trim())} className="btn bg-forest text-white px-5 shrink-0">{t.apply}</button>
              </div>
              {applied && quote && <p className={`text-xs font-bold ${quote.coupon_valid ? "text-cta" : "text-danger"}`}>
                {quote.coupon_valid ? `✓ ${applied} applied` : quote.coupon_message || `${applied} is not a valid code`}</p>}
              <div className="space-y-2 border-t border-dashed border-[#e2d5b8] pt-4">
                {row(t.subtotal, tk(quote?.subtotal))}
                {row(`${t.shipping} · ${quote?.shipping_zone === "inside_dhaka" ? t.inside : t.outside}`,
                  quote?.free_shipping ? <span className="text-cta">{t.free}</span> : tk(quote?.shipping))}
                {!!quote?.coupon_discount && row(`Coupon ${applied}`, <span className="text-cta">−{tk(quote.coupon_discount)}</span>)}
                {!!quote?.prepaid_discount && row(`${t.prepaid} (${s.settings.prepaid_discount_percent ?? 5}%)`, <span className="text-cta">−{tk(quote.prepaid_discount)}</span>)}
                <p className="flex justify-between text-xl pt-2 border-t border-line"><span className="font-extrabold text-forest">{t.total}</span><b className="text-forest">{tk(quote?.total)}</b></p>
              </div>
              {err && <p className="text-danger text-sm font-semibold bg-danger/5 rounded-xl p-3">{err}</p>}
            </div>
          </div>
          <div className="shrink-0 bg-white border-t border-line px-5 md:px-8 py-4 flex items-center gap-4">
            <div className="hidden sm:block"><p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">{t.total}</p>
              <p className="text-xl font-extrabold text-forest leading-none">{tk(quote?.total)}</p></div>
            <button disabled={busy} onClick={submit} className={`btn flex-1 text-white py-4 !rounded-xl text-[15px] ${payment === "bkash" ? "bg-[#E2136E]" : "bg-cta hover:bg-forest"}`}>
              {busy ? "Placing order…" : `${payment === "bkash" ? t.pay : t.confirm} — ${tk(quote?.total)}`}
            </button>
          </div>
        </>)}
      </div>
    </Overlay>
  );
}

export function AuthModal() {
  const s = useStore(); const router = useRouter();
  const [step, setStep] = useState(1); const [phone, setPhone] = useState(""); const [code, setCode] = useState("");
  const [name, setName] = useState(""); const [demo, setDemo] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (!s.authOpen) return null;
  const digits = phone.replace(/\D/g, "").replace(/^88/, "").replace(/^0/, "");
  const len = Number(s.settings.auth?.otp_length) || 6;
  const valid = /^1[3-9]\d{8}$/.test(digits);
  const full = `+88${digits.startsWith("0") ? digits : "0" + digits}`;
  const close = () => { s.setAuthOpen(false); setStep(1); setErr(""); setCode(""); };
  const request = async () => {
    setBusy(true); setErr("");
    const r = await apiResult("/auth/otp/request", { method: "POST", body: JSON.stringify({ phone: full }) });
    setBusy(false);
    if (!r.ok) return setErr(typeof r.error === "string" ? r.error : "Could not send the code.");
    setDemo(r.data.demo_code || ""); setStep(2);
  };
  const verify = async () => {
    setBusy(true); setErr("");
    const r = await apiResult("/auth/otp/verify", { method: "POST", body: JSON.stringify({ phone: full, code, name: name || undefined }) });
    setBusy(false);
    if (!r.ok) return setErr(typeof r.error === "string" ? r.error : "That code did not match.");
    s.signIn(r.data.token, r.data.customer || { phone: full, name });
    close(); s.say("Welcome to Harvest"); router.push("/account");
  };
  return (
    <Overlay close={close}>
      <div className="absolute inset-0 grid place-items-center p-4 pointer-events-none">
        <div className="pointer-events-auto bg-white rounded-[26px] w-full max-w-md overflow-hidden anim-pop shadow-2xl">
          <div className="bg-forest text-white p-6 relative">
            <button onClick={close} className="absolute top-4 right-4 w-9 h-9 bg-white/15 rounded-full grid place-items-center"><Icon d={I.x} size={16} /></button>
            <Logo light />
            <h2 className="text-2xl font-extrabold mt-4">Welcome</h2>
            <p className="text-white/70 text-sm mt-1">No password needed — just your mobile number.</p>
          </div>
          <div className="p-6">
            {step === 1 ? (<>
              <label className="text-sm font-bold text-forest">Mobile Number</label>
              <div className="flex mt-1.5 border border-[#ddd3bf] rounded-[10px] overflow-hidden focus-within:border-cta">
                <span className="bg-cream px-4 grid place-items-center font-extrabold text-forest text-sm">+88</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").replace(/^880?(?=1\d)/, "0").slice(0, 11))} placeholder="1XXXXXXXXX"
                  inputMode="tel" className="flex-1 px-3 py-3.5 outline-none font-semibold tracking-wider" onKeyDown={(e) => e.key === "Enter" && valid && request()} />
              </div>
              <p className="text-xs text-gray-400 mt-2">We will SMS you a {len}-digit code. New here? The same code creates your account.</p>
              {err && <p className="text-danger text-sm mt-3 font-semibold">{err}</p>}
              <button disabled={!valid || busy} onClick={request} className="btn w-full bg-cta text-white py-4 mt-5 !rounded-xl">{busy ? "Sending…" : "Send OTP Code"}</button>
            </>) : (<>
              <p className="text-sm text-gray-600">Enter the {len}-digit code sent to <b className="text-forest">{full}</b></p>
              {demo && <p className="text-sm bg-sun/25 border border-sun rounded-xl px-4 py-3 mt-3 font-bold text-forest">Your verification code: <span className="tracking-[.3em]">{demo}</span></p>}
              <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, len))} placeholder={Array(len).fill("•").join(" ")} onKeyDown={(e) => e.key === "Enter" && code.length === len && verify()}
                inputMode="numeric" className="input mt-4 text-center !text-2xl !py-3.5 font-extrabold tracking-[.35em]" />
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional, first time)" className="input mt-3" />
              {err && <p className="text-danger text-sm mt-3 font-semibold">{err}</p>}
              <button disabled={code.length !== len || busy} onClick={verify} className="btn w-full bg-cta text-white py-4 mt-5 !rounded-xl">{busy ? "Verifying…" : "Verify & log in"}</button>
              <div className="flex justify-between mt-3 text-xs font-bold">
                <button onClick={() => setStep(1)} className="text-gray-500">← Change number</button>
                <button onClick={request} className="text-cta">Resend code</button>
              </div>
            </>)}
          </div>
        </div>
      </div>
    </Overlay>
  );
}
