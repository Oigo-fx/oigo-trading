
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap:
      "https://oigo-trading-3v6kyp3eb-gideonoigo3-4522.vercel.app/sitemap.xml",
  };
}
