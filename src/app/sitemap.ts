import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://logicek.vercel.app"
  ).replace(/\/+$/, "");
  const now = new Date();

  return [
    { url: `${baseUrl}/`, lastModified: now, priority: 1.0 },
    { url: `${baseUrl}/kamus`, lastModified: now, priority: 0.8 },
    { url: `${baseUrl}/riwayat`, lastModified: now, priority: 0.6 },
    { url: `${baseUrl}/analitik`, lastModified: now, priority: 0.7 },
    { url: `${baseUrl}/bandingkan`, lastModified: now, priority: 0.8 },
  ];
}
