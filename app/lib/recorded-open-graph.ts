import { linkCards, toPageUrl } from "./link-cards";

// The part of open-graph-scraper's result that remark-link-card-plus reads
interface OpenGraphResult {
  result: {
    ogDescription: string;
    ogImage: { url?: string }[];
    ogTitle: string;
  };
}

// AIDEV-NOTE: vite.config.ts puts this in place of open-graph-scraper. remark-link-card-plus has no
// Option to skip its request or to cache titles, so the client it calls reads the record instead.
// The error carries `result` because that is what the plugin prints
const readRecordedOpenGraph = async ({ url }: { url: string }): Promise<OpenGraphResult> => {
  const card = linkCards.get(toPageUrl(url));
  if (card === undefined) {
    const error = "no record in app/lib/link-cards.json (run `bun run link-cards`)";
    throw Object.assign(new Error(error), { result: { error, requestUrl: url } });
  }
  return await Promise.resolve({
    result: {
      ogDescription: card.description,
      ogImage: [{ url: card.image }],
      ogTitle: card.title,
    },
  });
};

// eslint-disable-next-line import/no-default-export -- open-graph-scraper, which this replaces, has one
export default readRecordedOpenGraph;
