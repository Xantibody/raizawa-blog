import type { KnipConfig } from "knip";

const config: KnipConfig = {
  // Voidはapp/pagesとapp/routes配下のファイル配置がそのままURLになる。
  // どこからもimportされないが、これらが入口。void.config.tsはVoidが、cloudflare.config.tsはcfが読む
  entry: [
    "app/pages/**/*.{ts,tsx}",
    "app/routes/**/*.ts",
    "app/**/*.d.ts",
    // 差し替え用。vite.config.tsのaliasがopen-graph-scraperの代わりに読む
    "app/lib/recorded-open-graph.ts",
    // 動きのスクリプト。virtual:page-motion として束ねられる（vite.config.ts）
    "app/motion/page-motion.ts",
    "void.config.ts",
    "cloudflare.config.ts",
  ],
  project: ["app/**/*.{ts,tsx,css}", "scripts/**/*.ts", "test/**/*.ts", "*.ts"],
  // これらはpackage.jsonではなくflake.nixのtoolchainが用意する
  ignoreBinaries: ["nix", "cf"],
  // Voidのtarget "node"がビルドしたサーバ(dist/ssr)が読む。prerenderもこれを通すので、
  // 自分のコードからimportしなくても無いとビルドが落ちる
  ignoreDependencies: ["@hono/node-server"],
};

export default config;
