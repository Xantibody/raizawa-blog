import { defineHead } from "void";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../lib/config";
import { pageHead } from "../lib/head";

const head = defineHead(() =>
  pageHead({
    description: SITE_DESCRIPTION,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      description: SITE_DESCRIPTION,
      name: SITE_TITLE,
      url: SITE_URL,
    },
    ogUrl: SITE_URL,
    title: SITE_TITLE,
  }),
);

export { head };
