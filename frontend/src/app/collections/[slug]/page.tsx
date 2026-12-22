import type { Metadata } from "next";
import { Listing } from "@/components/listing";
export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) };
}
export default async function Page({ params }: any) { const { slug } = await params; return <Listing key={slug} mode="collection" slug={slug} />; }
