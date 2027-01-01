import type { MetadataRoute } from "next";
import { getPublishedProducts, getPublishedPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [products, posts] = await Promise.all([
    // STRICT: Only buy and pharmacy_only products in sitemap — NEVER reference medicines!
    getPublishedProducts({ modes: ["buy", "pharmacy_only"] }),
    getPublishedPosts(),
  ]);

  const staticPaths = [
    "",
    "/shop",
    "/c/cosmetics",
    "/c/supplements",
    "/pharmacies",
    "/about",
    "/quality",
    "/team",
    "/journal",
    "/contact",
    "/report-adverse-event",
    "/legal/terms",
    "/legal/privacy",
    "/legal/returns",
    "/legal/shipping",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const p of staticPaths) {
    entries.push({
      url: `${baseUrl}${p || "/"}`,
      changeFrequency: "weekly",
      priority: p === "" ? 1 : 0.7,
      alternates: {
        languages: {
          ar: `${baseUrl}${p || "/"}`,
          en: `${baseUrl}/en${p}`,
        },
      },
    });
  }

  for (const prod of products) {
    entries.push({
      url: `${baseUrl}/p/${prod.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: {
          ar: `${baseUrl}/p/${prod.slug}`,
          en: `${baseUrl}/en/p/${prod.slug}`,
        },
      },
    });
  }

  for (const post of posts) {
    entries.push({
      url: `${baseUrl}/journal/${post.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
      alternates: {
        languages: {
          ar: `${baseUrl}/journal/${post.slug}`,
          en: `${baseUrl}/en/journal/${post.slug}`,
        },
      },
    });
  }

  return entries;
}
