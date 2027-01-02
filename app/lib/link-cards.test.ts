import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { renderMarkdown } from "./markdown";

// A host that cannot exist: its title can only come from the record, never from the network
vi.mock("./link-cards.json", () => ({
  default: {
    "https://recorded.invalid/page": {
      description: "Recorded description",
      image: "https://recorded.invalid/image.png",
      title: "Recorded <title>",
    },
  },
}));

describe("link cards", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should take the title, description and image from the record", async () => {
    const { html } = await renderMarkdown("https://recorded.invalid/page");
    expect(html).toContain('__title">Recorded &lt;title&gt;</div>');
    expect(html).toContain('__description">Recorded description</div>');
    expect(html).toContain('<img src="https://recorded.invalid/image.png"');
  });

  it("should share one record between the anchors of a page", async () => {
    const { html } = await renderMarkdown("https://recorded.invalid/page#section");
    expect(html).toContain('href="https://recorded.invalid/page#section"');
    expect(html).toContain('__title">Recorded &lt;title&gt;</div>');
  });

  it("should report a page that has no record and how to add it", async () => {
    const log = vi.spyOn(console, "error").mockReturnValue();
    const { html } = await renderMarkdown("https://unrecorded.invalid/");
    expect(html).toContain('__title">unrecorded.invalid</div>');
    expect(log).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/https:\/\/unrecorded\.invalid\/.*bun run link-cards/u),
    );
  });
});
