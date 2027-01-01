import { defineHandler, defineHead } from "void";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getPage } from "../../lib/pagination";
import type { Page } from "../../lib/pagination";
import { getAllPosts } from "../../lib/posts";
import type { PostMeta } from "../../lib/posts";

interface Props {
  page: Page<PostMeta>;
}

const loader = defineHandler<Props>(async (c) => {
  const page = getPage(getAllPosts());
  if (page === undefined) {
    return await c.notFound();
  }
  return { page };
});

const head = defineHead(() =>
  pageHead({
    description: SITE_DESCRIPTION,
    ogUrl: `${SITE_URL}/posts`,
    title: `記事 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { head, loader };
