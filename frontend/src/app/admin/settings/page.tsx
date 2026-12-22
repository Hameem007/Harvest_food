"use client";
import { useEffect, useMemo, useState } from "react";
import { AdminShell, adminApi } from "@/components/admin";

/* Renders the backend settings document exactly as returned by
   GET /admin/settings: a flat list of rows { key, value, group, type,
   label, options, help, is_secret }. Secrets arrive masked as "***";
   only changed keys are sent back (PATCH { values: { key: value } }). */
type Row = { key: string; value: any; group: string; type: string; label: string; options?: string[] | null; help?: string | null; is_secret: boolean };

const GROUP_HINTS: Record<string, string> = {
  otp: "Until an SMS provider key is added, the verification code is shown on screen. Add a provider to send real SMS codes.",
  payment_bkash: "Manual = customer sends money and enters the TrxID. Switch mode to api once merchant credentials are in.",
  payment_online: "Stays off until SSLCommerz/Stripe keys exist.",
  gifts: "JSON list. Gifts unlock on subtotal and are added automatically.",
  announcement: "JSON list of messages for the green announcement bar.",
  delivery: "Inside Dhaka / outside Dhaka charges and the free-shipping threshold.",
};
const title = (s: string) => s.replace(/[_.]/g, " ");

export default function Settings() {
  const [rows, setRows] = useState<Row[] | undefined>(undefined);
  const [vals, setVals] = useState<Record<string, any>>({});
  const [orig, setOrig] = useState<Record<string, any>>({});
  const [jsonText, setJsonText] = useState<Record<string, string>>({});
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);

  const load = () => adminApi("/admin/settings").then((r) => {
    if (!r.ok) { setErr(r.error); setRows([]); return; }
    const list: Row[] = r.data.settings || [];
    const v = Object.fromEntries(list.map((x) => [x.key, x.value]));
    setRows(list); setVals(v); setOrig(v);
    setJsonText(Object.fromEntries(list.filter((x) => x.type === "json").map((x) => [x.key, JSON.stringify(x.value, null, 1)])));
  });
  useEffect(() => { load(); }, []);

  const groups = useMemo(() => {
    const g: Record<string, Row[]> = {};
    (rows || []).forEach((r) => (g[r.group] ||= []).push(r));
    return g;
  }, [rows]);
  const changed = Object.keys(vals).filter((k) => JSON.stringify(vals[k]) !== JSON.stringify(orig[k]));
  const set = (k: string, v: any) => setVals((s) => ({ ...s, [k]: v }));

  const field = (r: Row) => {
    const v = vals[r.key];
    const label = (
      <span className="text-sm font-bold text-forest">{r.label || title(r.key)}
        {r.is_secret && <span className="text-[10px] text-gray-400 ml-2">secret · masked</span>}
      </span>
    );
    const help = r.help && <span className="block text-xs text-gray-400 mt-1">{r.help}</span>;
    if (r.type === "boolean") return (
      <label key={r.key} className="block">{label}
        <span className="flex items-center gap-2.5 mt-2"><input type="checkbox" checked={!!v} className="w-5 h-5 accent-[#149A4A]" onChange={(e) => set(r.key, e.target.checked)} /><span className="text-sm text-gray-500">{v ? "On" : "Off"}</span></span>{help}
      </label>
    );
    if (r.type === "select") return (
      <label key={r.key} className="block">{label}
        <select className="input mt-1.5 !py-2.5" value={v ?? ""} onChange={(e) => set(r.key, e.target.value)}>
          {[...new Set([v, ...(r.options || [])])].filter((x) => x !== undefined && x !== null).map((o) => <option key={String(o)} value={o}>{String(o)}</option>)}
        </select>{help}
      </label>
    );
    if (r.type === "json") return (
      <label key={r.key} className="block sm:col-span-2">{label}
        <textarea rows={8} className="input mt-1.5 font-mono !text-xs" value={jsonText[r.key] ?? ""}
          onChange={(e) => setJsonText((s) => ({ ...s, [r.key]: e.target.value }))}
          onBlur={(e) => { try { set(r.key, JSON.parse(e.target.value)); setErr(""); } catch { setErr(`${r.label || r.key} must be valid JSON`); } }} />{help}
      </label>
    );
    if (r.type === "text") return (
      <label key={r.key} className="block sm:col-span-2">{label}
        <textarea rows={3} className="input mt-1.5" value={v ?? ""} onChange={(e) => set(r.key, e.target.value)} />{help}
      </label>
    );
    const secret = r.is_secret || r.type === "password";
    return (
      <label key={r.key} className="block">{label}
        <input value={v ?? ""} type={secret ? "password" : r.type === "number" ? "number" : "text"} autoComplete="off"
          placeholder={secret ? "Leave *** to keep the saved value" : undefined} className="input mt-1.5 !py-2.5"
          onChange={(e) => set(r.key, r.type === "number" ? (e.target.value === "" ? "" : +e.target.value) : e.target.value)} />{help}
      </label>
    );
  };

  return (
    <AdminShell title="Settings">
      <p className="text-gray-500 text-sm -mt-4 mb-7 max-w-2xl">Everything the store needs to go live, in one place. Secrets are stored by the backend and shown masked — leave <code>***</code> untouched to keep a saved value.</p>
      {err && <p className="bg-danger/5 text-danger text-sm font-semibold rounded-2xl p-5 mb-5">{err}</p>}
      {msg && <p className="bg-cta/10 text-cta text-sm font-extrabold rounded-2xl p-5 mb-5">{msg}</p>}
      {rows === undefined ? <div className="card h-96 animate-pulse" /> : (
        <>
          <div className="space-y-5">
            {Object.entries(groups).map(([group, list]) => (
              <section key={group} className="bg-white rounded-[24px] p-7">
                <h2 className="text-xl font-extrabold text-forest capitalize">{title(group)}</h2>
                {GROUP_HINTS[group] && <p className="text-sm text-gray-400 mt-1 mb-1 max-w-2xl">{GROUP_HINTS[group]}</p>}
                <div className="grid sm:grid-cols-2 gap-4 mt-5">{list.map(field)}</div>
              </section>
            ))}
          </div>
          <div className="sticky bottom-4 mt-7 bg-pine text-white rounded-2xl p-4 flex flex-wrap items-center gap-4 shadow-2xl">
            <p className="text-sm text-white/70 flex-1 min-w-[200px]">{changed.length ? `${changed.length} unsaved change${changed.length > 1 ? "s" : ""}.` : "No unsaved changes."} Changes apply to the storefront immediately.</p>
            <button disabled={busy || !changed.length} className="btn bg-sun text-pine px-9 py-3.5 disabled:opacity-50" onClick={async () => {
              setBusy(true); setErr(""); setMsg("");
              const r = await adminApi("/admin/settings", { method: "PATCH", body: JSON.stringify({ values: Object.fromEntries(changed.map((k) => [k, vals[k]])) }) });
              setBusy(false);
              if (r.ok) { setMsg(`Saved ${r.data.changed?.length ?? changed.length} setting(s).`); load(); } else setErr(r.error);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}>{busy ? "Saving…" : "Save settings"}</button>
          </div>
        </>
      )}
    </AdminShell>
  );
}
