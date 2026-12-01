// Compares two builds of the site and prints what differs as JSON.
// Usage: bun scripts/dist-diff/print-report.ts <base dist> <head dist>
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { compareTrees, hasChanges } from "./compare";

// The first two entries are the runtime and this script, not the user's arguments
const USER_ARGV_START = 2;

const readTree = (root: string): Map<string, Buffer> =>
  new Map(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const path = join(entry.parentPath, entry.name);
        return [path.slice(root.length).replace(/^\//u, ""), readFileSync(path)];
      }),
  );

const [baseDir, headDir] = process.argv.slice(USER_ARGV_START);
if (baseDir === undefined || headDir === undefined) {
  console.error("usage: print-report.ts <base dist> <head dist>");
  process.exit(1);
}

const report = compareTrees(readTree(baseDir), readTree(headDir));
console.log(JSON.stringify({ changed: hasChanges(report), ...report }));
