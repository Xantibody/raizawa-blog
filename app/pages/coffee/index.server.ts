import { defineHandler, defineHead } from "void";
import { getBeans } from "../../lib/coffee";
import type { Bean } from "../../lib/coffee";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";

interface Props {
  beans: Bean[];
}

const loader = defineHandler<Props>(async () => ({ beans: await getBeans() }));

const head = defineHead(() =>
  pageHead({
    description: "どの豆を、どう淹れて、どうだったか",
    ogUrl: `${SITE_URL}/coffee`,
    title: `珈琲の記録 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { head, loader };
