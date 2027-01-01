import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import {
  FONT_PACKAGES,
  ICON_PACKAGE,
  buildFontLicenses,
  readPackageLicense,
} from "./font-licenses";

describe("buildFontLicenses", () => {
  it("should put every font's license under its package name", () => {
    const text = buildFontLicenses((pkg) => `license of ${pkg}`);

    for (const pkg of FONT_PACKAGES) {
      expect(text).toContain(`== ${pkg} ==\n\nlicense of ${pkg}\n`);
    }
  });

  it("should read the OFL text that each installed package ships", () => {
    for (const pkg of FONT_PACKAGES) {
      expect(readPackageLicense(pkg)).toContain("SIL Open Font License, Version 1.1");
    }
  });

  it("should carry the icons' ISC license as well", () => {
    expect(buildFontLicenses(readPackageLicense)).toContain(`== ${ICON_PACKAGE} ==\n\nISC License`);
  });

  it("should list exactly the fonts the layout imports", () => {
    const layout = readFileSync(new URL("../pages/layout.tsx", import.meta.url), "utf8");
    const imported = [...layout.matchAll(/import "(@fontsource\/[^/"]+)\//gu)].map(
      (match) => match[1],
    );

    expect(imported).toEqual([...FONT_PACKAGES]);
  });
});
