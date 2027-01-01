import { describe, expect, it } from "vite-plus/test";
import type { Report } from "./compare";
import { changedComment, unchangedComment } from "./comment";

describe("comments", () => {
  it("should say so when the output is the same", () => {
    expect(unchangedComment()).toContain("The output matches main.");
  });

  it("should list each changed page and fold its diff", () => {
    const report: Report = {
      files: [{ path: "assets/islands-client.css", status: "changed" }],
      pages: [
        { diff: "@@ -1 +1 @@\n-two\n+three", path: "posts/a.html", status: "changed" },
        { diff: "", path: "old.html", status: "removed" },
      ],
    };
    const body = changedComment(report);
    expect(body).toContain("The output differs from main.");
    expect(body).toContain("- `assets/islands-client.css` (changed)");
    expect(body).toContain("- `posts/a.html` (changed)");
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
    const body = changedComment({ files: [], pages });
    expect(body.match(/```diff/gu)).toHaveLength(1);
    expect(body).toContain("Same diff: `tag/x/posts/a.html`");
  });

  it("should stop adding diffs before the comment gets too long", () => {
    const pages = ["a", "b", "c", "d"].map((name) => ({
      diff: `@@ -1 +1 @@\n-${name.repeat(20_000)}`,
      path: `${name}.html`,
      status: "changed" as const,
    }));
    const body = changedComment({ files: [], pages });
    expect(body).toContain("2 more diffs were left out");
    expect(body.length).toBeLessThan(65_536);
  });
});
