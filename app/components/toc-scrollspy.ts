// AIDEV-NOTE: Void bundles client code only for islands, which would ship React. TocLayout
// Inlines this function's compiled source instead, so it must not use anything outside its body
const scrollspy = (): void => {
  const links = document.querySelectorAll(".toc-link");
  const headings = document.querySelectorAll("article h2[id], article h3[id], article h4[id]");
  if (links.length === 0 || headings.length === 0) {
    return;
  }
  // Below lg the fixed header covers the top 5rem, so a heading counts once it clears the header.
  // AIDEV-NOTE: rootMargin takes only px or %, and the constructor throws on rem. 80px = 5rem
  let top = "-80px";
  if (globalThis.matchMedia("(min-width: 1024px)").matches) {
    top = "0px";
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          // Compare the attribute: `hash` percent-encodes the Japanese heading ids.
          // AIDEV-NOTE: not the one-call switch method: its name is a daisyUI class, and Tailwind's
          // Source scan would then ship that component's CSS
          for (const link of links) {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${entry.target.id}`) {
              link.classList.add("active");
            }
          }
        }
      }
    },
    { rootMargin: `${top} 0px -80% 0px` },
  );
  for (const heading of headings) {
    observer.observe(heading);
  }
};

// What the page runs: the function, called once
const scrollspyScript = `(${String(scrollspy)})();`;

export { scrollspyScript };
