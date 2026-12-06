import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

// 自前で配っているフォント。app/pages/layout.tsx の import と同じものを並べる
const FONT_PACKAGES = [
  "@fontsource/zen-antique-soft",
  "@fontsource/zen-old-mincho",
  "@fontsource/zen-kaku-gothic-new",
  "@fontsource/0xproto",
  "@fontsource/ibm-plex-sans-jp",
] as const;

// AIDEV-NOTE: どれも SIL OFL 1.1。フォントを配るときは著作権表示とライセンス本文を添える必要がある
// (OFL 第 2 条)。fontsource の woff2 は著作権表示を残しているが、ライセンス本文 (name ID 13) を
// 削っているので、本文はこのファイルで配る
const buildFontLicenses = (readLicense: (pkg: string) => string): string =>
  FONT_PACKAGES.map((pkg) => `== ${pkg} ==\n\n${readLicense(pkg).trim()}\n`).join("\n");

const readPackageLicense = (pkg: string): string =>
  readFileSync(createRequire(import.meta.url).resolve(`${pkg}/LICENSE`), "utf8");

export { buildFontLicenses, FONT_PACKAGES, readPackageLicense };
