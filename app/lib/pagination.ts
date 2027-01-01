const FIRST_PAGE = 1;
const SECOND_PAGE = 2;

// 1 画面に収まる数にする。増やすと一覧が壁になる
const POSTS_PER_PAGE = 10;

/**
 * Get the href of one page of a list.
 * Page 1 is the list itself and page 2+ is at "{basePath}/page/{n}".
 *
 * @param {string} basePath - The list's own path, such as "/posts" or "/tag/Rust"
 * @param {number} page - The page number
 * @returns {string} The href of that page
 */
const getPageHref = (basePath: string, page: number): string => {
  if (page === FIRST_PAGE) {
    return basePath;
  }
  return `${basePath}/page/${page}`;
};

const countPages = (total: number): number => Math.ceil(total / POSTS_PER_PAGE);

const slicePage = <Item>(items: readonly Item[], page: number): Item[] => {
  const start = (page - FIRST_PAGE) * POSTS_PER_PAGE;
  return items.slice(start, start + POSTS_PER_PAGE);
};

/**
 * Page numbers that need a "/page/{n}" route. Page 1 is the list itself, so it is left out.
 *
 * @param {number} total - The number of posts in the list
 * @returns {number[]} The page numbers from 2 to the last one
 */
const getLaterPages = (total: number): number[] =>
  Array.from(
    { length: Math.max(countPages(total) - 1, 0) },
    (_unused, index) => index + SECOND_PAGE,
  );

interface Page<Item> {
  currentPage: number;
  posts: Item[];
  totalPages: number;
}

/**
 * Cut one page out of a list.
 *
 * @param {readonly Item[]} items - The whole list
 * @param {string | undefined} param - The page number as it is in the URL
 * @returns {Page<Item> | undefined} The page, or undefined when the list has no such page
 */
const getPage = <Item>(
  items: readonly Item[],
  param: string | undefined = String(FIRST_PAGE),
): Page<Item> | undefined => {
  const currentPage = Number(param);
  const totalPages = countPages(items.length);
  if (!Number.isInteger(currentPage) || currentPage < FIRST_PAGE || currentPage > totalPages) {
    return undefined;
  }
  return { currentPage, posts: slicePage(items, currentPage), totalPages };
};

export type { Page };
export { countPages, getLaterPages, getPage, getPageHref, POSTS_PER_PAGE };
