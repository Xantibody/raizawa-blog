import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_TITLE, SITE_URL } from "../../../../lib/config";
import { pageHead } from "../../../../lib/head";
import { getLaterPages, getPage } from "../../../../lib/pagination";
import { getCategories, getPostsByCategory } from "../../../../lib/posts";
import type { Props } from "../../[category].server";

type Params = PageParams<"/category/[category]/page/[page]">;

const getPrerenderPaths = (): Params[] =>
  getCategories().flatMap((category) =>
    getLaterPages(getPostsByCategory(category).length).map((page) => ({
      category,
      page: String(page),
    })),
  );

const loader = defineHandler<Props>(async (c) => {
  // The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
  const category = c.req.param("category") ?? "";
  const page = getPage(getPostsByCategory(category), c.req.param("page"));
  if (page === undefined) {
    return await c.notFound();
  }
  return { category, page };
});

const head = defineHead<Props>((_c, { category, page: { currentPage } }) =>
  pageHead({
    description: `${category}の記事一覧`,
    ogUrl: `${SITE_URL}/category/${category}/page/${currentPage}`,
    title: `${category} ${currentPage}ページ目 - ${SITE_TITLE}`,
  }),
);

export { getPrerenderPaths, head, loader };
