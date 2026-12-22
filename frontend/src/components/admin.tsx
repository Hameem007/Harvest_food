"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API, tk, titleCase } from "@/lib/api";
import { I, Icon, Logo } from "./ui";

export const SECTIONS = ["products", "collections", "brands", "orders", "coupons", "reviews", "customers",
  "pages", "blog", "jobs", "leads", "corporate"];

export async function adminApi(path: string, opts: RequestInit = {}) {
  try {
    const r = await fetch(`${API}${path}`, { ...opts, headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("harvest_admin_token") || ""}`, ...(opts.headers || {}) } });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401) { localStorage.removeItem("harvest_admin_token"); localStorage.removeItem("harvest_admin_role"); location.assign("/admin"); }
    return { ok: r.ok, status: r.status, data,
      error: r.ok ? "" : data?.detail?.[0]?.msg || (typeof data?.detail === "string" ? data.detail : "") || data?.error || `Request failed (${r.status})` };
  } catch { return { ok: false, status: 0, data: {}, error: "Backend unreachable — start it on :8001 and reload." }; }
}

export function AdminShell({ children, title }: any) {
  const path = usePathname(); const router = useRouter(); const [ready, setReady] = useState(false); const [viewer, setViewer] = useState(false);
  useEffect(() => {
    document.title = `${title} · Admin – Harvest`;
    if (!localStorage.getItem("harvest_admin_token")) router.replace("/admin"); else { setViewer(localStorage.getItem("harvest_admin_role") === "viewer"); setReady(true); }
  }, [title, router]);
  if (!ready) return <p className="p-16 text-center text-gray-400">Loading admin…</p>;
  const item = (href: string, label: string, d = I.leaf) => (
    <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold ${path === href ? "bg-white text-forest" : "text-white/75 hover:bg-white/10"}`}>
      <Icon d={d} size={16} />{label}</Link>
  );
  return (
    <div className="min-h-screen grid lg:grid-cols-[248px_1fr]">
      <aside className="bg-pine text-white p-5 lg:sticky lg:top-0 lg:h-screen overflow-auto">
        <Logo light />
        <p className="text-[10px] font-extrabold tracking-[.2em] text-sun mt-2">ADMIN</p>
        <nav className="mt-6 space-y-1">
          {item("/admin/dashboard", "Dashboard", I.home)}
          {SECTIONS.map((s) => item(`/admin/${s}`, titleCase(s), s === "orders" ? I.truck : s === "customers" ? I.user : I.leaf))}
          {item("/admin/settings", "Settings", I.shield)}
        </nav>
        <div className="border-t border-white/10 mt-6 pt-4 space-y-1">
          <Link href="/" className="block px-4 py-2.5 text-sm font-bold text-white/60 hover:text-sun">← View store</Link>
          <button onClick={() => { localStorage.removeItem("harvest_admin_token"); localStorage.removeItem("harvest_admin_role"); router.push("/admin"); }}
            className="block w-full text-left px-4 py-2.5 text-sm font-bold text-white/60 hover:text-sun">Log out</button>
        </div>
      </aside>
      <main className="p-5 md:p-9 min-w-0">
        {viewer && <p className="bg-sun/30 border border-sun text-forest text-sm font-semibold rounded-2xl px-5 py-3.5 mb-6">👀 Read-only demo account — look around freely. Saving, editing and deleting are disabled, and customer contact details are masked.</p>}
        <h1 className="text-3xl font-extrabold text-forest mb-7">{title}</h1>{children}
      </main>
    </div>
  );
}

