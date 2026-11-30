import { matter } from "gray-matter-es";
import gitTimestamps from "virtual:git-timestamps";
import { renderMarkdown } from "./markdown";
import type { TocItem } from "./toc";

// Type definitions
interface PostMeta {
  category: string;
  createdAt: string;
  slug: string;
  tags: string[];
  title: string;
  updatedAt: string;
}

interface Post {
  content: string;
  html: string;
  meta: PostMeta;
  toc: TocItem[];
}

interface SlugParts {
  month: string;
  slug: string;
  year: string;
}

const parseSlugParts = (fullSlug: string): SlugParts => {
  const [year, month, slug] = fullSlug.split("/");
  if (year === undefined || month === undefined || slug === undefined) {
    throw new Error(`Invalid slug format: ${fullSlug}`);
  }
  return { month, slug, year };
};

const isValidParam = (param: string | undefined): param is string =>
  param !== undefined && param !== "";

// Import all markdown files at build time
const markdownFiles = import.meta.glob<string>("../posts/**/*.md", {
  eager: true,
  import: "default",
  query: "?raw",
});

// Extract slug from file path
const getSlugFromPath = (path: string): string => {
  const match = /\.\.\/posts\/(\d{4})\/(\d{2})\/(.+)\.md$/u.exec(path);
  if (match === null) {
    throw new Error(`Invalid post path: ${path}`);
  }
  const [, year, month, slug] = match;
  return `${year}/${month}/${slug}`;
};

const getStringField = (
  data: Record<string, unknown>,
  key: string,
  defaultValue: string,
): string => {
  const value = data[key];
  if (typeof value === "string") {
    return value;
  }
  return defaultValue;
};

const getTagsField = (data: Record<string, unknown>): string[] => {
  const value = data.tags;
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  return [];
};

// Parse post metadata from frontmatter + git timestamps
const parsePostMeta = (slug: string, data: Record<string, unknown>): PostMeta => {
  const category = getStringField(data, "category", "");
  const createdAt = getStringField(data, "createdAt", "");
  if (createdAt === "") {
    throw new Error(`Missing required "createdAt" field for post slug "${slug}".`);
  }
  const tags = getTagsField(data);
  const title = getStringField(data, "title", slug);

  const updatedAt = gitTimestamps[slug];
  if (updatedAt === undefined) {
    throw new Error(`Missing git timestamps for post slug "${slug}".`);
  }

  return { category, createdAt, slug, tags, title, updatedAt };
};

// Build posts metadata (synchronous, no HTML rendering)
const postsMetaCache: PostMeta[] = [];
let metaCacheInitialized = false;

const initMetaCache = (): void => {
  if (metaCacheInitialized) {
    return;
  }

  for (const [path, content] of Object.entries(markdownFiles)) {
    const slug = getSlugFromPath(path);
    const { data } = matter(content);
    const meta = parsePostMeta(slug, data);

    postsMetaCache.push(meta);
  }

  // Sort by createdAt descending
  postsMetaCache.sort((postA, postB) => {
    const dateA = new Date(postA.createdAt);
    const dateB = new Date(postB.createdAt);
    return dateB.getTime() - dateA.getTime();
  });

  metaCacheInitialized = true;
};

// Public API
const getAllPosts = (): PostMeta[] => {
  initMetaCache();
  return postsMetaCache;
};

const loadPost = async (slug: string): Promise<Post | undefined> => {
  const path = `../posts/${slug}.md`;
  const content = markdownFiles[path];

  if (content === undefined) {
    return undefined;
  }

  const { content: markdownContent, data } = matter(content);
  const meta = parsePostMeta(slug, data);

  const { html, toc } = await renderMarkdown(markdownContent);

  return { content: markdownContent, html, meta, toc };
};

// Rendered-post cache: each post is emitted at /posts/:slug, /tag/:t/posts/:slug,
// /category/:c/posts/:slug and llms-full.txt, but only needs one Shiki/markdown render.
// Caching the promise dedupes concurrent renders during the SSG build.
const renderedPostCache = new Map<string, Promise<Post | undefined>>();

const getPostBySlug = async (slug: string): Promise<Post | undefined> => {
  const cached = renderedPostCache.get(slug);
  if (cached !== undefined) {
    return await cached;
  }

  const loading = loadPost(slug);
  renderedPostCache.set(slug, loading);
  return await loading;
};

const getPostsByCategory = (category: string): PostMeta[] => {
  initMetaCache();
  return postsMetaCache.filter((post) => post.category === category);
};

const getCategories = (): string[] => {
  initMetaCache();
  return [...new Set(postsMetaCache.map((post) => post.category))];
};

const getPostsByTag = (tag: string): PostMeta[] => {
  initMetaCache();
  return postsMetaCache.filter((post) => post.tags.includes(tag));
};

const getTags = (): string[] => {
  initMetaCache();
  return [...new Set(postsMetaCache.flatMap((post) => post.tags))];
};

interface AdjacentPosts {
  prev: PostMeta | undefined;
  next: PostMeta | undefined;
}

interface AdjacentPostsOptions {
  category?: string;
  tag?: string;
}

const filterPostsByOptions = (posts: PostMeta[], options?: AdjacentPostsOptions): PostMeta[] => {
  const categoryFilter = options?.category ?? "";
  const tagFilter = options?.tag ?? "";

  return posts.filter(
    (post) =>
      (categoryFilter === "" || post.category === categoryFilter) &&
      (tagFilter === "" || post.tags.includes(tagFilter)),
  );
};

const getAdjacentPosts = (slug: string, options?: AdjacentPostsOptions): AdjacentPosts => {
  initMetaCache();

  const posts = filterPostsByOptions(postsMetaCache, options);
  const index = posts.findIndex((post) => post.slug === slug);

  if (index === -1) {
    return { next: undefined, prev: undefined };
  }

  // Posts are sorted by date descending, so index+1 is older (prev), index-1 is newer (next)
  return { next: posts[index - 1], prev: posts[index + 1] };
};

const POSTS_PER_PAGE = 5;

const getTotalPages = (): number => {
  const posts = getAllPosts();
  return Math.ceil(posts.length / POSTS_PER_PAGE);
};

const getPostsForPage = (page: number): PostMeta[] => {
  const posts = getAllPosts();
  const start = (page - 1) * POSTS_PER_PAGE;
  const end = start + POSTS_PER_PAGE;
  return posts.slice(start, end);
};

export type { Post, PostMeta };
export {
  getAdjacentPosts,
  getAllPosts,
  getCategories,
  getPostBySlug,
  getPostsByCategory,
  getPostsByTag,
  getPostsForPage,
  getTags,
  getTotalPages,
  isValidParam,
  parseSlugParts,
};
