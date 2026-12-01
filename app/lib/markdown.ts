import { transformFromMdast, transformMdast } from "@ox-content/napi";
import type { JsTransformOptions, TocEntry } from "@ox-content/napi";
import type { Root } from "mdast";
import { compact } from "mdast-util-compact";
import remarkBreaks from "remark-breaks";
import remarkLinkCardPlus from "remark-link-card-plus";
import type { HighlighterCore } from "shiki/core";
import { unified } from "unified";
import type { Node } from "unist";
import { visit } from "unist-util-visit";
import { SHIKI_THEME, getHighlighter, shikiTransformers } from "./shiki";
import type { RenderResult, TocItem } from "./toc";

const OPTIONS: JsTransformOptions = {
  // Posts paste URLs on their own line for OGP cards; anything else stays text.
  autolinkUrls: false,
  headingAttributes: true,
  headingPermalinks: true,
  linkTargetBlank: false,
  strikethrough: true,
  tables: true,
  tocMaxDepth: 4,
};

const resolveLang = (lang: string | null | undefined, highlighter: HighlighterCore): string => {
  if (lang !== null && lang !== undefined && highlighter.getLoadedLanguages().includes(lang)) {
    return lang;
  }
  return "text";
};

// AIDEV-NOTE: ox-content's own highlighter is tree-sitter based and colours shell far less than
// Shiki, so fences are swapped for Shiki's HTML here. Doing it on the rendered HTML instead
// Loses the fence meta that carries `title="…"`.
const remarkShiki =
  (highlighter: HighlighterCore) =>
  (tree: Root): void => {
    visit(tree, "code", (node, index, parent) => {
      if (parent === undefined || index === undefined) {
        return;
      }
      parent.children[index] = {
        type: "html",
        value: highlighter.codeToHtml(node.value, {
          lang: resolveLang(node.lang, highlighter),
          meta: { __raw: node.meta ?? "" },
          theme: SHIKI_THEME,
          transformers: shikiTransformers,
        }),
      };
    });
  };

const flattenToc = (entries: TocEntry[]): TocItem[] =>
  entries.flatMap(({ children, depth, slug, text }) => [
    { id: slug, level: depth, text },
    ...flattenToc(children),
  ]);

const isRoot = (value: unknown): value is Root =>
  typeof value === "object" && value !== null && "type" in value && value.type === "root";

const parseMarkdown = (markdown: string): Root => {
  const parsed = transformMdast(markdown, OPTIONS);
  if (parsed.errors.length > 0) {
    throw new Error(parsed.errors.join("\n"));
  }
  const ast: unknown = JSON.parse(parsed.astJson);
  if (!isRoot(ast)) {
    throw new Error("ox-content returned a tree without an mdast root");
  }
  return ast;
};

const renderTree = (tree: Node): RenderResult => {
  // Front matter is stripped before rendering, so the tree carries none
  const rendered = transformFromMdast(JSON.stringify(tree), "{}", OPTIONS);
  if (rendered.errors.length > 0) {
    throw new Error(rendered.errors.join("\n"));
  }
  return { html: rendered.html, toc: flattenToc(rendered.toc) };
};

// AIDEV-NOTE: remark-link-card-plus only cards a paragraph that holds nothing but a URL, and
// Posts put text on the line right after one, so each URL line becomes a paragraph of its own
const URL_LINE = /^<?(https?:\/\/[^\s>]+)>?$/gmu;

const renderMarkdown = async (markdown: string): Promise<RenderResult> => {
  const highlighter = await getHighlighter();
  const tree = parseMarkdown(markdown.replaceAll(URL_LINE, "\n$1\n"));
  // AIDEV-NOTE: ox-content has no option like markdown-it's `breaks`, and posts rely on a
  // Single newline being a line break, so remark-breaks runs on the tree in between.
  const processed = await unified()
    // Ox-content can leave a paragraph's text in several adjacent nodes; the card check wants one
    .use(() => (root: Root): void => {
      compact(root);
    })
    .use(remarkLinkCardPlus, { noFavicon: true, thumbnailPosition: "left" })
    .use(remarkBreaks)
    .use(remarkShiki, highlighter)
    .run(tree);
  return renderTree(processed);
};

export { renderMarkdown };