export function Dashboard() {
  const [st, setSt] = useState<any>(undefined); const [err, setErr] = useState("");
  useEffect(() => { adminApi("/admin/stats").then((r) => r.ok ? setSt(r.data) : (setSt({}), setErr(r.error))); }, []);
  if (st === undefined) return <div className="grid md:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="card h-32 animate-pulse" />)}</div>;
  const flat: [string, any][] = [];
  const walk = (o: any, pre = "") => Object.entries(o || {}).forEach(([k, v]: any) => {
    if (v && typeof v === "object" && !Array.isArray(v)) walk(v, `${pre}${k} `);
    else if (!Array.isArray(v)) flat.push([`${pre}${k}`, v]);
  });
  walk(st);
  const recent = st.recent_orders || st.orders_recent || st.latest_orders || [];
  return (
    <>
      {err && <p className="bg-danger/5 text-danger text-sm font-semibold rounded-2xl p-5 mb-5">{err}</p>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(flat.length ? flat : [["products", "—"], ["orders", "—"], ["revenue", "—"], ["customers", "—"]]).slice(0, 12).map(([k, v]) => (
          <div key={k} className="card p-6">
            <p className="text-3xl font-extrabold text-forest">{/revenue|sales|total|amount/i.test(k) && typeof v === "number" ? tk(v) : typeof v === "number" ? v.toLocaleString() : String(v)}</p>
            <p className="text-sm text-gray-400 font-bold mt-1 capitalize">{k.replace(/_/g, " ")}</p>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        {[["Add a product", "/admin/products"], ["Process orders", "/admin/orders"], ["Payment & OTP settings", "/admin/settings"]].map(([l, href]) => (
          <Link key={href} href={href} className="bg-forest text-white rounded-[20px] p-6 font-extrabold hover:bg-pine">{l} →</Link>
        ))}
      </div>
      {!!recent.length && <div className="bg-white rounded-[24px] p-7 mt-6 overflow-x-auto">
        <h2 className="text-xl font-extrabold text-forest mb-4">Recent orders</h2>
        <table className="w-full text-sm"><tbody>
          {recent.map((o: any, i: number) => <tr key={i} className="border-b border-cream">
            <td className="py-3 font-extrabold text-forest">{o.order_number}</td><td>{o.name}</td><td>{o.district}</td>
            <td className="capitalize">{String(o.status || "").replace(/_/g, " ")}</td><td className="text-right font-bold">{tk(o.total)}</td></tr>)}
        </tbody></table></div>}
    </>
  );
}

const TEMPLATES: any = {
  products: { slug: "", title: "", category_slug: "spices", brand: "Harvest", vendor: "Harvest", price: 0, compare_at_price: null, sku: "", stock: 0, size_label: "500g", group_key: "", image: "", hue: 90, is_new: false, active: true, tags: [], short_description: "", description: "", benefits: [], specs: {} },
  collections: { slug: "", name: "", description: "", banner: "", in_nav: true, hue: 90 },
  brands: { slug: "", name: "", description: "", logo: "", hue: 90 },
  coupons: { code: "", kind: "percent", value: 10, min_subtotal: 0, description: "", active: true },
  pages: { slug: "", title: "", body: "" },
  blog: { slug: "", title: "", tag: "", tags: [], author: "Harvest team", excerpt: "", body: "", image: "", hue: 90 },
  jobs: { slug: "", title: "", department: "", location: "Dhaka", type: "Full-time", description: "", requirements: [], active: true },
  reviews: { product_slug: "", name: "", rating: 5, title: "", body: "", approved: true },
};
const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"];

export function SectionTable({ section }: { section: string }) {
  const [rows, setRows] = useState<any>(undefined);
  const [err, setErr] = useState(""); const [q, setQ] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const load = () => adminApi(`/admin/${section}`).then((r) => {
    if (!r.ok) { setRows([]); setErr(r.error); return; }
    setErr(""); setRows(Array.isArray(r.data) ? r.data : r.data.items || r.data[section] || r.data.results || []);
  });
  useEffect(() => { setRows(undefined); load(); /* eslint-disable-next-line */ }, [section]);
  if (rows === undefined) return <div className="card h-64 animate-pulse" />;
  const leads = section === "leads" || section === "corporate";
  const list = rows.filter((r: any) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const preferred = ["order_number", "product", "title", "name", "code", "kind", "value", "details", "slug", "category", "brand", "price", "stock", "total", "status", "payment_status", "phone", "mobile", "email", "district", "rating", "approved", "min_subtotal", "active", "created_at"];
  const cols = preferred.filter((c) => c === "details" ? leads : c === "slug" && section === "products" ? false : c === "kind" ? leads || section === "coupons" : rows.some((r: any) => r[c] !== undefined)).slice(0, 7);
  const idOf = (r: any) => r.id ?? r.slug ?? r.order_number ?? r.code;
  const cell = (r: any, c: string) => {
    const v = c === "category" ? r.category?.name || r.category_slug : r[c];
    if (c === "details") return <span className="whitespace-normal">{Object.entries(r.data || {}).filter(([, x]) => x).map(([k, x]) => `${k.replace(/_/g, " ")}: ${x}`).join(" · ") || "—"}</span>;
    if (v == null || v === "") return "—";
    if (["price", "total"].includes(c)) return tk(v);
    if (c === "created_at") return new Date(v).toLocaleDateString();
    if (typeof v === "boolean") return v ? "Yes" : "No";
    return String(typeof v === "object" ? JSON.stringify(v) : v).slice(0, 60);
  };
  return (
    <>
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${section}…`} className="input !w-72 !py-3" />
        <p className="text-sm text-gray-400 font-bold self-center">{list.length} of {rows.length}</p>
        {TEMPLATES[section] && <button onClick={() => setEditing({ ...TEMPLATES[section], __new: true })}
          className="btn bg-cta text-white px-6 py-3 text-sm ml-auto">+ New {section.replace(/s$/, "")}</button>}
      </div>
      {err && <p className="bg-danger/5 text-danger text-sm font-semibold rounded-2xl p-5 mb-5">{err}</p>}
      <div className="bg-white rounded-[24px] overflow-x-auto shadow-sm">
        <table className="w-full text-sm min-w-[720px]">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-gray-400 border-b border-cream">
            {cols.map((c) => <th key={c} className="px-5 py-4">{c.replace(/_/g, " ")}</th>)}<th className="px-5 py-4 text-right">Actions</th></tr></thead>
          <tbody>
            {list.map((r: any, i: number) => (
              <tr key={idOf(r) ?? i} className="border-b border-cream last:border-0 hover:bg-cream/60">
                {cols.map((c, n) => (
                  <td key={c} className={`px-5 py-3.5 ${n === 0 ? "font-extrabold text-forest" : "text-gray-600"}`}>
                    {section === "orders" && c === "status"
                      ? <select value={r.status} className="input !w-auto !py-1.5 !text-xs font-bold capitalize"
                          onChange={async (e) => { const res = await adminApi(`/admin/orders/${idOf(r)}`, { method: "PATCH", body: JSON.stringify({ status: e.target.value }) }); res.ok ? load() : setErr(res.error); }}>
                          {[...new Set([r.status, ...ORDER_STATUSES])].filter(Boolean).map((x) => <option key={x} value={x}>{String(x).replace(/_/g, " ")}</option>)}
                        </select>
                      : cell(r, c)}
                  </td>
                ))}
                <td className="px-5 py-3.5"><div className="flex gap-2 justify-end">
                  <button onClick={() => setEditing(r)} className="btn border-2 border-forest text-forest px-4 py-1.5 text-xs">Edit</button>
                  <button onClick={async () => { if (confirm(`Delete this ${section.replace(/s$/, "")}?`)) { const res = await adminApi(`/admin/${section}/${idOf(r)}`, { method: "DELETE" }); res.ok ? load() : setErr(res.error); } }}
                    className="btn border-2 border-danger/40 text-danger px-3.5 py-1.5 text-xs">Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="text-center text-gray-400 py-16 text-sm">Nothing here{rows.length ? " for that search" : " yet"}.</p>}
      </div>
      {editing && <Editor section={section} row={editing} idOf={idOf} close={() => setEditing(null)} saved={() => { setEditing(null); load(); }} />}
    </>
  );
}

function Editor({ section, row, idOf, close, saved }: any) {
  const [f, setF] = useState<any>(() => ({ ...row }));
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [bad, setBad] = useState<string[]>([]);
  const nums = Object.keys(row).filter((k) => typeof row[k] === "number" || k === "compare_at_price");
  const keys = Object.keys(f).filter((k) => !["__new", "created_at", "updated_at", "data", "payment", "items", "customer_id", "product_id", "product", ...(section === "coupons" ? [] : ["kind"]), "siblings", "fbt", "related", "reviews", "lines", "timeline", "save_amount", "in_stock", "collections"].includes(k));
  const save = async () => {
    if (bad.length) return setErr(`${bad.join(", ")} must be valid JSON`);
    setBusy(true); setErr("");
    const body: any = { ...f }; delete body.__new;
    if (body.category && typeof body.category === "object") { body.category_slug = body.category_slug || body.category.slug; delete body.category; }
    const r = row.__new
      ? await adminApi(`/admin/${section}`, { method: "POST", body: JSON.stringify(body) })
      : await adminApi(`/admin/${section}/${idOf(row)}`, { method: "PATCH", body: JSON.stringify(body) });
    setBusy(false); r.ok ? saved() : setErr(r.error);
  };
  return (
    <div className="fixed inset-0 z-[80]"><div className="absolute inset-0 bg-black/55" onClick={close} />
      <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-[520px] bg-cream flex flex-col anim-r">
        <div className="p-6 border-b border-[#eee2c8] flex items-center">
          <h2 className="text-xl font-extrabold text-forest flex-1">{row.__new ? "New" : "Edit"} {section.replace(/s$/, "")}</h2>
          <button onClick={close} className="w-9 h-9 bg-white rounded-full grid place-items-center"><Icon d={I.x} size={16} /></button>
        </div>
        <div className="flex-1 overflow-auto p-6 space-y-4">
          {keys.map((k) => {
            const v = f[k];
            return (
              <label key={k} className="block">
                <span className="text-sm font-bold text-forest capitalize">{k.replace(/_/g, " ")}</span>
                {typeof v === "boolean"
                  ? <span className="flex items-center gap-2.5 mt-1.5"><input type="checkbox" checked={v} className="w-5 h-5 accent-[#149A4A]" onChange={(e) => setF({ ...f, [k]: e.target.checked })} /><span className="text-sm text-gray-500">{v ? "On" : "Off"}</span></span>
                  : v && typeof v === "object"
                  ? <textarea rows={3} className="input mt-1.5 font-mono !text-xs" defaultValue={JSON.stringify(v, null, 1)}
                      onBlur={(e) => { try { const j = JSON.parse(e.target.value); setF((s: any) => ({ ...s, [k]: j })); setBad((b) => b.filter((x) => x !== k)); setErr(""); } catch { setBad((b) => [...new Set([...b, k])]); setErr(`${k} must be valid JSON`); } }} />
                  : (section === "orders" && k === "status") || k === "kind"
                  ? <select value={v ?? ""} className="input mt-1.5 !py-2.5" onChange={(e) => setF({ ...f, [k]: e.target.value })}>
                      {(k === "kind" ? ["percent", "fixed", "free_shipping"] : ORDER_STATUSES).map((x) => <option key={x} value={x}>{x.replace(/_/g, " ")}</option>)}</select>
                  : /description|body|message|excerpt|note|address/.test(k)
                  ? <textarea rows={4} value={v ?? ""} className="input mt-1.5" onChange={(e) => setF({ ...f, [k]: e.target.value })} />
                  : <input value={v ?? ""} type={nums.includes(k) ? "number" : "text"} step="any" disabled={k === "id" || k === "order_number"}
                      className="input mt-1.5 !py-2.5 disabled:bg-mist disabled:text-gray-400"
                      onChange={(e) => setF({ ...f, [k]: nums.includes(k) ? (e.target.value === "" ? null : +e.target.value) : e.target.value })} />}
                {k === "image" && <span className="text-[11px] text-gray-400">Your own photo URL (1000×1000). Blank = generated pack art.</span>}
              </label>
            );
          })}
          {err && <p className="text-danger text-sm font-semibold bg-danger/5 rounded-xl p-3.5">{err}</p>}
        </div>
        <div className="p-5 border-t border-[#eee2c8] flex gap-3 bg-white">
          <button onClick={close} className="btn border-2 border-forest text-forest px-6 py-3">Cancel</button>
          <button disabled={busy} onClick={save} className="btn flex-1 bg-cta text-white py-3.5">{busy ? "Saving…" : "Save"}</button>
        </div>
      </aside></div>
  );
}
