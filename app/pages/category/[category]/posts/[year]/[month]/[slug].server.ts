import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_URL } from "../../../../../../lib/config";
import { postHead } from "../../../../../../lib/head";
import {
  getAdjacentPosts,
  getCategories,
  getPostBySlug,
  getPostsByCategory,
  isValidParam,
  parseSlugParts,
} from "../../../../../../lib/posts";
import type { Post, PostMeta } from "../../../../../../lib/posts";

type Params = PageParams<"/category/[category]/posts/[year]/[month]/[slug]">;

interface Props {
  category: string;
  next: PostMeta | undefined;
  post: Post;
  prev: PostMeta | undefined;
}

// The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
const validateParams = (params: {
  category: string | undefined;
  month: string | undefined;
  slug: string | undefined;
  year: string | undefined;
}): { category: string; fullSlug: string } | undefined => {
  if (
    !isValidParam(params.category) ||
    !isValidParam(params.year) ||
    !isValidParam(params.month) ||
    !isValidParam(params.slug)
  ) {
    return undefined;
  }
  return { category: params.category, fullSlug: `${params.year}/${params.month}/${params.slug}` };
};

const getPrerenderPaths = (): Params[] =>
  getCategories().flatMap((category) =>
    getPostsByCategory(category).map((post) => {
      const { month, slug, year } = parseSlugParts(post.slug);
      return { category, month, slug, year };
    }),
  );

const loader = defineHandler<Props>(async (c) => {
  const validated = validateParams({
    category: c.req.param("category"),
    month: c.req.param("month"),
    slug: c.req.param("slug"),
    year: c.req.param("year"),
  });
  if (validated === undefined) {
    return await c.notFound();
  }

  const { category, fullSlug } = validated;
  const post = await getPostBySlug(fullSlug);
  if (post === undefined || post.meta.category !== category) {
    return await c.notFound();
  }

  const { next, prev } = getAdjacentPosts(fullSlug, { category });
  return { category, next, post, prev };
});

const head = defineHead<Props>((_c, { category, post }) =>
  postHead(post.meta, `${SITE_URL}/category/${category}/posts/${post.meta.slug}`),
);

export type { Props };
export { getPrerenderPaths, head, loader };
