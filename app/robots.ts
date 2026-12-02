
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap:
      "https://oigo-trading-git-main-gideonoigo3-4522.vercel.app/sitemap.xml",
  };
}
