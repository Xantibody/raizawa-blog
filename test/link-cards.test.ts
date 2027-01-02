import { expect, it, vi } from "vite-plus/test";
import { matter } from "gray-matter-es";
import { renderMarkdown } from "../app/lib/markdown";

const posts = import.meta.glob<string>("../app/posts/**/*.md", {
  eager: true,
  import: "default",
  query: "?raw",
});

// A card without a record shows the bare domain as its title, and the build still succeeds.
// Rendering the posts asks the plugin itself which URLs become cards. The plugin reports a
// Missing record only through console.error, and each line names the URL and the command to run
it("should have a record for every link card in the posts", async () => {
  const log = vi.spyOn(console, "error").mockReturnValue();
  for (const post of Object.values(posts)) {
    await renderMarkdown(matter(post).content);
  }
  const reports = log.mock.calls.map(([message]) => String(message));
  log.mockRestore();
  expect(Object.keys(posts).length).toBeGreaterThan(0);
  expect(reports).toEqual([]);
}, 60_000);
