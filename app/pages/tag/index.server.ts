import { defineHandler, defineHead } from "void";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getPostsByTag, getTags } from "../../lib/posts";

interface Props {
  tagCounts: { count: number; tag: string }[];
}

const loader = defineHandler<Props>(() => ({
  tagCounts: getTags().map((tag) => ({ count: getPostsByTag(tag).length, tag })),
}));

const head = defineHead(() =>
  pageHead({
    description: "タグ一覧",
    ogUrl: `${SITE_URL}/tag`,
    title: `タグ一覧 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { head, loader };
