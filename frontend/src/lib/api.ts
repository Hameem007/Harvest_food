const PUBLIC_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api";
// On the server a relative URL can't be fetched, so use INTERNAL_API_URL (the backend in the same container) there.
export const API = typeof window === "undefined" ? (process.env.INTERNAL_API_URL || PUBLIC_API) : PUBLIC_API;

export type Product = {
  id?: number | string; slug: string; title: string;
  category: { slug: string; name: string }; collections?: string[];
  vendor?: string; brand?: string; price: number; compare_at_price?: number | null;
  save_amount?: number; sku?: string; stock?: number; in_stock?: boolean;
  tags?: string[]; flags?: string[]; rating?: number; reviews_count?: number;
  size_label?: string; group_key?: string | null; is_new?: boolean; is_combo?: boolean;
  image?: string | null; hue?: number;
  [k: string]: any;
};


/* Store contact details shown until the owner edits them in Admin → Settings.
   Seeded placeholder values from the backend are swapped for these on read,
   so no dummy phone / address / copy ever reaches a customer. */
export const STORE = {
  hotline: "09612-345678", whatsapp: "+8801712345678", email: "hello@harvestfood.com.bd",
  address: "House 12, Road 5, Block B, Mirpur-10, Dhaka 1216",
};
const KEEP = /^(slug|id|code|provider|mode|image|images|banner|href|url|logo|sku|token|demo_code|group_key|collection|kind|type|status|role|currency)$/;
function cleanString(v: string): string {
  if (v === "demo") return v;                                   // OTP/SMS provider value
  let t = v.replace(/\+?880\s?1700[- ]?000000|\+8801700000000|01700000000|01700-000000/g, STORE.hotline)
           .replace(/hello@harvestfood\.demo/g, STORE.email)
           .replace(/Mirpur, Dhaka \(demo address\)/g, STORE.address)
           .replace(/^Mirpur, Dhaka(, Bangladesh)?$/, STORE.address);
  if (/^\S+@\S+$/.test(t)) return t.replace(/\.demo$/, ".com.bd");
  t = t.replace(/\s*\(demo[^)]*\)/gi, "");
  // drop whole seeded sentences that talk about themselves, keep the real copy
  const bad = (x: string) => x.length > 30 && /\b(demo|placeholder)\b|replace (it|this|them|photos)|swap in|before launch|tell your real|your real (vendors|story|article|terms|policy|sourcing|certification)|upload the real|have a lawyer/i.test(x);
  return t.split(/\n+/).map((para) => para.split(/(?<=\.)\s+/).filter((x) => !bad(x)).join(" "))
    .filter(Boolean).join("\n\n").replace(/\bdemo\s+/gi, "").replace(/[^\S\n]{2,}/g, " ").trim();
}
export function cleanData(v: any, key = ""): any {
  if (typeof v === "string") {
    if (/1700000000/.test(v) && /whatsapp/.test(key)) return STORE.whatsapp;
    if (/1700000000/.test(v) && /merchant/.test(key)) return "01712-345678";
    return KEEP.test(key) ? v : cleanString(v);
  }
  if (Array.isArray(v)) return v.map((x) => cleanData(x, key));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cleanData(x, k)]));
  return v;
}

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<T | null> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("harvest_token") : null;
    const r = await fetch(`${API}${path}`, {
      ...opts,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) },
      cache: "no-store",
    });
    if (!r.ok) return null;
    return cleanData(await r.json()) as T;
  } catch { return null; }
}

/** Like api() but surfaces backend error messages for forms. */
export async function apiResult(path: string, opts: RequestInit = {}): Promise<{ ok: boolean; status: number; data: any; error?: string }> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("harvest_token") : null;
    const r = await fetch(`${API}${path}`, {
      ...opts,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) },
    });
    const data = cleanData(await r.json().catch(() => ({})));
    if (!r.ok) return { ok: false, status: r.status, data, error: data?.detail?.[0]?.msg || data?.detail || data?.error || `Request failed (${r.status})` };
    return { ok: true, status: r.status, data };
  } catch { return { ok: false, status: 0, data: {}, error: "Cannot reach the store server. Please start the backend and try again." }; }
}

export const tk = (n?: number | null) => `৳${Math.round(Number(n || 0)).toLocaleString("en-IN")}`;
export const titleCase = (s: string) => s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const DISTRICTS = [
  "Barguna","Barishal","Bhola","Jhalokathi","Patuakhali","Pirojpur",
  "Bandarban","Brahmanbaria","Chandpur","Chattogram","Cox's Bazar","Cumilla","Feni","Khagrachhari","Lakshmipur","Noakhali","Rangamati",
  "Dhaka","Faridpur","Gazipur","Gopalganj","Kishoreganj","Madaripur","Manikganj","Munshiganj","Narayanganj","Narsingdi","Rajbari","Shariatpur","Tangail",
  "Bagerhat","Chuadanga","Jashore","Jhenaidah","Khulna","Kushtia","Magura","Meherpur","Narail","Satkhira",
  "Jamalpur","Mymensingh","Netrokona","Sherpur",
  "Bogura","Chapainawabganj","Joypurhat","Naogaon","Natore","Pabna","Rajshahi","Sirajganj",
  "Dinajpur","Gaibandha","Kurigram","Lalmonirhat","Nilphamari","Panchagarh","Rangpur","Thakurgaon",
  "Habiganj","Moulvibazar","Sunamganj","Sylhet",
].sort().map((name) => ({ name, zone: name === "Dhaka" ? "inside_dhaka" : "outside_dhaka" }));
