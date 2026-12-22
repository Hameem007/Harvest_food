"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { STORE, api, apiResult, tk, titleCase } from "@/lib/api";
import { Flagship, I, Icon, PackArt } from "@/components/ui";
import { useStore } from "@/context/store";

const W = "wrap";
const STATIC: any = {
  "terms-conditions": { title: "Terms & Conditions", body: `Ordering\nOrders can be placed as a guest with a name, mobile number and full address. We may call to confirm before dispatch, especially for cash on delivery.\n\nPrices and payment\nPrices are in Bangladeshi taka and include packaging. Delivery is ৳70 inside Dhaka and ৳130 outside, free on orders of ৳2,500 or more. Prepaid bKash and online orders receive the published prepaid discount, shown in your checkout total. Gift tiers are added automatically when your subtotal qualifies.\n\nDelivery\nWe deliver to all 64 districts, usually within one to three working days. Seasonal lots can sell out; if an item cannot ship we will call before dispatch and refund any prepayment for it.\n\nQuality\nEvery lot is lab tested before packing and reports are published on this site. If a pack arrives damaged or not as described, contact us within seven days for a replacement or refund.` },
  "return-refund-policy": { title: "Return & Refund Policy", body: `The short version\nIf it is not right, we make it right. Tell us within seven days of delivery.\n\nWhat we replace or refund\nDamaged or leaking packs, wrong items, broken seals, and anything that does not match its description. A photo on WhatsApp is usually all we need.\n\nHow refunds work\nCash on delivery orders are refunded by mobile banking; prepaid orders go back to the original payment method. Refunds are processed within three to five working days of approval.\n\nWhat we cannot take back\nOpened food that is simply not to taste, for safety reasons — but talk to us anyway. We would rather find you the right product than lose you.` },
  "privacy-policy": { title: "Privacy Policy", body: `What we collect\nYour name, mobile number and delivery address when you order, and your mobile number if you log in with a one-time code.\n\nWhat we do with it\nDeliver your order, confirm it by phone, and — only if you ask — send seasonal offers. We do not sell personal data.\n\nYour choices\nAsk us any time to correct or delete your details.` },
  "shipping-policy": { title: "Shipping Policy", body: `Zones and charges\nInside Dhaka ৳70, outside Dhaka ৳130, free on subtotals of ৳2,500 or more. All 64 districts served.\n\nTiming\nOrders confirmed before 3 PM usually leave the same day. Dhaka one to two days, elsewhere two to three.` },
};

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  useEffect(() => { document.title = `${titleCase(slug)} – Harvest Food Service`; }, [slug]);
  if (slug === "about-us") return <About />;
  if (slug === "contact") return <Contact />;
  if (slug === "corporate-deal") return <Corporate />;
  if (slug === "career") return <Career />;
  if (slug === "lab-test-report") return <LabReports />;
  if (slug === "track-your-shipment") return <Track />;
  return <Generic slug={slug} />;
}

const Head = ({ eyebrow, title, text }: any) => (
  <div className="relative rounded-2xl overflow-hidden mb-10 min-h-[240px] md:min-h-[290px] flex items-center">
    <img src="/images/banners/collection-generic.jpg" alt="" className="absolute inset-0 w-full h-full object-cover object-[72%_50%]" />
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,46,31,.97)_0%,rgba(6,59,40,.88)_42%,rgba(6,59,40,.30)_74%,rgba(6,59,40,0)_92%)]" />
    <div className="relative max-w-[640px] p-8 md:p-12 text-white">
      <p><span className="eyebrow !bg-sun !text-pine">{eyebrow}</span></p>
      <h1 className="text-4xl md:text-[46px] font-bold leading-[1.1] mt-3.5">{title}</h1>
      {text && <p className="text-white/82 mt-3 leading-relaxed text-[15px]">{text}</p>}
    </div>
  </div>
);

