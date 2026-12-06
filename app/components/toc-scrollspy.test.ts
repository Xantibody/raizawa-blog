import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vite-plus/test";
import { scrollspyScript } from "./toc-scrollspy";

type Notify = (entries: unknown[]) => void;

interface FakeLink {
  classList: { add: (name: string) => void; remove: (name: string) => void };
  classes: Set<string>;
  getAttribute: () => string;
}

const fakeLink = (href: string): FakeLink => {
  const classes = new Set<string>();
  return {
    classList: {
      add: (name): void => {
        classes.add(name);
      },
      remove: (name): void => {
        classes.delete(name);
      },
    },
    classes,
    getAttribute: () => href,
  };
};

const observers: FakeObserver[] = [];

// Like the browser, the constructor throws unless every rootMargin value is in px or %
const ROOT_MARGIN = /^(?:-?\d+(?:\.\d+)?(?:px|%)\s*){1,4}$/u;

class FakeObserver {
  public readonly notify: Notify;
  public readonly targets: unknown[] = [];

  public constructor(notify: Notify, options: { rootMargin: string }) {
    if (!ROOT_MARGIN.test(options.rootMargin)) {
      throw new SyntaxError(`rootMargin must be in px or %: ${options.rootMargin}`);
    }
    this.notify = notify;
    observers.push(this);
  }

  public observe(target: unknown): void {
    this.targets.push(target);
  }
}

describe("scrollspyScript", () => {
  it("should mark the link of the heading that came into view", () => {
    const links = [fakeLink("#はじめに"), fakeLink("#まとめ")];
    const headings = [{ id: "はじめに" }, { id: "まとめ" }];
    const querySelectorAll = (selector: string): unknown[] => {
      if (selector === ".toc-link") {
        return links;
      }
      return headings;
    };
    runInNewContext(scrollspyScript, {
      IntersectionObserver: FakeObserver,
      document: { querySelectorAll },
      matchMedia: () => ({ matches: true }),
    });
    const [observer] = observers;

    observer?.notify([{ isIntersecting: true, target: { id: "まとめ" } }]);

    expect(observer?.targets).toEqual(headings);
    expect([...(links[0]?.classes ?? [])]).toEqual([]);
    expect([...(links[1]?.classes ?? [])]).toEqual(["active"]);
  });

  it.each([
    ["below lg", false],
    ["at lg and above", true],
  ])("should build the observer %s", (_label, wide) => {
    const before = observers.length;
    runInNewContext(scrollspyScript, {
      IntersectionObserver: FakeObserver,
      document: { querySelectorAll: () => [{ id: "はじめに" }] },
      matchMedia: () => ({ matches: wide }),
    });

    expect(observers).toHaveLength(before + 1);
  });
});
