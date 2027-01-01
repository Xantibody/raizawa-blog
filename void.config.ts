import { defineConfig } from "void/config";

export default defineConfig({
  // Pages, routes and the code they share all live under app/
  sourceDir: "app",
  // AIDEV-NOTE: the default Cloudflare target prerenders inside workerd, which refuses the
  // Shiki highlighter that the Markdown layer builds at module scope. Node runs it as is
  target: "node",
  output: "static",
  head: {
    htmlAttrs: { lang: "ja", "data-theme": "kinari" },
    bodyAttrs: { class: "min-h-screen bg-base-100" },
    meta: [
      // eslint-disable-next-line unicorn/text-encoding-identifier-case -- the HTML label, not a Node encoding
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
  },
});
