const SITE_URL = "https://r-aizawa.com";
const SITE_TITLE = "r-aizawa Blog";
const SITE_DESCRIPTION = "技術やら趣味やら戯言やら";
const COFFEE_URL = "https://coffee.r-aizawa.com/";
const FAVICON_URL =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23333'/><text x='50' y='68' font-size='55' font-family='system-ui' font-weight='bold' text-anchor='middle' fill='white'>R</text></svg>";
// What the motion between pages needs on the page that opens: the rows of a list, the title of a post.
// The browser draws nothing before it has read this (the "expect" link in void.config.ts)
const FIRST_VIEW_ID = "first-view";

export { COFFEE_URL, FAVICON_URL, FIRST_VIEW_ID, SITE_DESCRIPTION, SITE_TITLE, SITE_URL };
