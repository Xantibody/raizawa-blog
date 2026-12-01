// AIDEV-NOTE: cf comes from the flake toolchain, not node_modules, so `cf/config` cannot be
// Imported for defineConfig; a plain object is what defineConfig returns anyway.
// The site is prebuilt by `vp build` and deployed as an assets-only Worker, so there is no entrypoint
const config = {
  worker: {
    name: "r-aizawa-blog",
    compatibilityDate: "2024-04-01",
    assets: {
      notFoundHandling: "404-page",
    },
  },
};

export default config;
