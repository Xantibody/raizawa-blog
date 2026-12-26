import { defineHandler, defineHead } from "void";
import type { PageParams } from "void/routes";
import { getBeans } from "../../lib/coffee";
import type { Bean } from "../../lib/coffee";
import { SITE_TITLE, SITE_URL } from "../../lib/config";
import { pageHead } from "../../lib/head";

type Params = PageParams<"/coffee/[bean]">;

interface Props {
  bean: Bean;
}

const getPrerenderPaths = async (): Promise<Params[]> => {
  const beans = await getBeans();
  return beans.map(({ id }) => ({ bean: id }));
};

const loader = defineHandler<Props>(async (c) => {
  const beans = await getBeans();
  const bean = beans.find(({ id }) => id === c.req.param("bean"));
  if (bean === undefined) {
    return await c.notFound();
  }
  return { bean };
});

const head = defineHead<Props>((_c, { bean }) =>
  pageHead({
    description: `${bean.name}を淹れた記録`,
    ogUrl: `${SITE_URL}/coffee/${bean.id}`,
    title: `${bean.name} - 珈琲の記録 - ${SITE_TITLE}`,
  }),
);

export type { Props };
export { getPrerenderPaths, head, loader };
