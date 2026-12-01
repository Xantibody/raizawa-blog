import type { HeadConfig } from "void";
import { FAVICON_URL, SITE_TITLE, SITE_URL } from "./config";
import type { PostMeta } from "./posts";

interface JsonLd {
  "@context": string;
  "@type": string;
  [key: string]: unknown;
}

interface PageHeadOptions {
  description: string;
  jsonLd?: JsonLd;
  ogType?: "website" | "article";
  ogUrl: string;
  title: string;
}

const jsonLdScript = (jsonLd: JsonLd | undefined): HeadConfig["script"] => {
  if (jsonLd === undefined) {
    return [];
  }
  return [{ innerHTML: JSON.stringify(jsonLd), type: "application/ld+json" }];
};

// Every page carries the same OGP, feed and canonical tags; only these values differ
const pageHead = ({
  description,
  jsonLd,
  ogType = "website",
  ogUrl,
  title,
}: PageHeadOptions): HeadConfig => ({
  link: [
    { href: "/feed.xml", rel: "alternate", title: SITE_TITLE, type: "application/rss+xml" },
    { href: ogUrl, rel: "canonical" },
    { href: FAVICON_URL, rel: "icon" },
  ],
  meta: [
    { content: description, name: "description" },
    { content: title, property: "og:title" },
    { content: description, property: "og:description" },
    { content: ogType, property: "og:type" },
    { content: ogUrl, property: "og:url" },
    { content: SITE_TITLE, property: "og:site_name" },
    { content: "summary", name: "twitter:card" },
  ],
  script: jsonLdScript(jsonLd),
  title,
});

// A post is published under /posts, /tag/<t>/posts and /category/<c>/posts; only ogUrl
// Follows the route, the JSON-LD always names the /posts URL
const postHead = (meta: PostMeta, ogUrl: string): HeadConfig =>
  pageHead({
    description: `${meta.title} - ${SITE_TITLE}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      author: { "@type": "Person", name: "r-aizawa" },
      dateModified: meta.updatedAt,
      datePublished: meta.createdAt,
      headline: meta.title,
      url: `${SITE_URL}/posts/${meta.slug}`,
    },
    ogType: "article",
    ogUrl,
    title: `${meta.title} - ${SITE_TITLE}`,
  });

export { pageHead, postHead };
