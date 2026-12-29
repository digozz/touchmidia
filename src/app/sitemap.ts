import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/contact";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, priority: 1.0, changeFrequency: "weekly" },
    {
      url: `${SITE_URL}/jogos-para-eventos`,
      priority: 0.9,
      changeFrequency: "monthly",
    },
    {
      url: `${SITE_URL}/politica-de-privacidade`,
      priority: 0.3,
      changeFrequency: "yearly",
    },
    {
      url: `${SITE_URL}/termos-de-uso`,
      priority: 0.3,
      changeFrequency: "yearly",
    },
  ];

  return pages.map((page) => ({ ...page, lastModified }));
}
