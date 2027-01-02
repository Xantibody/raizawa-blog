import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vite-plus/test";
import script from "virtual:page-motion";

describe("page motion script", () => {
  it("should run on its own, and touch nothing before a page comes or goes", () => {
    const events: string[] = [];

    runInNewContext(script, {
      addEventListener: (name: string): void => {
        events.push(name);
      },
    });

    expect(events.toSorted()).toEqual(["click", "pagereveal", "pageswap", "touchstart"]);
  });

  it("should not end the script tag that it is written in", () => {
    expect(script).not.toContain("</");
  });
});
