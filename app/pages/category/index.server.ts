import { defineHandler, defineHead } from "void";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";
import { getCategories, getPostsByCategory } from "../../lib/posts";

interface Props {
  categoryCounts: { category: string; count: number }[];
}

const loader = defineHandler<Props>(() => ({
  categoryCounts: getCategories().map((category) => ({
    category,
    count: getPostsByCategory(category).length,
  })),
}));

const head = defineHead(() =>
  pageHead({
    description: "カテゴリ一覧",
    ogUrl: `${SITE_URL}/category`,
    title: `カテゴリ一覧 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { head, loader };
