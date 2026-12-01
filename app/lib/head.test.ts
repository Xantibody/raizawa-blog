import { describe, expect, it } from "vite-plus/test";
import { FAVICON_URL, SITE_TITLE, SITE_URL } from "./config";
import { pageHead, postHead } from "./head";
import type { PostMeta } from "./posts";

const metaContent = (head: ReturnType<typeof pageHead>, key: string): string | undefined =>
  head.meta?.find((entry) => entry.name === key || entry.property === key)?.content;

const jsonLdOf = (head: ReturnType<typeof pageHead>): object => {
  const script = head.script?.find((entry) => entry.type === "application/ld+json");
  if (script?.innerHTML === undefined) {
    throw new Error("No JSON-LD script");
  }
  const parsed: unknown = JSON.parse(script.innerHTML);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("JSON-LD is not an object");
  }
  return parsed;
};

describe("pageHead", () => {
  const head = pageHead({
    description: "説明",
    ogUrl: `${SITE_URL}/tag`,
    title: `タグ一覧 - ${SITE_TITLE}`,
  });

  it("should use the title for <title> and og:title", () => {
    expect(head.title).toBe(`タグ一覧 - ${SITE_TITLE}`);
    expect(metaContent(head, "og:title")).toBe(`タグ一覧 - ${SITE_TITLE}`);
  });

  it("should use the description for the description and og:description", () => {
    expect(metaContent(head, "description")).toBe("説明");
    expect(metaContent(head, "og:description")).toBe("説明");
  });

  it("should default og:type to website", () => {
    expect(metaContent(head, "og:type")).toBe("website");
  });

  it("should point og:url and the canonical link at ogUrl", () => {
    expect(metaContent(head, "og:url")).toBe(`${SITE_URL}/tag`);
    expect(head.link).toContainEqual({ href: `${SITE_URL}/tag`, rel: "canonical" });
  });

  it("should name the site and the summary card", () => {
    expect(metaContent(head, "og:site_name")).toBe(SITE_TITLE);
    expect(metaContent(head, "twitter:card")).toBe("summary");
  });

  it("should link the RSS feed and the favicon", () => {
    expect(head.link).toContainEqual({
      href: "/feed.xml",
      rel: "alternate",
      title: SITE_TITLE,
      type: "application/rss+xml",
    });
    expect(head.link).toContainEqual({ href: FAVICON_URL, rel: "icon" });
  });

  it("should add no script without JSON-LD", () => {
    expect(head.script).toEqual([]);
  });

  it("should serialise JSON-LD into one script", () => {
    const withJsonLd = pageHead({
      description: "説明",
      jsonLd: { "@context": "https://schema.org", "@type": "WebSite", url: SITE_URL },
      ogUrl: SITE_URL,
      title: SITE_TITLE,
    });
    expect(withJsonLd.script).toHaveLength(1);
    expect(jsonLdOf(withJsonLd)).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      url: SITE_URL,
    });
  });
});

describe("postHead", () => {
  const meta: PostMeta = {
    category: "ぎじゅつ",
    createdAt: "2024-01-15T10:30:00+09:00",
    slug: "2024/01/test-post",
    tags: ["Rust"],
    title: 'Test <script> & "quotes"',
    updatedAt: "2024-02-20T15:00:00+09:00",
  };
  const ogUrl = `${SITE_URL}/tag/Rust/posts/2024/01/test-post`;
  const head = postHead(meta, ogUrl);

  it("should suffix the post title with the site title", () => {
    expect(head.title).toBe(`${meta.title} - ${SITE_TITLE}`);
    expect(metaContent(head, "description")).toBe(`${meta.title} - ${SITE_TITLE}`);
  });

  it("should mark the page as an article at the route it is served from", () => {
    expect(metaContent(head, "og:type")).toBe("article");
    expect(metaContent(head, "og:url")).toBe(ogUrl);
  });

  it("should describe the post as a BlogPosting under /posts", () => {
    expect(jsonLdOf(head)).toEqual({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      author: { "@type": "Person", name: "r-aizawa" },
      dateModified: meta.updatedAt,
      datePublished: meta.createdAt,
      headline: meta.title,
      url: `${SITE_URL}/posts/${meta.slug}`,
    });
  });

  it("should keep the JSON-LD keys sorted", () => {
    expect(Object.keys(jsonLdOf(head))).toEqual([
      "@context",
      "@type",
      "author",
      "dateModified",
      "datePublished",
      "headline",
      "url",
    ]);
  });
});
