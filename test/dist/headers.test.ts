import { describe, expect, it } from "vite-plus/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const headersFile = resolve(import.meta.dirname, "../../dist/client/_headers");

// Cloudflare's _headers: an unindented URL pattern, then its headers indented beneath it
const parseHeaders = (text: string): Map<string, Map<string, string>> => {
  const rules = new Map<string, Map<string, string>>();
  let current = new Map<string, string>();
  const lines = text
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.trim().startsWith("#"));
  for (const line of lines) {
    if (/^\s/u.test(line)) {
      const [name = "", ...value] = line.trim().split(":");
      current.set(name.trim().toLowerCase(), value.join(":").trim());
    } else {
      current = new Map();
      rules.set(line.trim(), current);
    }
  }
  return rules;
};

describe("dist/client/_headers", () => {
  it("should let browsers keep hashed assets for a year without revalidating", () => {
    expect(existsSync(headersFile), "dist/client/_headers is missing").toBe(true);

    const rules = parseHeaders(readFileSync(headersFile, "utf8"));

    expect(rules.get("/assets/*")?.get("cache-control")).toBe(
      "public, max-age=31536000, immutable",
    );
  });
});
