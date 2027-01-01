import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../../../lib/config";
import { pageHead } from "../../../lib/head";
import { getLaterPages, getPage } from "../../../lib/pagination";
import { getAllPosts } from "../../../lib/posts";
import type { Props } from "../index.server";

type Params = PageParams<"/posts/page/[page]">;

const getPrerenderPaths = (): Params[] =>
  getLaterPages(getAllPosts().length).map((page) => ({ page: String(page) }));

const loader = defineHandler<Props>(async (c) => {
  const page = getPage(getAllPosts(), c.req.param("page"));
  if (page === undefined) {
    return await c.notFound();
  }
  return { page };
});

const head = defineHead<Props>((_c, { page: { currentPage } }) =>
  pageHead({
    description: SITE_DESCRIPTION,
    ogUrl: `${SITE_URL}/posts/page/${currentPage}`,
    title: `記事 ${currentPage}ページ目 - ${SITE_TITLE}`,
  }),
);

export { getPrerenderPaths, head, loader };
