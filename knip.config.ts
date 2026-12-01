import type { KnipConfig } from "knip";

const config: KnipConfig = {
  // Voidはapp/pagesとapp/routes配下のファイル配置がそのままURLになる。
  // どこからもimportされないが、これらが入口。void.config.tsもVoidが読む
  entry: ["app/pages/**/*.{ts,tsx}", "app/routes/**/*.ts", "app/**/*.d.ts", "void.config.ts"],
  project: ["app/**/*.{ts,tsx,css}", "scripts/**/*.ts", "test/**/*.ts", "*.ts"],
  // これらはpackage.jsonではなくflake.nixのtoolchainが用意する
  ignoreBinaries: ["nix"],
  // Voidのtarget "node"がビルドしたサーバ(dist/ssr)が読む。prerenderもこれを通すので、
  // 自分のコードからimportしなくても無いとビルドが落ちる
  ignoreDependencies: ["@hono/node-server"],
};

export default config;
