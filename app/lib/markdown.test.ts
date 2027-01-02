import { describe, expect, it } from "vite-plus/test";
import { renderMarkdown } from "./markdown";

const EXPECTED_LINE_COUNT = 3;

describe("markdown rendering", () => {
  describe("code blocks", () => {
    it("should render supported language with syntax highlighting", async () => {
      const markdown = "```rust\nfn main() {}\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="shiki');
      expect(html).toContain("copy-button");
    });

    it("should fallback to text for unsupported language", async () => {
      const markdown = "```unknownlang\nsome code\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="shiki');
      expect(html).toContain("some code");
    });

    it("should handle code block without language", async () => {
      const markdown = "```\nplain code\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="shiki');
      expect(html).toContain("plain code");
    });

    it("should parse title from meta string", async () => {
      const markdown = '```rust title="main.rs"\nfn main() {}\n```';
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="code-title"');
      expect(html).toContain("main.rs");
    });
  });

  describe("code block boundary cases (0-1-N)", () => {
    it("should handle empty code block (0)", async () => {
      const markdown = "```rust\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="shiki');
    });

    it("should handle single line code (1)", async () => {
      const markdown = "```rust\nlet x = 1;\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('class="shiki');
      // Shiki tokenizes code, so check for key parts
      expect(html).toContain("let");
      expect(html).toContain("x");
    });

    it("should handle multiple lines code (N)", async () => {
      const markdown = "```rust\nlet x = 1;\nlet y = 2;\nlet z = 3;\n```";
      const { html } = await renderMarkdown(markdown);
      // Each line creates a span.line element
      const lineCount = (html.match(/class="line"/gu) ?? []).length;
      expect(lineCount).toBeGreaterThanOrEqual(EXPECTED_LINE_COUNT);
    });
  });

  describe("shiki transformers", () => {
    it("should render diff add notation", async () => {
      const markdown = "```rust\nlet x = 1; // [!code ++]\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("diff add");
    });

    it("should render diff remove notation", async () => {
      const markdown = "```rust\nlet x = 1; // [!code --]\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("diff remove");
    });

    it("should render highlight notation", async () => {
      const markdown = "```rust\nlet x = 1; // [!code highlight]\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("highlighted");
    });

    it("should render error level notation", async () => {
      const markdown = "```rust\nlet x = 1; // [!code error]\n```";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("error");
    });
  });

  describe("basic markdown", () => {
    it("should render headings", async () => {
      const markdown = "# Heading 1\n## Heading 2";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("<h1 ");
      expect(html).toContain("<h2 ");
    });

    it("should render lists", async () => {
      const markdown = "- item 1\n- item 2";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("<ul>");
      expect(html).toContain("<li>");
    });

    it("should render inline code without shiki", async () => {
      const markdown = "Use `const` for constants.";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("<code>");
      expect(html).not.toContain('class="shiki');
    });

    it("should turn a single newline into a line break", async () => {
      const { html } = await renderMarkdown("line1\nline2");
      expect(html).toMatch(/line1<br\s*\/?>\s*line2/u);
    });

    // These hosts have no record in link-cards.json, so the card falls back to the domain name
    it("should turn a URL on its own line into a card and keep the next line as text", async () => {
      const { html } = await renderMarkdown("https://nonexistent.invalid/\nnext line");
      expect(html).toMatch(
        /<a href="https:\/\/nonexistent\.invalid\/"[^>]*class="remark-link-card-plus__card"/u,
      );
      expect(html).toContain("<p>next line</p>");
    });

    it("should turn an angle-bracket URL on its own line into a card", async () => {
      const { html } = await renderMarkdown("<https://nonexistent.invalid/>");
      expect(html).toContain("remark-link-card-plus__card");
    });

    it("should pass raw HTML through", async () => {
      const { html } = await renderMarkdown('<div class="note">raw</div>');
      expect(html).toContain('<div class="note">raw</div>');
    });

    it("should render tables and strikethrough", async () => {
      const { html } = await renderMarkdown("| a |\n|---|\n| 1 |\n\n~~gone~~");
      expect(html).toContain("<table>");
      expect(html).toMatch(/<(?:s|del)>gone<\/(?:s|del)>/u);
    });

    it("should leave bare URLs as text", async () => {
      const { html } = await renderMarkdown("see https://example.com now");
      expect(html).not.toContain("<a ");
    });

    it("should handle markdown without any code blocks", async () => {
      const markdown = "# Title\n\nJust some text.";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain("<h1 ");
      expect(html).toContain("Just some text.");
      expect(html).not.toContain('class="shiki');
    });
  });

  describe("heading id attributes", () => {
    it("should add id attribute to headings", async () => {
      const markdown = "## Hello World";
      const { html } = await renderMarkdown(markdown);
      expect(html).toContain('id="hello-world"');
    });

    it("should keep an id given in the heading", async () => {
      const { html, toc } = await renderMarkdown("## これはなに？ {#old-id}");
      expect(html).toContain('id="old-id"');
      expect(toc).toEqual([{ id: "old-id", level: 2, text: "これはなに？" }]);
    });

    it("should link each heading to itself", async () => {
      const { html } = await renderMarkdown("## Hello World");
      expect(html).toMatch(/<a [^>]*class="header-anchor"[^>]*href="#hello-world"/u);
    });
  });

  describe("TOC generation (0-1-N)", () => {
    it("should return empty toc for no headings (0)", async () => {
      const markdown = "Just some text.";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toEqual([]);
    });

    it("should return single item toc for one heading (1)", async () => {
      const markdown = "## Section One";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toEqual([{ id: "section-one", level: 2, text: "Section One" }]);
    });

    it("should return multiple items for multiple headings (N)", async () => {
      const markdown = "## First\n### Second\n## Third";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toEqual([
        { id: "first", level: 2, text: "First" },
        { id: "second", level: 3, text: "Second" },
        { id: "third", level: 2, text: "Third" },
      ]);
    });

    it("should handle h4 headings", async () => {
      const markdown = "## Top\n### Mid\n#### Deep";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toHaveLength(3);
      expect(toc[2]).toEqual({ id: "deep", level: 4, text: "Deep" });
    });

    it("should generate unique slugs for duplicate headings", async () => {
      const markdown = "## Setup\n## Setup\n## Setup";
      const { toc } = await renderMarkdown(markdown);
      const ids = toc.map((item) => item.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(toc.length);
    });

    it("should generate slugs for Japanese headings", async () => {
      const markdown = "## はじめに\n## まとめ";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toHaveLength(2);
      expect(toc[0]?.id).not.toBe("");
      expect(toc[1]?.id).not.toBe("");
      expect(toc[0]?.text).toBe("はじめに");
      expect(toc[1]?.text).toBe("まとめ");
    });

    it("should not include headings inside code blocks", async () => {
      const markdown = "## Real Heading\n```\n## Not A Heading\n```";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toHaveLength(1);
      expect(toc[0]?.text).toBe("Real Heading");
    });

    it("should include h1 headings in toc data", async () => {
      const markdown = "# Title\n## Section";
      const { toc } = await renderMarkdown(markdown);
      expect(toc).toHaveLength(2);
      expect(toc[0]).toEqual({ id: "title", level: 1, text: "Title" });
    });

    it("should not leak toc items between consecutive renders", async () => {
      const first = await renderMarkdown("## Alpha\n## Beta");
      expect(first.toc).toHaveLength(2);

      const second = await renderMarkdown("## Gamma");
      expect(second.toc).toHaveLength(1);
      expect(second.toc[0]?.text).toBe("Gamma");
    });
  });
});
