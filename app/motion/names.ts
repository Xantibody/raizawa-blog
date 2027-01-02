// The names that tell the browser which things on two pages are the same. They are taken back once
// The motion is over, as a page that was left can come back as it was
let undo: (() => void)[] = [];

const takeBack = (): void => {
  for (const step of undo) {
    step();
  }
  undo = [];
};

const isSeen = (element: Element | null | undefined): element is Element => {
  if (element === null || element === undefined) {
    return false;
  }
  const { bottom, height, top } = element.getBoundingClientRect();
  return (
    height > 0 &&
    bottom > 0 &&
    top < innerHeight &&
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  );
};

const give = (element: Element | null | undefined, name: string, kind = name): void => {
  if (!isSeen(element) || !(element instanceof HTMLElement || element instanceof SVGElement)) {
    return;
  }
  const { style } = element;
  style.viewTransitionName = name;
  style.viewTransitionClass = kind;
  undo.push(() => {
    style.viewTransitionName = "";
    style.viewTransitionClass = "";
  });
};

/**
 * Find the title in a link or a heading. A link can have a label too, and the title comes last.
 *
 * @param {Element | null | undefined} element - The link or the heading
 * @returns {Text | undefined} The last text in it that is not blank
 */
const titleIn = (element: Element | null | undefined): Text | undefined => {
  const texts: Text[] = [];
  if (element !== null && element !== undefined) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode() !== null) {
      if (walker.currentNode instanceof Text && walker.currentNode.data.trim() !== "") {
        texts.push(walker.currentNode);
      }
    }
  }
  return texts.at(-1);
};

const WORDS = /[A-Za-z0-9]+|\s+|[^A-Za-z0-9\s]/gu;

const letterOf = (word: string): HTMLElement => {
  const letter = document.createElement("span");
  letter.textContent = word;
  return letter;
};

// A title breaks into lines at other places in a row than in a heading, so its letters go one by one
const giveLetters = (title: Text | undefined, name: string): void => {
  if (title === undefined || !isSeen(title.parentElement)) {
    return;
  }
  const line = document.createElement("span");
  const letters = (title.data.match(WORDS) ?? []).map((word) => letterOf(word));
  line.append(...letters);
  title.replaceWith(line);
  undo.push(() => {
    line.replaceWith(title);
  });
  for (const [index, letter] of letters.entries()) {
    give(letter, `${name}-${index}`, "carried");
  }
};

export { give, giveLetters, isSeen, takeBack, titleIn };
