import type { Metadata } from "next";
import { Poppins, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/store";
import { Shell } from "@/components/shell";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-poppins", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001"),
  title: { default: "Harvest Food Service – Pure pantry food, delivered nationwide", template: "%s – Harvest Food Service" },
  description: "Lab-tested ghee, honey, spices, gur, pickles and whole grains sourced from Bangladeshi farms. Cash on delivery in all 64 districts, free shipping over ৳2,500.",
  openGraph: { siteName: "Harvest Food Service", type: "website", locale: "en_BD" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${hind.variable}`}>
      <head>
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M50 3 92 14v38c0 24-18 38-42 45C26 90 8 76 8 52V14z' fill='%23063B28'/%3E%3Ccircle cx='50' cy='38' r='15' fill='%23FFC61A'/%3E%3Cpath d='M18 78q16-14 32-4 16-10 32 4v6H18z' fill='%2316A34A'/%3E%3C/svg%3E" />
      </head>
      <body><StoreProvider><Shell>{children}</Shell></StoreProvider></body>
    </html>
  );
}
