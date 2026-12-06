import { defineHandler } from "void";
import { buildFontLicenses, readPackageLicense } from "../lib/font-licenses";

export const GET = defineHandler((c) => c.text(buildFontLicenses(readPackageLicense)));
