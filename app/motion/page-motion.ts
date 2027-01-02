// The motion between two pages, and the writing of the first one. It is the browser that moves things
// (View Transitions, motion.css). This only tells it which things on the two pages are the same.
// It runs before anything is drawn. Without it, or where the browser cannot, pages just change.
import { linkTowards, moveBetween } from "./move";
import type { Move } from "./move";
import { give, giveLetters, isSeen, takeBack, titleIn } from "./names";
import { finishWriting, write } from "./writing";

// What stands by itself on the top or on a list, in the order it is read
const ROWS = ".container > header, main > header, main li, main h2, main > nav";
const STILL = "(prefers-reduced-motion: reduce)";
// What the page that is left keeps for the one that opens
const LEFT_PATH = "left-path";
const LEFT_TITLE = "left-title";

// The link that was pressed last
const pressed: { link?: Element } = {};

// Reading this alone fails where storage is refused
const storage = (): Storage | undefined => {
  try {
    return sessionStorage;
  } catch {
    return undefined;
  }
};

const find = (selector: string): Element | undefined =>
  document.querySelector(selector) ?? undefined;
const findAll = (selector: string): Element[] => [...document.querySelectorAll(selector)];

const isHome = (): boolean => find("[data-home]") !== undefined;
// The menu lies over the page, and nothing of the page may come out on top of it
const isCovered = (): boolean => find(".drawer-toggle:checked") !== undefined;

// The header is as wide as the page below it, so what is in it moves from page to page.
// On the top the name of the site is the heading
const giveHeader = (): void => {
  give(find("#header-wrapper"), "header");
  give(find("#header-wrapper label"), "menu", "carried");
  giveLetters(titleIn(find("[data-home] h1") ?? find(".site-name")), "site");
};

// The pages of one list: the dot goes to where it belongs, and the rows make way for others
const giveTurn = (): void => {
  give(find(".container > header"), "title");
  give(find("main > div"), "rows");
  give(find("main > nav"), "pages");
  give(find("main > nav [aria-current] span"), "here");
};

const sideOf = (row: Element, edge: number): "above" | "below" => {
  if (row.getBoundingClientRect().top < edge) {
    return "above";
  }
  return "below";
};

// The other rows make room for the one that opens
const giveOthers = (link: Element): void => {
  const opening = link.closest("li");
  const { top } = link.getBoundingClientRect();
  for (const [index, row] of findAll(ROWS).entries()) {
    const side = sideOf(row, top);
    // On the top, the rows above would pass through the name
    if (row !== opening && !(isHome() && side === "above")) {
      give(row, `row-${index}`, side);
    }
  }
};

const linkTo = (path: string): Element | undefined =>
  linkTowards(
    [...document.querySelectorAll<HTMLAnchorElement>("main a[href]")].filter(
      (link) => link.origin === location.origin && isSeen(link),
    ),
    path,
  );

// The title of a page and the link to it are the same thing. Gives its name to the one on this page
const giveTitle = (place: Element | undefined, carried: string | undefined): string => {
  const title = titleIn(place);
  // Where the two differ, nothing is carried
  if (title === undefined || !isSeen(place) || title.data !== (carried ?? title.data)) {
    return "";
  }
  give(place.closest("li, h1")?.querySelector(".mark"), "mark", "carried");
  giveLetters(title, "letter");
  return title.data;
};

interface Page {
  isList: boolean;
  move: Move;
  other: string;
}

const giveRow = (other: string, carried: string | undefined): string => {
  const link = pressed.link ?? linkTo(other);
  const title = giveTitle(link, carried);
  if (link !== undefined && !isCovered()) {
    giveOthers(link);
  }
  return title;
};

// Names what this page has in common with the other one, and returns the title among it
const giveNames = ({ isList, move, other }: Page, carried?: string): string => {
  if (!isCovered()) {
    giveHeader();
  }
  if (move === "next" || move === "previous") {
    giveTurn();
    return "";
  }
  if (isList) {
    return giveRow(other, carried);
  }
  return giveTitle(find(".container h1"), carried);
};

const leaveFor = (other: string): string => {
  const move = moveBetween(location.pathname, other);
  if (move === undefined) {
    return "";
  }
  return giveNames({ isList: move === "open", move, other });
};

const arriveFrom = (other: string, carried: string): void => {
  const move = moveBetween(other, location.pathname);
  if (move !== undefined) {
    document.documentElement.dataset.move = move;
    giveNames({ isList: move === "close", move, other }, carried);
  }
};

const finish = (): void => {
  takeBack();
  delete document.documentElement.dataset.move;
};

// Only the first page of a visit is written. And not a post: that is there to be read at once
const writeOnce = (kept: Storage | undefined): void => {
  if (kept === undefined || kept.getItem(LEFT_PATH) !== null) {
    return;
  }
  kept.setItem(LEFT_PATH, location.pathname);
  if (!matchMedia(STILL).matches && find("article") === undefined) {
    write(findAll(ROWS));
  }
};

addEventListener(
  "touchstart",
  () => {
    // Safari shows that a link is pressed only on a page that listens to touches
  },
  { passive: true },
);

addEventListener("click", ({ target }) => {
  delete pressed.link;
  if (target instanceof Element) {
    pressed.link = target.closest("a[href]") ?? undefined;
  }
});

addEventListener("pageswap", ({ activation, viewTransition }) => {
  finish();
  finishWriting();
  let title = "";
  const url = activation?.entry.url ?? "";
  if (viewTransition !== null && url !== "") {
    title = leaveFor(new URL(url).pathname);
  }
  const kept = storage();
  kept?.setItem(LEFT_PATH, location.pathname);
  kept?.setItem(LEFT_TITLE, title);
  delete pressed.link;
});

addEventListener("pagereveal", ({ viewTransition }) => {
  // A page can come back as it was left
  finish();
  const kept = storage();
  if (viewTransition === null) {
    writeOnce(kept);
    return;
  }
  arriveFrom(kept?.getItem(LEFT_PATH) ?? location.pathname, kept?.getItem(LEFT_TITLE) ?? "");
  viewTransition.finished.then(finish, finish);
});
