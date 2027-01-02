import recorded from "./link-cards.json";

interface LinkCard {
  description: string;
  image?: string;
  title: string;
}

// AIDEV-NOTE: remark-link-card-plus only cards a paragraph that holds nothing but a URL, and
// Posts put text on the line right after one, so each URL line becomes a paragraph of its own
const URL_LINE = /^<?(https?:\/\/[^\s>]+)>?$/gmu;

const linkCards = new Map<string, LinkCard>(Object.entries(recorded));

// A fragment never reaches the server, so every anchor on a page shares one record
const toPageUrl = (url: string): string => {
  const page = new URL(url);
  page.hash = "";
  return page.href;
};

export type { LinkCard };
export { URL_LINE, linkCards, toPageUrl };
