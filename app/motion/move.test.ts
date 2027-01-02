import { describe, expect, it } from "vite-plus/test";
import { linkTowards, moveBetween } from "./move";

describe("moveBetween", () => {
  it.each([
    ["/", "/posts", "open"],
    ["/posts", "/posts/2026/01/a", "open"],
    ["/posts/page/2", "/posts/2026/01/a", "open"],
    ["/category", "/category/%E3%81%8E", "open"],
    ["/category/%E3%81%8E", "/category/%E3%81%8E/posts/2026/01/a", "open"],
    // A post and the one after it are side by side
    ["/posts/2026/01/a", "/posts/2026/01/b", "open"],
    ["/posts/2026/01/a", "/posts", "close"],
    ["/posts/2026/01/a", "/posts/page/2", "close"],
    ["/tag/Rust/posts/2026/01/a", "/tag", "close"],
    ["/posts", "/", "close"],
    ["/posts", "/posts/page/2", "next"],
    ["/posts/page/3", "/posts/page/10", "next"],
    ["/posts/page/2", "/posts", "previous"],
    ["/posts", "/posts", undefined],
    ["/posts", "/posts/page/1", undefined],
    ["/", "/", undefined],
  ])("should see %s to %s as %s", (from, to, move) => {
    expect(moveBetween(from, to)).toBe(move);
  });

  it("should not take a list for a part of another whose name starts the same", () => {
    expect(moveBetween("/tag/Rust2026", "/tag/Rust")).toBe("open");
  });
});

describe("linkTowards", () => {
  const links = ["/posts", "/tag", "/tag/Rust", "/tag/Rust2026"].map((pathname) => ({ pathname }));

  it("should find the link to the page itself", () => {
    expect(linkTowards(links, "/tag/Rust")?.pathname).toBe("/tag/Rust");
  });

  it("should find the nearest list that the page is in", () => {
    expect(linkTowards(links, "/tag/Rust/posts/2026/01/a")?.pathname).toBe("/tag/Rust");
    expect(linkTowards(links, "/posts/page/2")?.pathname).toBe("/posts");
  });

  it("should find nothing when no link leads there", () => {
    expect(linkTowards(links, "/category/%E3%81%8E")).toBeUndefined();
  });
});
