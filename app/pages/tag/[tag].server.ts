import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getPostsByTag, getTags } from "../../lib/posts";
import type { PostMeta } from "../../lib/posts";

type Params = PageParams<"/tag/[tag]">;

interface Props {
  posts: PostMeta[];
  tag: string;
}

const getPrerenderPaths = (): Params[] => getTags().map((tag) => ({ tag }));

const loader = defineHandler<Props>(async (c) => {
  // The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
  const tag = c.req.param("tag");
  if (tag === undefined || tag === "") {
    return await c.notFound();
  }

  const posts = getPostsByTag(tag);
  if (posts.length === 0) {
    return await c.notFound();
  }
  return { posts, tag };
});

const head = defineHead<Props>((_c, { tag }) =>
  pageHead({
    description: `${tag}の記事一覧`,
    ogUrl: `${SITE_URL}/tag/${tag}`,
    title: `${tag} - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { getPrerenderPaths, head, loader };
