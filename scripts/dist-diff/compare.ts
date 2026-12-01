import { createTwoFilesPatch } from "diff";
import { fromHtml } from "hast-util-from-html";
import { toText } from "hast-util-to-text";
import { CONTINUE, EXIT, visit } from "unist-util-visit";

type Status = "added" | "removed" | "changed";

interface FileChange {
  path: string;
  status: Status;
}

interface PageChange extends FileChange {
  // Line diff of the page's text; empty when only the markup changed
  diff: string;
}

interface Report {
  files: FileChange[];
  pages: PageChange[];
}

type Tree = ReadonlyMap<string, Buffer>;

// Bundled assets are named `<name>-<8 char hash>.<ext>`; the hash changes with any edit
const HASHED_ASSET = /(\/?assets\/[^"'\s]+?)-[\w-]{8}\.(css|js)/gu;
const BUILD_DATE = /<lastBuildDate>[^<]*<\/lastBuildDate>/u;
const DIFF_CONTEXT = 2;
// The patch header names both files and adds a separator; the hunks follow it
const PATCH_HEADER_LINES = 4;

// The search index and Vite's manifest are derived from the pages and the hashes
const isCompared = (path: string): boolean =>
  !path.startsWith("pagefind/") && !path.startsWith(".vite/");

const normalizePath = (path: string): string => path.replaceAll(HASHED_ASSET, "$1.$2");

const normalizeContent = (path: string, content: Buffer): string => {
  const text = content.toString("utf8");
  if (path === "feed.xml") {
    return text.replace(BUILD_DATE, "");
  }
  return text.replaceAll(HASHED_ASSET, "$1.$2");
};

const isPage = (path: string): boolean => path.endsWith(".html");

type HtmlNode = Parameters<typeof toText>[0];

const findElement = (tree: HtmlNode, tagName: string): HtmlNode | undefined => {
  const found: HtmlNode[] = [];
  visit(tree, "element", (node) => {
    if (node.tagName !== tagName) {
      return CONTINUE;
    }
    found.push(node);
    return EXIT;
  });
  return found[0];
};

// The header and breadcrumbs differ between the /posts, /tag and /category copies of a post,
// So only the article (or the page's main content) is compared, to give them the same diff
const pageText = (html: string): string => {
  const tree = fromHtml(html);
  return toText(findElement(tree, "article") ?? findElement(tree, "main") ?? tree);
};

const textDiff = (path: string, base: string, head: string): string =>
  createTwoFilesPatch(path, path, pageText(base), pageText(head), "", "", {
    context: DIFF_CONTEXT,
  })
    .split("\n")
    .slice(PATCH_HEADER_LINES)
    .join("\n")
    .trimEnd();

const normalizeTree = (tree: Tree): Map<string, string> =>
  new Map(
    [...tree]
      .filter(([path]) => isCompared(path))
      .map(([path, content]) => [normalizePath(path), normalizeContent(path, content)]),
  );

const statusOf = (base: string | undefined, head: string | undefined): Status | undefined => {
  if (base === undefined) {
    return "added";
  }
  if (head === undefined) {
    return "removed";
  }
  if (base === head) {
    return undefined;
  }
  return "changed";
};

const compareTrees = (baseTree: Tree, headTree: Tree): Report => {
  const base = normalizeTree(baseTree);
  const head = normalizeTree(headTree);
  const paths = [...new Set([...base.keys(), ...head.keys()])].toSorted();
  const report: Report = { files: [], pages: [] };
  for (const path of paths) {
    const status = statusOf(base.get(path), head.get(path));
    if (status !== undefined && isPage(path)) {
      report.pages.push({
        diff: textDiff(path, base.get(path) ?? "", head.get(path) ?? ""),
        path,
        status,
      });
    } else if (status !== undefined) {
      report.files.push({ path, status });
    }
  }
  return report;
};

const hasChanges = ({ files, pages }: Report): boolean => files.length > 0 || pages.length > 0;

export { compareTrees, hasChanges };
export type { FileChange, PageChange, Report };
