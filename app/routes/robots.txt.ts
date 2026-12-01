import { defineHandler } from "void";
import { SITE_URL } from "../lib/config";

export const GET = defineHandler((c) => {
  const robotsTxt = `User-agent: *
Allow: /
Sitemap: ${SITE_URL}/sitemap.xml`;

  return c.text(robotsTxt);
});
