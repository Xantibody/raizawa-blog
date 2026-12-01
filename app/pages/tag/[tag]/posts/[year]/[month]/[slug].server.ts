import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_URL } from "../../../../../../lib/config";
import { postHead } from "../../../../../../lib/head";
import {
  getAdjacentPosts,
  getPostBySlug,
  getPostsByTag,
  getTags,
  isValidParam,
  parseSlugParts,
} from "../../../../../../lib/posts";
import type { Post, PostMeta } from "../../../../../../lib/posts";

type Params = PageParams<"/tag/[tag]/posts/[year]/[month]/[slug]">;

interface Props {
  next: PostMeta | undefined;
  post: Post;
  prev: PostMeta | undefined;
  tag: string;
}

// The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
const validateParams = (params: {
  month: string | undefined;
  slug: string | undefined;
  tag: string | undefined;
  year: string | undefined;
}): { fullSlug: string; tag: string } | undefined => {
  if (
    !isValidParam(params.tag) ||
    !isValidParam(params.year) ||
    !isValidParam(params.month) ||
    !isValidParam(params.slug)
  ) {
    return undefined;
  }
  return { fullSlug: `${params.year}/${params.month}/${params.slug}`, tag: params.tag };
};

const getPrerenderPaths = (): Params[] =>
  getTags().flatMap((tag) =>
    getPostsByTag(tag).map((post) => {
      const { month, slug, year } = parseSlugParts(post.slug);
      return { month, slug, tag, year };
    }),
  );

const loader = defineHandler<Props>(async (c) => {
  const validated = validateParams({
    month: c.req.param("month"),
    slug: c.req.param("slug"),
    tag: c.req.param("tag"),
    year: c.req.param("year"),
  });
  if (validated === undefined) {
    return await c.notFound();
  }

  const { fullSlug, tag } = validated;
  const post = await getPostBySlug(fullSlug);
  if (post === undefined || !post.meta.tags.includes(tag)) {
    return await c.notFound();
  }

  const { next, prev } = getAdjacentPosts(fullSlug, { tag });
  return { next, post, prev, tag };
});

const head = defineHead<Props>((_c, { post, tag }) =>
  postHead(post.meta, `${SITE_URL}/tag/${tag}/posts/${post.meta.slug}`),
);

export type { Props };
export { getPrerenderPaths, head, loader };
