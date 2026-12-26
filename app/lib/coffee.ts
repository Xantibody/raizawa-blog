import { z } from "zod";

// What https://coffee.r-aizawa.com hands out at /log.json. Units, order and what changed since
// The cup before are already worked out there; the pages here only draw it
const itemSchema = z.object({
  before: z.union([z.string(), z.number()]).optional(),
  label: z.string(),
  // A number is a score out of SCORE_MAX, anything else is text
  value: z.union([z.string(), z.number()]),
});

const cupSchema = z.object({
  day: z.iso.date(),
  id: z.string(),
  items: z.array(itemSchema),
  note: z.string().optional(),
});

const beanSchema = z.object({
  columns: z.array(z.string()),
  cups: z.array(cupSchema),
  details: z.array(itemSchema),
  id: z.string(),
  label: z.string().optional(),
  name: z.string(),
  roaster: z.string().optional(),
  usual: z.array(itemSchema),
});

const logSchema = z.object({ beans: z.array(beanSchema) });

type Item = z.infer<typeof itemSchema>;
type Cup = z.infer<typeof cupSchema>;
type Bean = z.infer<typeof beanSchema>;

const SCORE_MAX = 5;

const fetchBeans = async (
  site: string | undefined,
  read: (url: string) => Promise<Response>,
): Promise<Bean[]> => {
  if (site === undefined || site === "") {
    throw new Error(
      "VITE_COFFEE_LOG_URL is not set. The devShell and .github/actions/setup set it; enter one of them",
    );
  }
  const url = `${site}/log.json`;
  const response = await read(url);
  if (!response.ok) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  const { beans } = logSchema.parse(await response.json());
  return beans;
};

// Every page of one build shows the same log, so it is read once
const once: { beans?: Promise<Bean[]> } = {};

// A redirect is an answer of its own: it leads to the login page, which is no log
const getBeans = async (): Promise<Bean[]> => {
  once.beans ??= fetchBeans(
    import.meta.env.VITE_COFFEE_LOG_URL,
    async (url) => await fetch(url, { redirect: "manual" }),
  );
  return await once.beans;
};

export type { Bean, Cup, Item };
export { SCORE_MAX, fetchBeans, getBeans };
