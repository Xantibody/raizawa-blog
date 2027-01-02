// How one page follows from another. Both pages work it out from the two paths alone, so that the
// One that is left and the one that opens agree without talking to each other
type Move = "close" | "next" | "open" | "previous";

const PAGE_OF_LIST = /^(.*?)(?:\/page\/(\d+))?\/?$/u;
const FIRST_PAGE = "1";

const placeOf = (path: string): { list: string; page: number } => {
  const [, list = path, page = FIRST_PAGE] = PAGE_OF_LIST.exec(path) ?? [];
  return { list, page: Number(page) };
};

const turnBetween = (left: number, opened: number): Move | undefined => {
  if (left === opened) {
    return undefined;
  }
  if (left < opened) {
    return "next";
  }
  return "previous";
};

/**
 * Tell how the page at one path follows from the page at another.
 *
 * @param {string} from - The path that is left
 * @param {string} to - The path that is opened
 * @returns {Move | undefined} The move, or undefined when both are the same page
 */
const moveBetween = (from: string, to: string): Move | undefined => {
  const left = placeOf(from);
  const opened = placeOf(to);
  if (left.list === opened.list) {
    return turnBetween(left.page, opened.page);
  }
  // The top is "", and everything else is below it
  if (left.list.startsWith(`${opened.list}/`)) {
    return "close";
  }
  return "open";
};

/**
 * Find the link that leads to a page, or to the list that the page is in.
 *
 * @param {readonly Link[]} links - The links to choose from
 * @param {string} path - The path of the page
 * @returns {Link | undefined} The link with the longest path, or undefined when none leads there
 */
const linkTowards = <Link extends { pathname: string }>(
  links: readonly Link[],
  path: string,
): Link | undefined => {
  const { list } = placeOf(path);
  return links
    .filter(({ pathname }) => list === pathname || list.startsWith(`${pathname}/`))
    .toSorted((one, other) => other.pathname.length - one.pathname.length)
    .at(0);
};

export { linkTowards, moveBetween };
export type { Move };
