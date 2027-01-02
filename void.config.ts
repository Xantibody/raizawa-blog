import { defineConfig } from "void/config";
import { FIRST_VIEW_ID } from "./app/lib/config";

const PAGE_MOTION =
  "@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}";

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
    link: [
      // ページの間を動かす宣言。ほかの動きは app/motion/motion.css にある。CSS のファイルに置くと、
      // 最初の描画に間に合わず動かないことがある
      { rel: "stylesheet", href: `data:text/css,${encodeURIComponent(PAGE_MOTION)}` },
      { rel: "expect", href: `#${FIRST_VIEW_ID}`, blocking: "render" },
    ],
    meta: [
      // eslint-disable-next-line unicorn/text-encoding-identifier-case -- the HTML label, not a Node encoding
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
  },
});
