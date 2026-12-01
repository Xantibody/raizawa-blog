import { defineHandler, defineHead } from "void";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getPostsForPage, getTotalPages } from "../../lib/posts";
import type { PostMeta } from "../../lib/posts";

interface Props {
  posts: PostMeta[];
  totalPages: number;
}

const loader = defineHandler<Props>(() => ({
  posts: getPostsForPage(1),
  totalPages: getTotalPages(),
}));

const head = defineHead(() =>
  pageHead({
    description: SITE_DESCRIPTION,
    ogUrl: `${SITE_URL}/posts`,
    title: `ブログ記事一覧 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { head, loader };
