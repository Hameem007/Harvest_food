"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api, apiResult, type Product } from "@/lib/api";
import { FALLBACK_SETTINGS } from "@/data/fallback";

export type Line = { product: Product; qty: number };
type Ctx = {
  cart: Line[]; wishlist: Product[]; settings: any; user: any; toast: string;
  cartOpen: boolean; wishOpen: boolean; checkoutOpen: boolean; authOpen: boolean;
  setCartOpen: (b: boolean) => void; setWishOpen: (b: boolean) => void;
  setCheckoutOpen: (b: boolean) => void; setAuthOpen: (b: boolean) => void;
  add: (p: Product, qty?: number, open?: boolean) => void; buyNow: (p: Product, qty?: number) => void;
  setQty: (slug: string, qty: number) => void; remove: (slug: string) => void; clearCart: () => void;
  toggleWish: (p: Product) => void; isWished: (slug: string) => boolean;
  subtotal: number; count: number; say: (s: string) => void; setUser: (u: any) => void;
  reservedUntil: number; signIn: (token: string, user: any) => void; signOut: () => void; addWishes: (ps: Product[]) => void;
};
const C = createContext<Ctx>(null as any);
export const useStore = () => useContext(C);

const load = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem(k) || "") ?? d; } catch { return d; } };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Line[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [settings, setSettings] = useState<any>(FALLBACK_SETTINGS);
  const [user, setUser] = useState<any>(null);
  const [toast, setToast] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [reservedUntil, setReservedUntil] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const cartRef = useRef<Line[]>([]); cartRef.current = cart;
  const timer = useRef<any>(null);

  const say = useCallback((s: string) => { setToast(s); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 2600); }, []);
  const signOut = useCallback(() => { localStorage.removeItem("harvest_token"); setUser(null); setWishlist([]); }, []);

  useEffect(() => {
    setCart(load("harvest_cart", [])); setWishlist(load("harvest_wishlist", []));
    setReservedUntil(load("harvest_reserved", 0)); setHydrated(true);
    api("/settings/public").then((s) => { if (s) setSettings({ ...FALLBACK_SETTINGS, ...s }); });
    if (localStorage.getItem("harvest_token")) apiResult("/me").then((r) => {
      if (r.ok) { setUser(r.data); api("/me/wishlist").then((l) => { if (Array.isArray(l)) setWishlist(l); }); }
      else if (r.status === 401) { signOut(); say("Please log in again"); }   // expired or deleted account
    });
  }, [say, signOut]);
  // Only save once the stored values have been read, or the first render overwrites them with [].
  useEffect(() => { if (hydrated) localStorage.setItem("harvest_cart", JSON.stringify(cart)); }, [cart, hydrated]);
  useEffect(() => { if (hydrated) localStorage.setItem("harvest_wishlist", JSON.stringify(wishlist)); }, [wishlist, hydrated]);

  // The cart keeps a copy of each product, so refresh price and stock whenever it is about to be used.
  useEffect(() => {
    if (!hydrated || !(cartOpen || checkoutOpen) || !cartRef.current.length) return;
    let live = true;
    Promise.all(cartRef.current.map((l) => apiResult(`/products/${l.product.slug}`).then((r) => ({ slug: l.product.slug, r })))).then((rs) => {
      if (!live) return;
      const by = Object.fromEntries(rs.map((x) => [x.slug, x.r]));
      if (rs.some((x) => x.r.status === 404)) say("An item that is no longer sold was removed from your cart");
      setCart((c) => c.filter((l) => by[l.product.slug]?.status !== 404).map((l) => {
        const d = by[l.product.slug]?.ok ? by[l.product.slug].data : null;
        return d ? { ...l, product: { ...l.product, title: d.title, price: d.price, compare_at_price: d.compare_at_price, save_amount: d.save_amount, stock: d.stock, in_stock: d.in_stock, image: d.image, category: d.category } } : l;
      }));
    });
    return () => { live = false; };
  }, [hydrated, cartOpen, checkoutOpen, say]);

  const add = useCallback((p: Product, qty = 1, open = true) => {
    const have = cartRef.current.find((l) => l.product.slug === p.slug)?.qty || 0; const left = p.stock ?? Infinity;
    if (have + qty > left) { say(left > 0 ? `Only ${left} in stock` : "This item is sold out"); qty = left - have; }
    if (qty < 1) { if (open && have) setCartOpen(true); return; }
    setCart((c) => {
      const f = c.find((l) => l.product.slug === p.slug);
      return f ? c.map((l) => l.product.slug === p.slug ? { ...l, qty: l.qty + qty } : l) : [...c, { product: p, qty }];
    });
    setReservedUntil((r) => {
      const next = r > Date.now() ? r : Date.now() + 10 * 60 * 1000;
      localStorage.setItem("harvest_reserved", JSON.stringify(next)); return next;
    });
    if (open) setCartOpen(true);
  }, [say]);

  const value = useMemo<Ctx>(() => ({
    cart, wishlist, settings, user, toast, cartOpen, wishOpen, checkoutOpen, authOpen,
    setCartOpen, setWishOpen, setCheckoutOpen, setAuthOpen, add, say, setUser, reservedUntil, signOut,
    signIn: (token, u) => {
      localStorage.setItem("harvest_token", token); setUser(u);
      // Hearts saved as a guest move into the account, then the account's list is the truth.
      Promise.all(wishlist.map((w) => api("/me/wishlist", { method: "POST", body: JSON.stringify({ slug: w.slug }) })))
        .then(() => api("/me/wishlist")).then((l) => { if (Array.isArray(l)) setWishlist(l); });
    },
    addWishes: (ps) => {
      setWishlist((w) => [...w, ...ps.filter((p) => !w.some((x) => x.slug === p.slug))]);
      if (localStorage.getItem("harvest_token")) ps.forEach((p) => api("/me/wishlist", { method: "POST", body: JSON.stringify({ slug: p.slug }) }));
    },
    buyNow: (p, qty = 1) => { add(p, qty, false); setCartOpen(false); setCheckoutOpen(true); },
    setQty: (slug, qty) => {
      const left = cart.find((l) => l.product.slug === slug)?.product.stock ?? Infinity;
      if (qty > left && left > 0) { say(`Only ${left} in stock`); qty = left; }
      setCart((c) => qty < 1 ? c.filter((l) => l.product.slug !== slug) : c.map((l) => l.product.slug === slug ? { ...l, qty } : l));
    },
    remove: (slug) => setCart((c) => c.filter((l) => l.product.slug !== slug)),
    clearCart: () => { setCart([]); setReservedUntil(0); localStorage.removeItem("harvest_reserved"); },
    toggleWish: (p) => {
      const has = wishlist.some((w) => w.slug === p.slug);
      setWishlist((w) => w.some((x) => x.slug === p.slug) ? w.filter((x) => x.slug !== p.slug) : [...w, p]);
      say(has ? "Removed from wishlist" : "Added to wishlist");
      if (localStorage.getItem("harvest_token"))
        api(has ? `/me/wishlist/${p.slug}` : "/me/wishlist", { method: has ? "DELETE" : "POST", body: has ? undefined : JSON.stringify({ slug: p.slug }) });
    },
    isWished: (slug) => wishlist.some((w) => w.slug === slug),
    subtotal: cart.reduce((s, l) => s + l.product.price * l.qty, 0),
    count: cart.reduce((s, l) => s + l.qty, 0),
  }), [cart, wishlist, settings, user, toast, cartOpen, wishOpen, checkoutOpen, authOpen, add, say, signOut, reservedUntil]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

/** Local quote matching CONTRACT rules, used only if /cart/quote is unreachable. */
export function localQuote(cart: Line[], opts: { district?: string; coupon?: string; payment?: string; settings?: any }) {
  const s = opts.settings || FALLBACK_SETTINGS;
  const subtotal = cart.reduce((a, l) => a + l.product.price * l.qty, 0);
  const inside = !opts.district || opts.district === "Dhaka";
  const free = subtotal >= (s.delivery?.free_shipping_threshold ?? 2500);
  const shipping = !cart.length || free ? 0 : inside ? (s.delivery?.inside_dhaka ?? 70) : (s.delivery?.outside_dhaka ?? 130);
  const coupon_discount = /welcome10/i.test(opts.coupon || "") ? Math.round(subtotal * 0.1) : 0;
  const prepaid_discount = opts.payment === "bkash" || opts.payment === "online"
    ? Math.round(subtotal * (s.prepaid_discount_percent ?? 5) / 100) : 0;
  const tiers = s.gift_tiers || FALLBACK_SETTINGS.gift_tiers;
  const gifts = tiers.map((t: any) => ({ ...t, unlocked: subtotal >= t.threshold, product_slug: null }));
  const max = Math.max(...tiers.map((t: any) => t.threshold), 1);
  return {
    lines: cart.map((l) => ({ slug: l.product.slug, title: l.product.title, qty: l.qty, price: l.product.price, total: l.product.price * l.qty })),
    coupon_valid: coupon_discount > 0,
    subtotal, shipping, shipping_zone: inside ? "inside_dhaka" : "outside_dhaka", free_shipping: free,
    discount: coupon_discount + prepaid_discount, coupon_discount, prepaid_discount,
    total: subtotal + shipping - coupon_discount - prepaid_discount, gifts,
    gift_progress_percent: Math.min(100, Math.round(subtotal / max * 100)),
    next_gift: gifts.find((g: any) => !g.unlocked) || null, suggested: [],
  };
}

export async function fetchQuote(cart: Line[], opts: any) {
  if (!cart.length) return localQuote(cart, opts);
  const q = await api("/cart/quote", {
    method: "POST",
    body: JSON.stringify({ items: cart.map((l) => ({ slug: l.product.slug, qty: l.qty })), district: opts.district || undefined, coupon: opts.coupon || undefined, payment_method: opts.payment || undefined }),
  });
  return q && typeof q.total === "number" ? q : localQuote(cart, opts);
}
