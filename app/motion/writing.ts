import { isSeen } from "./names";

// The first page of a visit is written from the top, a row at a time
const EVERY = 110;
const LINE = { duration: 600, easing: "ease-in-out" };
// Milliseconds: for any row, and for each pixel of it
const ROW = 260;
const PIXEL = 0.9;
// What sticks out of a box: the tails of letters, and the left edge of a mark
const ROOM = "-10%";
const EDGE = 4;
// Longer than any line in a mark
const DASH = "64 72";
const UNDRAWN = "66";

let writing: Animation[] = [];

const finishWriting = (): void => {
  for (const animation of writing) {
    animation.finish();
  }
  writing = [];
};

const writeRow = (row: Element, delay: number): void => {
  const contents = document.createRange();
  contents.selectNodeContents(row);
  const { right, width } = row.getBoundingClientRect();
  const written = contents.getBoundingClientRect();
  const until = right - written.right - EDGE;
  writing.push(
    row.animate(
      {
        clipPath: [
          `${ROOM} ${width}px ${ROOM} -${EDGE}px`,
          `${ROOM} ${until}px ${ROOM} -${EDGE}px`,
        ].map((inset) => `inset(${inset})`),
      },
      { delay, duration: ROW + written.width * PIXEL, fill: "backwards" },
    ),
    ...[...row.querySelectorAll(".mark > *")].map((line) =>
      line.animate(
        { strokeDasharray: [DASH, DASH], strokeDashoffset: [UNDRAWN, "0"] },
        { ...LINE, delay, fill: "backwards" },
      ),
    ),
  );
};

const write = (rows: readonly Element[]): void => {
  for (const [index, row] of rows.filter((found) => isSeen(found)).entries()) {
    writeRow(row, index * EVERY);
  }
};

export { finishWriting, write };
