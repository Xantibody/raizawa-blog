import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../../../lib/config";
import { pageHead } from "../../../lib/head";
import { getPostsForPage, getTotalPages } from "../../../lib/posts";
import type { PostMeta } from "../../../lib/posts";

type Params = PageParams<"/posts/page/[page]">;

interface Props {
  currentPage: number;
  posts: PostMeta[];
  totalPages: number;
}

// Page 1 is /posts itself
const SECOND_PAGE = 2;

const getPrerenderPaths = (): Params[] =>
  Array.from({ length: getTotalPages() - 1 }, (_unused, index) => ({
    page: String(index + SECOND_PAGE),
  }));

const loader = defineHandler<Props>(async (c) => {
  const currentPage = Math.trunc(Number(c.req.param("page")));
  const totalPages = getTotalPages();
  if (Number.isNaN(currentPage) || currentPage < 1 || currentPage > totalPages) {
    return await c.notFound();
  }
  return { currentPage, posts: getPostsForPage(currentPage), totalPages };
});

const head = defineHead<Props>((_c, { currentPage }) =>
  pageHead({
    description: SITE_DESCRIPTION,
    ogUrl: `${SITE_URL}/posts/page/${currentPage}`,
    title: `ブログ記事一覧 - ページ ${currentPage} - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { getPrerenderPaths, head, loader };
