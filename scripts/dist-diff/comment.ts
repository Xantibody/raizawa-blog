import type { FileChange, PageChange, Report } from "./compare";

// GitHub rejects a comment over 65536 characters; the rest of the body needs some room
const DIFF_BUDGET = 50_000;
const LISTED_PAGES = 30;

const HEADING = "### Preview";

const pageUrl = (previewUrl: string, path: string): string => {
  const route = path.replace(/(?:^|\/)index\.html$/u, "").replace(/\.html$/u, "");
  return `${previewUrl.replace(/\/$/u, "")}/${route}`;
};

const fileLine = ({ path, status }: FileChange): string => `- \`${path}\` (${status})`;

const pageLine = (previewUrl: string, { path, status }: PageChange): string => {
  // A removed page is not in the preview, so there is nothing to link to
  if (status === "removed") {
    return `- \`${path}\` (${status})`;
  }
  return `- [\`${path}\`](${pageUrl(previewUrl, path)}) (${status})`;
};

const pageList = (previewUrl: string, pages: readonly PageChange[]): string[] => {
  const lines = pages.slice(0, LISTED_PAGES).map((change) => pageLine(previewUrl, change));
  if (pages.length > LISTED_PAGES) {
    lines.push(`- and ${pages.length - LISTED_PAGES} more`);
  }
  return lines;
};

// A post is rendered under /posts, /tag and /category, so one edit gives several pages the same diff
const groupByDiff = (pages: readonly PageChange[]): Map<string, string[]> => {
  const groups = new Map<string, string[]>();
  for (const { diff, path } of pages) {
    groups.set(diff, [...(groups.get(diff) ?? []), path]);
  }
  return groups;
};

const diffBlock = (diff: string, [first, ...rest]: readonly string[]): string => {
  const lines = [`<details><summary>${first}</summary>`, ""];
  if (rest.length > 0) {
    lines.push(`Same diff: ${rest.map((path) => `\`${path}\``).join(", ")}`, "");
  }
  if (diff === "") {
    lines.push("The text is the same; only the markup changed.");
  } else {
    lines.push("```diff", diff, "```");
  }
  lines.push("</details>");
  return lines.join("\n");
};

// How many blocks, from the start, fit in the budget together
const fittingCount = (blocks: readonly string[]): number => {
  let used = 0;
  const over = blocks.findIndex((block) => {
    used += block.length;
    return used > DIFF_BUDGET;
  });
  if (over === -1) {
    return blocks.length;
  }
  return over;
};

const diffBlocks = (pages: readonly PageChange[]): string[] => {
  const blocks = [...groupByDiff(pages)].map(([diff, paths]) => diffBlock(diff, paths));
  const count = fittingCount(blocks);
  if (count === blocks.length) {
    return blocks;
  }
  return [
    ...blocks.slice(0, count),
    `${blocks.length - count} more diffs were left out to stay under the comment length limit.`,
  ];
};

const unchangedComment = (): string =>
  `${HEADING}\n\nThe output matches main, so there is no preview.\n`;

const changedComment = (report: Report, previewUrl: string): string => {
  const sections = [`${HEADING}\n\nThe output differs from main. Preview: ${previewUrl}`];
  if (report.files.length > 0) {
    sections.push(["#### Changed files", "", ...report.files.map(fileLine)].join("\n"));
  }
  if (report.pages.length > 0) {
    sections.push(
      [
        `#### Changed pages (${report.pages.length})`,
        "",
        ...pageList(previewUrl, report.pages),
      ].join("\n"),
      ["#### Text diff", ...diffBlocks(report.pages)].join("\n\n"),
    );
  }
  return `${sections.join("\n\n")}\n`;
};

export { changedComment, pageUrl, unchangedComment };
