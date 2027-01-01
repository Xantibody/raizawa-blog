import { describe, expect, it } from "vite-plus/test";
import { POSTS_PER_PAGE, countPages, getLaterPages, getPage, getPageHref } from "./pagination";

const listOf = (length: number): number[] => Array.from({ length }, (_unused, index) => index);

describe("getPageHref", () => {
  it("should return the list itself for page 1", () => {
    expect(getPageHref("/posts", 1)).toBe("/posts");
    expect(getPageHref("/tag/Rust", 1)).toBe("/tag/Rust");
  });

  it("should return {basePath}/page/{n} for page 2+", () => {
    expect(getPageHref("/posts", 2)).toBe("/posts/page/2");
    expect(getPageHref("/tag/Rust", 10)).toBe("/tag/Rust/page/10");
  });
});

describe("countPages", () => {
  it("should count pages at the boundaries (0-1-N)", () => {
    expect(countPages(0)).toBe(0);
    expect(countPages(1)).toBe(1);
    expect(countPages(POSTS_PER_PAGE)).toBe(1);
    expect(countPages(POSTS_PER_PAGE + 1)).toBe(2);
  });
});

describe("getLaterPages", () => {
  it("should be empty when everything fits on page 1", () => {
    expect(getLaterPages(0)).toEqual([]);
    expect(getLaterPages(POSTS_PER_PAGE)).toEqual([]);
  });

  it("should run from page 2 to the last page", () => {
    expect(getLaterPages(POSTS_PER_PAGE + 1)).toEqual([2]);
    expect(getLaterPages(POSTS_PER_PAGE * 3 + 1)).toEqual([2, 3, 4]);
  });
});

describe("getPage", () => {
  it("should return page 1 when the URL has no page number", () => {
    const page = getPage(listOf(POSTS_PER_PAGE + 1));
    expect(page?.currentPage).toBe(1);
    expect(page?.totalPages).toBe(2);
    expect(page?.posts).toEqual(listOf(POSTS_PER_PAGE));
  });

  it("should put the rest on the last page", () => {
    expect(getPage(listOf(POSTS_PER_PAGE + 1), "2")?.posts).toEqual([POSTS_PER_PAGE]);
  });

  it("should show every item exactly once across the pages", () => {
    const items = listOf(POSTS_PER_PAGE * 2 + 3);
    const shown = [1, 2, 3].flatMap((page) => getPage(items, String(page))?.posts ?? []);
    expect(shown).toEqual(items);
  });

  it("should return undefined for a page the list does not have", () => {
    for (const param of ["0", "-1", "3", "1.5", "abc"]) {
      expect(getPage(listOf(POSTS_PER_PAGE + 1), param)).toBeUndefined();
    }
  });

  it("should return undefined for an empty list", () => {
    expect(getPage([])).toBeUndefined();
  });
});
