"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { tk } from "@/lib/api";
import { I, Icon } from "@/components/ui";

export default function Confirmation({ params }: { params: Promise<{ n: string }> }) {
  const { n } = use(params);
  const [o, setO] = useState<any>(null);
  useEffect(() => {
    document.title = `Order ${n} confirmed – Harvest Food Service`;
    try { const last = JSON.parse(sessionStorage.getItem("harvest_last_order") || "null"); setO(last?.order_number === n ? last : null); } catch {}
  }, [n]);
  return (
    <div className="max-w-2xl mx-auto px-4 py-14">
      <div className="text-center">
        <span className="w-20 h-20 mx-auto rounded-full bg-cta text-white grid place-items-center shadow-lg"><Icon d={I.check} size={38} /></span>
        <h1 className="text-4xl font-extrabold text-forest mt-5">Order confirmed</h1>
        <p className="text-gray-500 mt-2.5">Dhonnobad{o?.name ? `, ${o.name.split(" ")[0]}` : ""}. We will call{o?.mobile ? ` ${o.mobile}` : ""} to confirm before dispatch.</p>
        <p className="inline-block bg-white border-2 border-dashed border-cta/50 rounded-2xl px-7 py-3.5 mt-6">
          <span className="text-[11px] font-extrabold tracking-widest text-gray-400 block">ORDER NUMBER</span>
          <b className="text-2xl text-forest tracking-wide">{o?.order_number || n}</b></p>
      </div>
      {o && (
        <div className="bg-white rounded-[24px] p-7 mt-8">
          {!!o.lines?.length && <div className="space-y-2.5 pb-5 border-b border-cream">
            {o.lines.map((l: any, i: number) => (
              <p key={i} className="flex justify-between gap-3 text-sm">
                <span className="text-gray-600">{l.title} × {l.qty}{(l.is_gift || l.price === 0) && <b className="text-cta text-[11px] ml-2">FREE GIFT</b>}</span>
                <b className="text-forest">{tk(l.total ?? l.price * l.qty)}</b></p>
            ))}
          </div>}
          <div className="space-y-2 pt-5 text-sm">
            {([["Subtotal", tk(o.subtotal)], ["Shipping", o.shipping ? tk(o.shipping) : "FREE"],
               o.coupon_discount ? ["Coupon discount", `−${tk(o.coupon_discount)}`] : null,
               o.prepaid_discount ? ["Prepaid discount", `−${tk(o.prepaid_discount)}`] : null,
               ["Payment", o.payment === "bkash" ? "bKash prepaid" : o.payment === "online" ? "Online" : "Cash on delivery"],
               o.district ? ["District", o.district] : null].filter(Boolean) as any[]).map(([l, v]) => (
              <p key={l} className="flex justify-between"><span className="text-gray-500">{l}</span><b className="text-forest">{v}</b></p>
            ))}
            <p className="flex justify-between text-xl pt-3 border-t border-cream"><span className="font-extrabold text-forest">Total</span><b className="text-forest">{tk(o.total)}</b></p>
            {o.payment !== "bkash" && o.payment !== "online" && <p className="text-xs text-gray-400">Please keep {tk(o.total)} ready for the delivery person.</p>}
          </div>
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-3 mt-6">
        <Link href={`/pages/track-your-shipment?order=${o?.order_number || n}${o?.mobile ? `&phone=${o.mobile}` : ""}`}
          className="btn bg-forest text-white py-4 text-center !rounded-xl">Track this order</Link>
        <Link href="/collections" className="btn border-2 border-forest text-forest py-3.5 text-center !rounded-xl">Continue shopping</Link>
      </div>
    </div>
  );
}
