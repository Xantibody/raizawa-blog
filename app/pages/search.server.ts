import { defineHead } from "void";
import { SITE_TITLE, SITE_URL } from "../lib/config";
import { pageHead } from "../lib/head";

const head = defineHead(() =>
  pageHead({
    description: `${SITE_TITLE}の記事を全文検索`,
    ogUrl: `${SITE_URL}/search`,
    title: `検索 - ${SITE_TITLE}`,
  }),
);

export { head };
