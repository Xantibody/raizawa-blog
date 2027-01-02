// Records the title, description and image of every page that posts link to with a card.
// Usage: bun run link-cards [--refresh]
// Only pages without a record are fetched. With --refresh, every page is fetched again
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import openGraphScraper from "open-graph-scraper";
import { URL_LINE, linkCards, toPageUrl } from "../app/lib/link-cards";
import type { LinkCard } from "../app/lib/link-cards";

const ROOT = join(import.meta.dirname, "..");
const POSTS_DIR = join(ROOT, "app/posts");
const RECORD_PATH = join(ROOT, "app/lib/link-cards.json");
const TIMEOUT_MS = 30_000;
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 3000;
const JSON_INDENT = 2;

const findCardPages = (): string[] => {
  const pages = new Set<string>();
  for (const path of readdirSync(POSTS_DIR, { encoding: "utf8", recursive: true })) {
    if (path.endsWith(".md")) {
      for (const [, url = ""] of readFileSync(join(POSTS_DIR, path), "utf8").matchAll(URL_LINE)) {
        pages.add(toPageUrl(url));
      }
    }
  }
  return [...pages].toSorted();
};

// AIDEV-NOTE: open-graph-scraper only parses here. Its own request ignores HTTPS_PROXY and does not
// Run on Bun, so the page is fetched with the runtime's fetch
const fetchCard = async (page: string): Promise<LinkCard> => {
  const response = await fetch(page, {
    headers: { accept: "text/html" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const { result } = await openGraphScraper({ html: await response.text() });
  const { ogDescription = "", ogImage, ogTitle = "" } = result;
  if (ogTitle === "") {
    throw new Error("the page has no title");
  }
  return { description: ogDescription, image: ogImage?.[0]?.url, title: ogTitle };
};

const fetchCardWithRetry = async (page: string, retries = MAX_RETRIES): Promise<LinkCard> => {
  try {
    return await fetchCard(page);
  } catch (error) {
    if (retries === 0) {
      throw error;
    }
    await sleep(RETRY_DELAY_MS);
    return await fetchCardWithRetry(page, retries - 1);
  }
};

const refresh = process.argv.includes("--refresh");
const cards: Record<string, LinkCard> = {};
const failures: string[] = [];

for (const page of findCardPages()) {
  const known = linkCards.get(page);
  if (known !== undefined) {
    cards[page] = known;
  }
  if (known === undefined || refresh) {
    try {
      // eslint-disable-next-line no-await-in-loop -- most pages are on one host; do not hit it at once
      cards[page] = await fetchCardWithRetry(page);
      console.log(`fetched ${page}`);
    } catch (error) {
      failures.push(`${page}: ${String(error)}`);
    }
  }
}

writeFileSync(RECORD_PATH, `${JSON.stringify(cards, undefined, JSON_INDENT)}\n`);

if (failures.length > 0) {
  console.error(
    `\nCould not fetch these pages. Any earlier record is kept:\n${failures.join("\n")}`,
  );
  console.error("If a page is gone for good, write its title in app/lib/link-cards.json by hand.");
  process.exit(1);
}
