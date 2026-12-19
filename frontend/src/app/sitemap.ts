import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/data/fallback";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const api = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api";
  const paths = ["", "/collections", "/blogs/news", ...CATEGORIES.map((c) => `/collections/${c.slug}`),
    ...["about-us","corporate-deal","career","contact","lab-test-report","terms-conditions","return-refund-policy"].map((p) => `/pages/${p}`)];
  try {
    const [products, blog] = await Promise.all([
      fetch(`${api}/collections/all?per_page=500`, { signal: AbortSignal.timeout(4000) }).then((r) => r.json()).catch(() => null),
      fetch(`${api}/blog`, { signal: AbortSignal.timeout(4000) }).then((r) => r.json()).catch(() => null),
    ]);
    (products?.products || []).forEach((p: any) => paths.push(`/products/${p.slug}`));
    (Array.isArray(blog) ? blog : blog?.posts || []).forEach((p: any) => paths.push(`/blogs/news/${p.slug}`));
  } catch { /* backend offline: static routes still ship */ }
  return paths.map((p) => ({ url: `${base}${p}`, changeFrequency: p === "" ? "daily" : "weekly", priority: p === "" ? 1 : 0.7 }));
}
