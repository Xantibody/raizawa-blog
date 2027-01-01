import { describe, expect, it } from "vite-plus/test";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const client = resolve(import.meta.dirname, "../../dist/client");

// Vite appends an 8-character content hash: font-latin-400-normal-SuRw7mFX.woff2
const HASHED = /-[\w-]{8}\.[a-z\d]+$/u;

describe("dist/client/assets", () => {
  it("should name every file by its content hash", () => {
    expect(existsSync(client), "dist/client is missing: run `bun run build` first").toBe(true);

    const unhashed = readdirSync(resolve(client, "assets")).filter((name) => !HASHED.test(name));

    expect(unhashed).toEqual([]);
  });
});
