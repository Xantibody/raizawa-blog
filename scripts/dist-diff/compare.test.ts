import { describe, expect, it } from "vite-plus/test";
import { compareTrees, hasChanges } from "./compare";

const tree = (files: Record<string, string>): Map<string, Buffer> =>
  new Map(Object.entries(files).map(([path, content]) => [path, Buffer.from(content)]));

const page = (body: string, css = "/assets/islands-client-AAAAAAAA.css"): string =>
  `<html><head><link rel="stylesheet" href="${css}"></head><body>${body}</body></html>`;

describe("hasChanges", () => {
  it("should be false only when neither files nor pages changed", () => {
    expect(hasChanges({ files: [], pages: [] })).toBe(false);
    expect(hasChanges({ files: [{ path: "feed.xml", status: "changed" }], pages: [] })).toBe(true);
  });
});

describe("compareTrees", () => {
  it("should report nothing for identical trees", () => {
    const files = { "index.html": page("<p>hello</p>"), "robots.txt": "User-agent: *" };
    expect(compareTrees(tree(files), tree(files))).toEqual({ files: [], pages: [] });
  });

  it("should not count a new asset hash as a change", () => {
    const base = tree({
      "assets/islands-client-AAAAAAAA.css": "a{}",
      "index.html": page("<p>hello</p>"),
    });
    const head = tree({
      "assets/islands-client--BBBBBBB.css": "a{}",
      "index.html": page("<p>hello</p>", "/assets/islands-client--BBBBBBB.css"),
    });
    expect(compareTrees(base, head)).toEqual({ files: [], pages: [] });
  });

  it("should report a changed stylesheet without touching the pages that link it", () => {
    const base = tree({
      "assets/islands-client-AAAAAAAA.css": "a{}",
      "index.html": page("<p>hello</p>"),
    });
    const head = tree({
      "assets/islands-client-BBBBBBBB.css": "a{color:red}",
      "index.html": page("<p>hello</p>", "/assets/islands-client-BBBBBBBB.css"),
    });
    expect(compareTrees(base, head)).toEqual({
      files: [{ path: "assets/islands-client.css", status: "changed" }],
      pages: [],
    });
  });

  it("should ignore the feed's build date, the search index and Vite's manifest", () => {
    const base = tree({
      ".vite/manifest.json": "{}",
      "feed.xml": "<rss><lastBuildDate>Mon</lastBuildDate></rss>",
      "pagefind/index.pf": "a",
    });
    const head = tree({
      ".vite/manifest.json": '{"a":1}',
      "feed.xml": "<rss><lastBuildDate>Tue</lastBuildDate></rss>",
      "pagefind/index.pf": "b",
    });
    expect(compareTrees(base, head)).toEqual({ files: [], pages: [] });
  });

  it("should give a changed page a diff of its text", () => {
    const base = tree({ "posts/a.html": page("<p>one</p><p>two</p>") });
    const head = tree({ "posts/a.html": page("<p>one</p><p>three</p>") });
    const [change] = compareTrees(base, head).pages;
    expect(change?.path).toBe("posts/a.html");
    expect(change?.status).toBe("changed");
    expect(change?.diff).toMatch(/^@@/u);
    expect(change?.diff).toContain("-two");
    expect(change?.diff).toContain("+three");
  });

  it("should diff only the article, so copies of a post under other routes share a diff", () => {
    const base = tree({
      "posts/a.html": page("<nav>Home</nav><article><p>one</p></article>"),
      "tag/x/posts/a.html": page("<nav>Home / x / extra</nav><article><p>one</p></article>"),
    });
    const head = tree({
      "posts/a.html": page("<nav>Home</nav><article><p>two</p></article>"),
      "tag/x/posts/a.html": page("<nav>Home / x / extra</nav><article><p>two</p></article>"),
    });
    const [first, second] = compareTrees(base, head).pages;
    expect(first?.diff).not.toContain("Home");
    expect(first?.diff).toBe(second?.diff);
  });

  it("should leave the diff empty when only the markup changed", () => {
    const base = tree({ "a.html": page("<p>same</p>") });
    const head = tree({ "a.html": page('<p class="x">same</p>') });
    expect(compareTrees(base, head).pages).toEqual([
      { diff: "", path: "a.html", status: "changed" },
    ]);
  });

  it("should report added and removed pages", () => {
    const base = tree({ "old.html": page("<p>old</p>") });
    const head = tree({ "new.html": page("<p>new</p>") });
    const { pages } = compareTrees(base, head);
    expect(pages.map(({ path, status }) => [path, status])).toEqual([
      ["new.html", "added"],
      ["old.html", "removed"],
    ]);
  });
});
