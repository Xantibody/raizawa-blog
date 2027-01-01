import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// 自前で配っているフォント。app/pages/layout.tsx の import と同じものを並べる
const FONT_PACKAGES = [
  "@fontsource/zen-antique-soft",
  "@fontsource/zen-old-mincho",
  "@fontsource/zen-kaku-gothic-new",
  "@fontsource/0xproto",
  "@fontsource/ibm-plex-sans-jp",
] as const;

// マークの SVG も HTML に焼き込んで配っている。ISC も著作権表示とライセンス本文を求める
const ICON_PACKAGE = "lucide-react";

// AIDEV-NOTE: フォントはどれも SIL OFL 1.1。フォントを配るときは著作権表示とライセンス本文を添える必要がある
// (OFL 第 2 条)。fontsource の woff2 は著作権表示を残しているが、ライセンス本文 (name ID 13) を
// 削っているので、本文はこのファイルで配る
const buildFontLicenses = (readLicense: (pkg: string) => string): string =>
  [...FONT_PACKAGES, ICON_PACKAGE]
    .map((pkg) => `== ${pkg} ==\n\n${readLicense(pkg).trim()}\n`)
    .join("\n");

// Lucide-react does not export its LICENSE, so it is read next to package.json
const readPackageLicense = (pkg: string): string => {
  const manifest = createRequire(import.meta.url).resolve(`${pkg}/package.json`);
  return readFileSync(join(dirname(manifest), "LICENSE"), "utf8");
};

export { buildFontLicenses, FONT_PACKAGES, ICON_PACKAGE, readPackageLicense };
