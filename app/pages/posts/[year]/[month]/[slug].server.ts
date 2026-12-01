import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_URL } from "../../../../lib/config";
import { postHead } from "../../../../lib/head";
import {
  getAdjacentPosts,
  getAllPosts,
  getPostBySlug,
  isValidParam,
  parseSlugParts,
} from "../../../../lib/posts";
import type { Post, PostMeta } from "../../../../lib/posts";

type Params = PageParams<"/posts/[year]/[month]/[slug]">;

interface Props {
  next: PostMeta | undefined;
  post: Post;
  prev: PostMeta | undefined;
}

// AIDEV-NOTE: Void types params only for getPrerenderPaths; the loader's c.req.param() is a
// Plain string record, and casting it to Params trips typescript/no-unsafe-type-assertion
const buildFullSlug = (params: {
  month: string | undefined;
  slug: string | undefined;
  year: string | undefined;
}): string | undefined => {
  if (!isValidParam(params.year) || !isValidParam(params.month) || !isValidParam(params.slug)) {
    return undefined;
  }
  return `${params.year}/${params.month}/${params.slug}`;
};

const getPrerenderPaths = (): Params[] => getAllPosts().map((post) => parseSlugParts(post.slug));

const loader = defineHandler<Props>(async (c) => {
  const fullSlug = buildFullSlug({
    month: c.req.param("month"),
    slug: c.req.param("slug"),
    year: c.req.param("year"),
  });
  if (fullSlug === undefined) {
    return await c.notFound();
  }

  const post = await getPostBySlug(fullSlug);
  if (post === undefined) {
    return await c.notFound();
  }

  const { next, prev } = getAdjacentPosts(fullSlug);
  return { next, post, prev };
});

const head = defineHead<Props>((_c, { post }) =>
  postHead(post.meta, `${SITE_URL}/posts/${post.meta.slug}`),
);

export type { Props };
export { getPrerenderPaths, head, loader };
