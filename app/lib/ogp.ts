import { SITE_URL } from "./config";

interface OGPData {
  url: string;
  title: string;
  description: string;
  image: string;
  siteName: string;
}

const createOGPData = (url: string, partial: Partial<OGPData> = {}): OGPData => ({
  description: partial.description ?? "",
  image: partial.image ?? "",
  siteName: partial.siteName ?? "",
  title: partial.title ?? "",
  url,
});

// In-memory cache for OGP data (expires after 1 hour)
const ogpCache = new Map<string, { data: OGPData; timestamp: number }>();
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const MS_PER_SECOND = 1000;
// 1 hour cache duration
const CACHE_DURATION = SECONDS_PER_MINUTE * MINUTES_PER_HOUR * MS_PER_SECOND;
const FETCH_TIMEOUT_MS = 5000;
const REGEX_CAPTURE_GROUP_INDEX = 1;

// Extract content from meta tags using regex
const extractMetaContent = (html: string, patterns: string[]): string | undefined => {
  for (const pattern of patterns) {
    const regex = new RegExp(`<meta[^>]*${pattern}[^>]*content=["']([^"']+)["']`, "iu");
    const match = html.match(regex);
    if (match !== null) {
      return match[REGEX_CAPTURE_GROUP_INDEX];
    }
  }
  return undefined;
};

// Check cache and return cached data if valid
const getCachedOGP = (url: string): OGPData | undefined => {
  const cached = ogpCache.get(url);
  if (cached !== undefined && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return undefined;
};

// Fetch HTML content with timeout
const fetchPageHTML = async (url: string): Promise<string> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  const response = await fetch(url, {
    headers: {
      "User-Agent": `Mozilla/5.0 (compatible; OGPBot/1.0; +${SITE_URL})`,
    },
    signal: controller.signal,
  });

  clearTimeout(timeoutId);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return await response.text();
};

// Extract OGP data from HTML content
const extractOGPFromHTML = (html: string, url: string): OGPData => {
  const title =
    extractMetaContent(html, ['property="og:title"', 'name="twitter:title"']) ??
    /<title[^>]*>([^<]+)<\/title>/iu.exec(html)?.[REGEX_CAPTURE_GROUP_INDEX];

  const description = extractMetaContent(html, [
    'property="og:description"',
    'name="twitter:description"',
    'name="description"',
  ]);

  let image = extractMetaContent(html, ['property="og:image"', 'name="twitter:image"']);

  // Resolve relative image URLs
  if (image !== undefined && image !== "" && !image.startsWith("http")) {
    const baseUrl = new URL(url);
    image = new URL(image, baseUrl.origin).toString();
  }

  const siteName = extractMetaContent(html, ['property="og:site_name"', 'name="twitter:site"']);

  return createOGPData(url, { description, image, siteName, title });
};

// Cache OGP data and return it
const cacheAndReturn = (url: string, ogpData: OGPData): OGPData => {
  ogpCache.set(url, { data: ogpData, timestamp: Date.now() });
  return ogpData;
};

const fetchOGP = async (url: string): Promise<OGPData> => {
  // Check cache first
  const cached = getCachedOGP(url);
  if (cached !== undefined) {
    return cached;
  }

  try {
    const html = await fetchPageHTML(url);
    const ogpData = extractOGPFromHTML(html, url);
    return cacheAndReturn(url, ogpData);
  } catch {
    // Return minimal OGP data on failure
    return cacheAndReturn(url, createOGPData(url));
  }
};

const getAltText = (title: string, url: string): string => {
  if (title === "") {
    return url;
  }
  return title;
};

const generateOGPCard = (ogp: OGPData): string => {
  const { description, image, siteName, title, url } = ogp;

  let imageHtml = `<span class="ogp-image ogp-noimage">NO IMAGE</span>`;
  if (image !== "") {
    const altText = getAltText(title, url);
    imageHtml = `<span class="ogp-image"><img src="${image}" alt="${altText}" /></span>`;
  }

  const displayTitle = getAltText(title, url);
  return `<a href="${url}" class="ogp-card" target="_blank" rel="noopener noreferrer">${imageHtml}<span class="ogp-content"><span class="ogp-title">${displayTitle}</span><span class="ogp-description">${description}</span><span class="ogp-site">${siteName}</span></span></a>`;
};

export type { OGPData };
export { fetchOGP, generateOGPCard };
