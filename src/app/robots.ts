import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app-info";

/** Everyone may read the site, assistants included. The planner's own pages ask not to be listed: without data they are empty. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
