import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_TITLE, SITE_URL } from "../../../../lib/config";
import { pageHead } from "../../../../lib/head";
import { getLaterPages, getPage } from "../../../../lib/pagination";
import { getPostsByTag, getTags } from "../../../../lib/posts";
import type { Props } from "../../[tag].server";

type Params = PageParams<"/tag/[tag]/page/[page]">;

const getPrerenderPaths = (): Params[] =>
  getTags().flatMap((tag) =>
    getLaterPages(getPostsByTag(tag).length).map((page) => ({ page: String(page), tag })),
  );

const loader = defineHandler<Props>(async (c) => {
  // The loader's c.req.param() is untyped; see posts/[year]/[month]/[slug].server.ts
  const tag = c.req.param("tag") ?? "";
  const page = getPage(getPostsByTag(tag), c.req.param("page"));
  if (page === undefined) {
    return await c.notFound();
  }
  return { page, tag };
});

const head = defineHead<Props>((_c, { page: { currentPage }, tag }) =>
  pageHead({
    description: `${tag}の記事一覧`,
    ogUrl: `${SITE_URL}/tag/${tag}/page/${currentPage}`,
    title: `${tag} ${currentPage}ページ目 - ${SITE_TITLE}`,
  }),
);

export { getPrerenderPaths, head, loader };
