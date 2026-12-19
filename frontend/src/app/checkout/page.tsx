"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/store";
/** Checkout is a modal in this store; this route just opens it. */
export default function Page() {
  const { setCheckoutOpen } = useStore(); const router = useRouter();
  useEffect(() => { router.replace("/collections"); const id = setTimeout(() => setCheckoutOpen(true), 350); return () => clearTimeout(id); }, []);
  return <p className="p-16 text-center text-gray-400">Opening checkout…</p>;
}
