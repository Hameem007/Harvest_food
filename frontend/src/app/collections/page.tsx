import type { Metadata } from "next";
import { Listing } from "@/components/listing";
export const metadata: Metadata = { title: "All Products" };
export default function Page() { return <Listing mode="all" />; }
