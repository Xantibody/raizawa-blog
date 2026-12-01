// Prints the PR comment for a report from print-report.ts.
// Usage: bun scripts/dist-diff/print-comment.ts <report.json> [preview URL]
import { readFileSync } from "node:fs";
import type { Report } from "./compare";
import { hasChanges } from "./compare";
import { changedComment, unchangedComment } from "./comment";

// The first two entries are the runtime and this script, not the user's arguments
const USER_ARGV_START = 2;

const isReport = (value: unknown): value is Report =>
  typeof value === "object" &&
  value !== null &&
  "files" in value &&
  "pages" in value &&
  Array.isArray(value.files) &&
  Array.isArray(value.pages);

const [reportFile, previewUrl] = process.argv.slice(USER_ARGV_START);
if (reportFile === undefined) {
  console.error("usage: print-comment.ts <report.json> [preview URL]");
  process.exit(1);
}

const report: unknown = JSON.parse(readFileSync(reportFile, "utf8"));
if (!isReport(report)) {
  console.error(`${reportFile} is not a report from print-report.ts`);
  process.exit(1);
}
if (!hasChanges(report)) {
  console.log(unchangedComment());
  process.exit(0);
}
if (previewUrl === undefined) {
  console.error("the output changed, so the preview URL is required");
  process.exit(1);
}
console.log(changedComment(report, previewUrl));
