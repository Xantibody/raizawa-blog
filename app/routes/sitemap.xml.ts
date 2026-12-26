import { defineHandler } from "void";
import { SITE_URL } from "../lib/config";
import { getAllPosts, getCategories, getTags, getTotalPages } from "../lib/posts";
import type { PostMeta } from "../lib/posts";

const SECOND_PAGE = 2;

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const formatter = new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Tokyo",
    year: "numeric",
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
};

const buildPaginationUrls = (totalPages: number): string[] =>
  Array.from(
    { length: totalPages - 1 },
    (_unused, index) => `  <url>
    <loc>${SITE_URL}/page/${index + SECOND_PAGE}</loc>
  </url>`,
  );

const buildStaticUrls = (totalPages: number): string[] => [
  `  <url>
    <loc>${SITE_URL}</loc>
  </url>`,
  ...buildPaginationUrls(totalPages),
  `  <url>
    <loc>${SITE_URL}/category</loc>
  </url>`,
  `  <url>
    <loc>${SITE_URL}/tag</loc>
  </url>`,
  `  <url>
    <loc>${SITE_URL}/coffee</loc>
  </url>`,
];

const buildPostUrls = (posts: PostMeta[]): string[] =>
  posts.map(
    (post) => `  <url>
    <loc>${SITE_URL}/posts/${post.slug}</loc>
    <lastmod>${formatDate(post.updatedAt)}</lastmod>
  </url>`,
  );

const buildCategoryUrls = (categories: string[]): string[] =>
  categories.map(
    (category) => `  <url>
    <loc>${SITE_URL}/category/${category}</loc>
  </url>`,
  );

const buildTagUrls = (tags: string[]): string[] =>
  tags.map(
    (tag) => `  <url>
    <loc>${SITE_URL}/tag/${tag}</loc>
  </url>`,
  );

export const GET = defineHandler((c) => {
  const urls = [
    ...buildStaticUrls(getTotalPages()),
    ...buildPostUrls(getAllPosts()),
    ...buildCategoryUrls(getCategories()),
    ...buildTagUrls(getTags()),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  c.header("Content-Type", "application/xml; charset=utf-8");
  return c.body(xml);
});
