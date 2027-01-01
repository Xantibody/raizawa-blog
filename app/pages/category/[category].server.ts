import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getPage } from "../../lib/pagination";
import type { Page } from "../../lib/pagination";
import { getCategories, getPostsByCategory } from "../../lib/posts";
import type { PostMeta } from "../../lib/posts";

type Params = PageParams<"/category/[category]">;

interface Props {
  category: string;
  page: Page<PostMeta>;
}

const getPrerenderPaths = (): Params[] => getCategories().map((category) => ({ category }));

const loader = defineHandler<Props>(async (c) => {
  // The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
  const category = c.req.param("category") ?? "";
  const page = getPage(getPostsByCategory(category));
  if (page === undefined) {
    return await c.notFound();
  }
  return { category, page };
});

const head = defineHead<Props>((_c, { category }) =>
  pageHead({
    description: `${category}の記事一覧`,
    ogUrl: `${SITE_URL}/category/${category}`,
    title: `${category} - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { getPrerenderPaths, head, loader };
