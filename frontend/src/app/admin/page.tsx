"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/api";
import { Logo } from "@/components/ui";

export default function AdminLogin() {
  const router = useRouter();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (localStorage.getItem("harvest_admin_token")) router.replace("/admin/dashboard"); }, [router]);
  return (
    <div className="min-h-screen bg-pine grid place-items-center p-4">
      <form className="bg-white rounded-[26px] w-full max-w-md p-8 anim-pop" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr("");
        try {
          const r = await fetch(`${API}/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.token) throw new Error(typeof d.detail === "string" ? d.detail : "Those credentials did not match.");
          localStorage.setItem("harvest_admin_token", d.token); localStorage.setItem("harvest_admin_role", d.customer?.role || "admin"); router.push("/admin/dashboard");
        } catch (x: any) { setErr(x.message === "Failed to fetch" ? "Backend unreachable — start it on :8001 first." : x.message); }
        setBusy(false);
      }}>
        <Logo />
        <h1 className="text-2xl font-extrabold text-forest mt-6">Admin login</h1>
        <p className="text-sm text-gray-400 mt-1">Products, orders, gifts, OTP and payment settings.</p>
        <label className="block mt-6"><span className="text-sm font-bold text-forest">Email</span>
          <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input mt-1.5 !py-3" /></label>
        <label className="block mt-4"><span className="text-sm font-bold text-forest">Password</span>
          <input required type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className="input mt-1.5 !py-3" autoComplete="current-password" /></label>
        {err && <p className="text-danger text-sm font-semibold mt-4">{err}</p>}
        <button disabled={busy} className="btn w-full bg-forest text-white py-4 mt-6 !rounded-xl">{busy ? "Signing in…" : "Sign in"}</button>
        <p className="text-[12px] text-gray-500 mt-5 text-center bg-cream rounded-xl p-3">Just looking? Use the read-only demo login<br /><b className="text-forest">demo@harvestfood.demo</b> · <b className="text-forest">demo1234</b></p>
      </form>
    </div>
  );
}
