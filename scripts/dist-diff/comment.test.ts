import { describe, expect, it } from "vite-plus/test";
import type { Report } from "./compare";
import { changedComment, pageUrl, unchangedComment } from "./comment";

const PREVIEW = "https://pr-1-blog.example.workers.dev";

describe("pageUrl", () => {
  it("should map index.html to the directory", () => {
    expect(pageUrl(PREVIEW, "index.html")).toBe(`${PREVIEW}/`);
    expect(pageUrl(PREVIEW, "tag/index.html")).toBe(`${PREVIEW}/tag`);
  });

  it("should drop .html, as the assets are served without it", () => {
    expect(pageUrl(`${PREVIEW}/`, "posts/2026/01/a.html")).toBe(`${PREVIEW}/posts/2026/01/a`);
  });
});

describe("comments", () => {
  it("should say no preview was made when the output is the same", () => {
    expect(unchangedComment()).toContain("there is no preview");
  });

  it("should link each changed page and fold its diff", () => {
    const report: Report = {
      files: [{ path: "assets/islands-client.css", status: "changed" }],
      pages: [
        { diff: "@@ -1 +1 @@\n-two\n+three", path: "posts/a.html", status: "changed" },
        { diff: "", path: "old.html", status: "removed" },
      ],
    };
    const body = changedComment(report, PREVIEW);
    expect(body).toContain(PREVIEW);
    expect(body).toContain("`assets/islands-client.css` (changed)");
    expect(body).toContain(`[\`posts/a.html\`](${PREVIEW}/posts/a) (changed)`);
    expect(body).toContain("- `old.html` (removed)");
    expect(body).toContain("```diff\n@@ -1 +1 @@\n-two\n+three\n```");
    expect(body).toContain("only the markup changed");
  });

  it("should show a diff shared by several pages once", () => {
    const diff = "@@ -1 +1 @@\n-two\n+three";
    const pages = ["posts/a.html", "tag/x/posts/a.html"].map((path) => ({
      diff,
      path,
      status: "changed" as const,
    }));
    const body = changedComment({ files: [], pages }, PREVIEW);
    expect(body.match(/```diff/gu)).toHaveLength(1);
    expect(body).toContain("Same diff: `tag/x/posts/a.html`");
  });

  it("should stop adding diffs before the comment gets too long", () => {
    const pages = ["a", "b", "c", "d"].map((name) => ({
      diff: `@@ -1 +1 @@\n-${name.repeat(20_000)}`,
      path: `${name}.html`,
      status: "changed" as const,
    }));
    const body = changedComment({ files: [], pages }, PREVIEW);
    expect(body).toContain("2 more diffs were left out");
    expect(body.length).toBeLessThan(65_536);
  });
});