function Counter({ to, suffix = "" }: any) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let v = 0; const id = setInterval(() => { v += Math.max(1, Math.round(to / 40)); if (v >= to) { v = to; clearInterval(id); } setN(v); }, 30);
    return () => clearInterval(id);
  }, [to]);
  return <>{n.toLocaleString()}{suffix}</>;
}

function About() {
  const { settings } = useStore(); const [page, setPage] = useState<any>(null);
  useEffect(() => { api("/pages/about-us").then(setPage); }, []);
  return (
    <div className={`${W} py-8`}>
      <Head eyebrow="About us" title="Food with a return address" text="We started with one question: why can't a family in Dhaka know which farm their ghee came from? Harvest is the answer, lot by lot." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {([[64, "", "Districts delivered"], [160, "+", "Pantry products"], [2400, "+", "Verified reviews"], [100, "%", "Lots lab tested"]] as any[]).map(([n, suf, l]) => (
          <div key={l} className="card p-7 text-center"><p className="text-4xl font-extrabold text-forest"><Counter to={n} suffix={suf} /></p>
            <p className="text-sm text-gray-500 font-bold mt-1.5">{l}</p></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-[24px] p-8">
          <h2 className="text-2xl font-extrabold text-forest mb-4">Our story</h2>
          <div className="prose-h">
            {(page?.body ? String(page.body).replace(/<[^>]+>/g, "").split(/\n+/) : [
              "Harvest began as a small sourcing desk buying mustard and ghee directly from village producers who were tired of middlemen — and customers who were tired of not knowing what was in the jar.",
              "Today we work with farms and small makers across Bangladesh: date groves in the south-west, hives at the forest edge, spice growers in the north, heritage rice from red soil. Each lot is tested before it is packed, and the reports stay public.",
              "No colour, no filler, no mystery. If a lot fails, it does not ship — even in peak season.",
            ]).filter(Boolean).map((p: string, i: number) => <p key={i}>{p}</p>)}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {([[I.leaf, "Named farms", "Every lot traces back to a place and a producer."],
             [I.shield, "Tested first", "Lab reports published, not promised."],
             [I.check, "Honest prices", "Savings in taka, discounts in the total — always."],
             [I.truck, "Nationwide", "All 64 districts, cash on delivery."]] as any[]).map(([d, t, x]) => (
            <div key={t} className="card p-6"><span className="w-12 h-12 rounded-2xl bg-cta/10 text-cta grid place-items-center"><Icon d={d} size={23} /></span>
              <h3 className="font-extrabold text-forest mt-3.5">{t}</h3><p className="text-sm text-gray-500 mt-1 leading-relaxed">{x}</p></div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-[24px] p-8 mb-4">
        <p className="eyebrow">How sourcing works</p>
        <div className="grid md:grid-cols-4 gap-6 mt-6">
          {[["01", "Seasonal buying", "We buy when the crop is right, not when a warehouse is empty."],
            ["02", "Lab testing", "Purity, moisture and adulteration checks on every lot."],
            ["03", "Small-batch packing", "Sealed fresh with the lot printed on the pack."],
            ["04", "Direct delivery", "From our store to your door, with tracking."]].map(([n, t, x]) => (
            <div key={n}><p className="text-3xl font-extrabold text-sun">{n}</p>
              <h3 className="font-extrabold text-forest mt-1.5">{t}</h3><p className="text-sm text-gray-500 mt-1 leading-relaxed">{x}</p></div>
          ))}
        </div>
      </div>
      <div className="-mx-4"><Flagship data={settings.flagship} /></div>
    </div>
  );
}

function FormCard({ fields, endpoint, cta, success, extra }: any) {
  const [f, setF] = useState<any>({}); const [done, setDone] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (done) return <div className="bg-white rounded-[24px] p-10 text-center">
    <span className="w-16 h-16 mx-auto rounded-full bg-cta/10 text-cta grid place-items-center"><Icon d={I.check} size={30} /></span>
    <h3 className="text-xl font-extrabold text-forest mt-4">{success}</h3>
    <p className="text-sm text-gray-500 mt-1.5">Our team replies within one working day.</p></div>;
  return (
    <form className="bg-white rounded-[24px] p-7 md:p-8" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setErr("");
      const r = await apiResult(endpoint, { method: "POST", body: JSON.stringify({ ...f, ...(extra || {}) }) });
      setBusy(false); r.ok ? setDone(true) : setErr(typeof r.error === "string" ? r.error : "Could not send — please try again.");
    }}>
      <div className="grid sm:grid-cols-2 gap-4">
        {fields.map(([k, label, type = "text", options]: any) => (
          <label key={k} className={type === "textarea" ? "sm:col-span-2" : ""}>
            <span className="text-sm font-bold text-forest">{label}</span>
            {type === "textarea"
              ? <textarea required={!/optional/i.test(label)} rows={4} className="input mt-1.5" onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              : type === "select"
              ? <select className="input mt-1.5" onChange={(e) => setF({ ...f, [k]: e.target.value })} defaultValue="">
                  <option value="" disabled>Select…</option>{options.map((o: string) => <option key={o}>{o}</option>)}</select>
              : <input required={!/optional/i.test(label)} type={type} className="input mt-1.5 !py-3" onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
          </label>
        ))}
      </div>
      {err && <p className="text-danger text-sm font-semibold mt-4">{err}</p>}
      <button disabled={busy} className="btn w-full bg-cta hover:bg-forest text-white py-4 mt-6 !rounded-xl">{busy ? "Sending…" : cta}</button>
    </form>
  );
}

function Contact() {
  const { settings } = useStore(); const st = settings.store || {};
  return (
    <div className={`${W} py-8`}>
      <Head eyebrow="Contact" title="Talk to a person" text="Order questions, product advice, or a pack that arrived wrong — we answer 10 AM to 9 PM, every day." />
      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-6 items-start">
        <div className="space-y-4">
          {([[I.phone, "Hotline", st.phone || st.hotline || STORE.hotline, `tel:${st.phone || st.hotline || STORE.hotline}`],
             [I.chat, "WhatsApp", "Fastest for order updates", `https://wa.me/${String(st.whatsapp || STORE.whatsapp).replace(/\D/g, "")}`],
             [I.pin, "Flagship store", `${settings.flagship?.address || STORE.address} · ${settings.flagship?.hours || "Daily 10 AM – 9 PM"}`],
             [I.check, "Email", st.email || STORE.email, `mailto:${st.email || STORE.email}`]] as any[]).map(([d, t, x, href]) => (
            <div key={t} className="card p-5 flex gap-4">
              <span className="w-12 h-12 rounded-2xl bg-forest text-sun grid place-items-center shrink-0"><Icon d={d} size={21} /></span>
              <div><h3 className="font-extrabold text-forest text-sm">{t}</h3>
                {href ? <a href={href} className="text-sm text-cta font-bold">{x}</a> : <p className="text-sm text-gray-500">{x}</p>}</div>
            </div>
          ))}
          <div className="rounded-[24px] overflow-hidden relative min-h-[210px] bg-[#DCE9DF]">
            <svg viewBox="0 0 500 260" className="w-full h-full absolute inset-0" preserveAspectRatio="xMidYMid slice" aria-label="Map illustration">
              <rect width="500" height="260" fill="#DCE9DF" />
              {[40, 95, 150, 205].map((y) => <path key={y} d={`M0 ${y} C150 ${y - 18} 330 ${y + 20} 500 ${y - 8}`} stroke="#fff" strokeWidth="14" fill="none" />)}
              {[70, 160, 260, 360, 440].map((x) => <path key={x} d={`M${x} 0 C${x + 16} 90 ${x - 14} 180 ${x + 8} 260`} stroke="#fff" strokeWidth="10" fill="none" />)}
              <path d="M0 232 C140 200 300 252 500 214" stroke="#9CC5DE" strokeWidth="20" fill="none" />
              <circle cx="258" cy="118" r="34" fill="#FFC61A" opacity=".45" />
              <path d="M258 148s-24-20-24-38a24 24 0 0 1 48 0c0 18-24 38-24 38z" fill="#0B4A30" /><circle cx="258" cy="110" r="9" fill="#FFC61A" />
            </svg>
            <p className="absolute bottom-3 left-3 bg-white rounded-full px-4 py-2 text-xs font-extrabold text-forest shadow">Mirpur-10, Dhaka — flagship store</p>
          </div>
        </div>
        <FormCard endpoint="/contact" cta="Send message" success="Message received"
          fields={[["name", "Name"], ["email", "Email", "email"], ["phone", "Phone", "tel"],
                   ["subject", "Subject", "select", ["Order question", "Product question", "Delivery", "Return or refund", "Corporate", "Other"]],
                   ["message", "Message", "textarea"]]} />
      </div>
    </div>
  );
}

function Corporate() {
  return (
    <div className={`${W} py-8`}>
      <Head eyebrow="Corporate deal" title="Gift boxes people actually cook with" text="Eid, Pohela Boishakh, onboarding kits and bulk pantry supply — tested products, your branding, delivered anywhere in Bangladesh." />
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {[["Essential", 1200, "Ghee or honey, two spices, gur — the classic thank-you box.", 42],
          ["Premium", 2500, "Ghee, honey, nuts, dates and a spice set in a keepsake box.", 120],
          ["Grand Harvest", 4500, "The full pantry: oils, honey, pickles, grains and sweets.", 20]].map(([t, price, x, hue]: any) => (
          <article key={t} className="card overflow-hidden">
            <div className="h-44"><PackArt hue={hue} sub={`${t} gift box`} seed={price} className="w-full h-full" /></div>
            <div className="p-6"><h3 className="font-extrabold text-forest text-lg">{t}</h3>
              <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">{x}</p>
              <p className="mt-3"><span className="text-xs text-gray-400 font-bold">FROM</span> <b className="text-xl text-forest">{tk(price)}</b> <span className="text-xs text-gray-400">/ box</span></p></div>
          </article>
        ))}
      </div>
      <h2 className="text-center text-sm font-extrabold tracking-widest text-gray-400 uppercase">Teams who have gifted with us</h2>
      <div className="flex flex-wrap justify-center gap-3 my-6">
        {["North Bank", "Delta Tech", "Rupsha Group", "City Health", "Padma Logistics", "Orbit Media", "Green Garments", "Summit Foods"].map((n) => (
          <span key={n} className="bg-white rounded-full px-6 py-3.5 font-extrabold text-forest/60 shadow-sm">{n}</span>))}
      </div>
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 items-start mt-10">
        <div className="space-y-4">
          {[["Corporate desk", "Quotes within one working day, samples on request."],
            ["Custom branding", "Your card and sleeve on every box, from 50 boxes."],
            ["Nationwide drop", "One address or five hundred employee addresses."]].map(([t, x]) => (
            <div key={t} className="card p-6"><h3 className="font-extrabold text-forest">{t}</h3><p className="text-sm text-gray-500 mt-1">{x}</p></div>))}
        </div>
        <FormCard endpoint="/corporate" cta="Request a quote" success="Quote request received"
          fields={[["name", "Full name"], ["company", "Company"], ["designation", "Designation"], ["email", "Work email", "email"],
                   ["phone", "Phone / WhatsApp", "tel"],
                   ["quantity", "Estimated quantity", "select", ["Under 50", "50–200", "200–500", "500–1,000", "1,000+"]],
                   ["budget", "Budget per box", "select", ["Under ৳1,500", "৳1,500–2,500", "৳2,500–4,000", "৳4,000+", "Not sure yet"]],
                   ["message", "Message", "textarea"]]} />
      </div>
    </div>
  );
}

const FALLBACK_JOBS = [
  { slug: "sourcing-executive", title: "Sourcing Executive", department: "Supply Chain", location: "Dhaka", type: "Full-time", description: "Buy seasonal lots directly from producers, keep lot records clean, and protect quality before price.", requirements: ["2+ years in food or agri sourcing", "Happy travelling to farms", "Spreadsheet-fluent"] },
  { slug: "customer-care-officer", title: "Customer Care Officer", department: "Customer Care", location: "Dhaka", type: "Full-time", description: "Answer calls and WhatsApp, confirm orders, and turn problems into repeat customers.", requirements: ["Clear Bangla and English", "Calm under pressure"] },
  { slug: "warehouse-supervisor", title: "Warehouse Supervisor", department: "Operations", location: "Gazipur", type: "Full-time", description: "Run picking, packing and dispatch so parcels leave the same day, correctly.", requirements: ["Warehouse team experience", "Inventory systems"] },
  { slug: "content-creator", title: "Content Creator", department: "Marketing", location: "Remote", type: "Part-time", description: "Tell farm stories honestly — short video, recipes and seasonal campaigns.", requirements: ["Portfolio required", "Food lover"] },
];

function Career() {
  const [jobs, setJobs] = useState<any[]>(FALLBACK_JOBS);
  const [q, setQ] = useState(""); const [dept, setDept] = useState(""); const [loc, setLoc] = useState(""); const [type, setType] = useState("");
  const [open, setOpen] = useState<any>(null);
  useEffect(() => {
    const u = new URLSearchParams();
    if (q) u.set("q", q); if (dept) u.set("department", dept); if (loc) u.set("location", loc); if (type) u.set("type", type);
    const id = setTimeout(() => api(`/jobs?${u}`).then((d) => {
      const list = Array.isArray(d) ? d : d?.jobs;
      if (Array.isArray(list)) setJobs(list);
      else setJobs(FALLBACK_JOBS.filter((j) => (!q || (j.title + j.department).toLowerCase().includes(q.toLowerCase())) && (!dept || j.department === dept) && (!loc || j.location === loc) && (!type || j.type === type)));
    }), 250);
    return () => clearTimeout(id);
  }, [q, dept, loc, type]);
  const opts = (k: string) => [...new Set(FALLBACK_JOBS.map((j: any) => j[k]))];
  if (open) return <JobDetail job={open} back={() => setOpen(null)} />;
  return (
    <div className={`${W} py-8`}>
      <Head eyebrow="Career" title="Work where food is taken seriously" text={`${jobs.length} open role${jobs.length === 1 ? "" : "s"} across sourcing, operations, care and marketing.`} />
      <div className="bg-white rounded-2xl p-4 grid md:grid-cols-4 gap-3 mb-6">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search keyword…" className="input" />
        {([["Department", dept, setDept, opts("department")], ["Location", loc, setLoc, opts("location")], ["Type", type, setType, opts("type")]] as any[]).map(([l, v, set, o]) => (
          <select key={l} value={v} onChange={(e) => set(e.target.value)} className="input">
            <option value="">All {l.toLowerCase()}s</option>{o.map((x: string) => <option key={x}>{x}</option>)}</select>
        ))}
      </div>
      {!jobs.length ? <p className="text-center text-gray-400 py-16">No roles match — try clearing a filter.</p>
      : <div className="space-y-3.5">{jobs.map((j) => (
        <button key={j.slug} onClick={async () => setOpen((await api(`/jobs/${j.slug}`)) || j)}
          className="card w-full text-left p-6 flex flex-wrap items-center gap-4 hover:shadow-lg transition">
          <div className="flex-1 min-w-[220px]"><p className="text-[11px] font-extrabold uppercase tracking-wider text-save">{j.department}</p>
            <h3 className="text-lg font-extrabold text-forest mt-0.5">{j.title}</h3></div>
          {[j.location, j.type, j.deadline && `Apply by ${j.deadline}`].filter(Boolean).map((x: string) => (
            <span key={x} className="bg-cream rounded-full px-3.5 py-1.5 text-xs font-bold text-gray-600">{x}</span>))}
          <span className="btn bg-forest text-white px-5 py-2.5 text-sm">View & apply</span>
        </button>
      ))}</div>}
    </div>
  );
}

function JobDetail({ job, back }: any) {
  return (
    <div className={`${W} py-8`}>
      <button onClick={back} className="text-sm font-bold text-cta mb-5">← All roles</button>
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 items-start">
        <div className="bg-white rounded-[24px] p-8">
          <p className="eyebrow">{job.department}</p>
          <h1 className="text-3xl font-extrabold text-forest mt-1.5">{job.title}</h1>
          <div className="flex flex-wrap gap-2 mt-4">
            {[job.location, job.type, job.salary, job.deadline && `Deadline ${job.deadline}`].filter(Boolean).map((x: string) => (
              <span key={x} className="bg-cream rounded-full px-3.5 py-1.5 text-xs font-bold text-gray-600">{x}</span>))}
          </div>
          <div className="prose-h mt-6">{String(job.description || job.body || "").replace(/<[^>]+>/g, "").split(/\n+/).filter(Boolean).map((p: string, i: number) => <p key={i}>{p}</p>)}</div>
          {!!(job.requirements?.length) && <>
            <h3 className="font-extrabold text-forest mt-6 mb-3">What you bring</h3>
            <ul className="space-y-2.5">{(Array.isArray(job.requirements) ? job.requirements : String(job.requirements).split(/\n/)).map((r: string) => (
              <li key={r} className="flex gap-2.5 text-sm text-gray-600"><span className="text-cta"><Icon d={I.check} size={16} /></span>{r}</li>))}</ul>
          </>}
        </div>
        <div><h2 className="text-xl font-extrabold text-forest mb-4">Apply for this role</h2>
          <FormCard endpoint={`/jobs/${job.slug}/apply`} cta="Submit application" success="Application received"
            fields={[["name", "Full name"], ["email", "Email", "email"], ["phone", "Mobile", "tel"],
                     ["resume_url", "CV link (optional)"], ["cover_letter", "Why you, briefly", "textarea"]]} /></div>
      </div>
    </div>
  );
}

function LabReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  useEffect(() => {
    api("/lab-reports").then((d) => setReports(Array.isArray(d) && d.length ? d : d?.reports?.length ? d.reports : [
      { title: "Granular Gawa Ghee — purity & moisture", product: "Ghee & Oil", lab: "Accredited food lab, Dhaka", date: "2026-11-20", result: "Passed" },
      { title: "Sundarbans Honey — adulteration screen", product: "Natural Honey", lab: "Accredited food lab, Dhaka", date: "2026-11-08", result: "Passed" },
      { title: "Cold-Pressed Mustard Oil — erucic & purity", product: "Ghee & Oil", lab: "University food science lab", date: "2026-10-26", result: "Passed" },
      { title: "Spice range — colour & heavy metals", product: "Spices", lab: "Accredited food lab, Dhaka", date: "2026-10-12", result: "Passed" },
    ]));
    api("/certifications").then((d) => setCerts(Array.isArray(d) ? d : d?.certifications || []));
  }, []);
  return (
    <div className={`${W} py-8`}>
      <Head eyebrow="Purity assurance" title="Lab Test Reports" text="Every lot is tested before packing. Here are the reports — read them, download them, ask us about them." />
      <div className="grid md:grid-cols-2 gap-4 mb-10">
        {reports.map((r, i) => (
          <article key={r.id ?? i} className="card p-6 flex gap-5">
            <span className="w-16 h-20 rounded-xl bg-cream border border-[#e2d5b8] grid place-items-center text-cta shrink-0"><Icon d={I.shield} size={28} /></span>
            <div className="flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-save">{r.product || r.category || "Lab report"}</p>
              <h3 className="font-extrabold text-forest leading-snug mt-0.5">{r.title}</h3>
              <p className="text-xs text-gray-400 mt-1.5">{r.lab}{r.date || r.tested_at ? ` · ${new Date(r.date || r.tested_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : ""}</p>
              <span className="inline-block bg-cta/10 text-cta text-[11px] font-extrabold px-2.5 py-1 rounded-full mt-2">✓ {r.result || "Passed"}</span>
              <div className="flex gap-2 mt-3.5">
                {r.url || r.pdf_url || r.file_url
                  ? <><a href={r.url || r.pdf_url || r.file_url} target="_blank" rel="noreferrer" className="btn bg-forest text-white px-5 py-2.5 text-sm">View</a>
                      <a href={r.url || r.pdf_url || r.file_url} download className="btn border-2 border-forest text-forest px-5 py-2 text-sm">Download PDF</a></>
                  : <span className="text-xs text-gray-400 font-semibold">Ask us on WhatsApp and we will send the PDF for your lot.</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
      {!!certs.length && <div className="flex flex-wrap gap-3 justify-center mb-10">
        {certs.map((c: any, i: number) => <span key={i} className="bg-white rounded-full px-5 py-3 text-sm font-extrabold text-forest shadow-sm flex gap-2 items-center">
          <span className="text-cta"><Icon d={I.shield} size={16} /></span>{typeof c === "string" ? c : c.name}</span>)}
      </div>}
      <div className="max-w-3xl mx-auto space-y-3">
        <h2 className="text-2xl font-extrabold text-forest text-center mb-5">Common questions</h2>
        {[["How often do you test?", "Every incoming lot, before packing — not once a year for the brochure."],
          ["What happens when a lot fails?", "It does not ship. That is why seasonal products sometimes sell out early."],
          ["Can I see the report for my exact pack?", "Yes — send the lot number printed on the seal and we will share that lot's report."],
          ["Who does the testing?", "Accredited third-party food laboratories in Bangladesh, named on each report."]].map(([q, a]) => (
          <details key={q} className="bg-white rounded-2xl px-6 py-5 group">
            <summary className="font-extrabold text-forest cursor-pointer list-none flex justify-between">{q}<span className="text-cta">+</span></summary>
            <p className="text-sm text-gray-500 mt-2.5 leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function Track() {
  const { user } = useStore();
  const [f, setF] = useState({ order_number: "", phone: "" });
  const [order, setOrder] = useState<any>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    if (u.get("order")) setF((x) => ({ order_number: x.order_number || u.get("order") || "", phone: x.phone || u.get("phone") || user?.phone || "" }));
  }, [user?.phone]);
  const submit = async (e: any) => {
    e.preventDefault(); setBusy(true); setErr(""); setOrder(null);
    const r = await apiResult(`/orders/track?order_number=${encodeURIComponent(f.order_number.trim())}&phone=${encodeURIComponent(f.phone.trim())}`);
    setBusy(false);
    r.ok ? setOrder(r.data) : setErr("We could not find that order. Check the order number and the mobile number you ordered with.");
  };
  const steps = order?.timeline?.length ? order.timeline
    : ["Order placed", "Confirmed", "Packed", "Out for delivery", "Delivered"].map((label, i) => ({
        label, done: i <= Math.max(0, ["pending", "confirmed", "packed", "shipped", "delivered"].indexOf(String(order?.status || "").toLowerCase())) }));
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <span className="w-16 h-16 mx-auto rounded-full bg-forest text-sun grid place-items-center"><Icon d={I.truck} size={30} /></span>
        <h1 className="text-4xl font-extrabold text-forest mt-4">Track Your Shipment</h1>
        <p className="text-gray-500 mt-2 text-sm">Your order number is on the confirmation screen and SMS.</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-[24px] p-7 grid sm:grid-cols-[1fr_1fr_auto] gap-3">
        <input required value={f.order_number} onChange={(e) => setF({ ...f, order_number: e.target.value })} placeholder="Order number (e.g. HF-261222-AB12CD)" className="input !py-3.5" />
        <input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="Mobile number" className="input !py-3.5" inputMode="tel" />
        <button disabled={busy} className="btn bg-cta text-white px-8 py-3.5">{busy ? "Looking…" : "Track"}</button>
      </form>
      {err && <p className="text-danger text-sm font-semibold bg-white rounded-2xl p-5 mt-4">{err}</p>}
      {order && (
        <div className="bg-white rounded-[24px] p-7 md:p-8 mt-5">
          <div className="flex flex-wrap justify-between gap-3">
            <div><p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Order</p>
              <h2 className="text-2xl font-extrabold text-forest">{order.order_number}</h2></div>
            <span className="bg-sun/30 text-pine font-extrabold text-sm px-4 py-2 rounded-full h-fit capitalize">{String(order.status || "pending").replace(/_/g, " ")}</span>
          </div>
          <div className="mt-8">
            {steps.map((st: any, i: number) => {
              const done = st.done ?? st.completed ?? !!st.at;
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${done ? "bg-cta text-white" : "bg-cream text-gray-300"}`}><Icon d={I.check} size={16} /></span>
                    {i < steps.length - 1 && <span className={`w-0.5 h-9 ${done ? "bg-cta" : "bg-[#eee2c8]"}`} />}
                  </div>
                  <div className="pb-6"><p className={`font-extrabold ${done ? "text-forest" : "text-gray-300"}`}>{st.label || st.status || st.title}</p>
                    {(st.at || st.date) && <p className="text-xs text-gray-400">{new Date(st.at || st.date).toLocaleString()}</p>}
                    {st.note && <p className="text-sm text-gray-500">{st.note}</p>}</div>
                </div>
              );
            })}
          </div>
          {!!order.lines?.length && <div className="border-t border-cream pt-5 space-y-2">
            {order.lines.map((l: any, i: number) => (
              <p key={i} className="flex justify-between text-sm"><span className="text-gray-600">{l.title} × {l.qty}</span><b className="text-forest">{tk(l.total ?? l.price * l.qty)}</b></p>))}
            <p className="flex justify-between font-extrabold text-forest pt-2"><span>Total{order.payment_method ? ` · ${String(order.payment_method).toUpperCase()}` : ""}</span><span>{tk(order.total)}</span></p>
          </div>}
        </div>
      )}
    </div>
  );
}

function Generic({ slug }: { slug: string }) {
  const [page, setPage] = useState<any>(STATIC[slug] || undefined);
  useEffect(() => {
    api(`/pages/${slug}`).then(async (d) => {
      if (d?.title) return setPage(d);
      const job = await api(`/jobs/${slug}`);
      if (job?.title) return setPage({ job });
      setPage((p: any) => p || null);
    });
  }, [slug]);
  if (page === undefined) return <div className={`${W} py-16`}><div className="card h-72 animate-pulse" /></div>;
  if (!page) return <div className="max-w-3xl mx-auto px-4 py-24 text-center">
    <h1 className="text-3xl font-extrabold text-forest">Page not found</h1>
    <Link href="/collections" className="btn inline-block bg-cta text-white px-7 py-3 mt-6">Continue shopping</Link></div>;
  if (page.job) return <JobDetail job={page.job} back={() => location.assign("/pages/career")} />;
  const blocks = String(page.body || "").replace(/<[^>]+>/g, "").split(/\n\n+/).filter(Boolean);
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <p className="eyebrow">Harvest Food Service</p>
      <h1 className="text-4xl font-extrabold text-forest mt-2">{page.title}</h1>
      <div className="bg-white rounded-[24px] p-8 mt-7 prose-h">
        {blocks.map((b: string, i: number) => {
          const [first, ...rest] = b.split("\n");
          return rest.length && first.length < 60
            ? <div key={i}><h2>{first}</h2><p>{rest.join(" ")}</p></div>
            : <p key={i}>{b}</p>;
        })}
      </div>
    </div>
  );
}
