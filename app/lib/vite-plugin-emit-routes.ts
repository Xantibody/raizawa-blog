import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Plugin } from "vite-plus";

interface FetchableApp {
  fetch: (request: Request) => Promise<Response>;
}

const isFetchableApp = (value: unknown): value is FetchableApp =>
  typeof value === "object" && value !== null && "fetch" in value;

const loadApp = async (appFile: string): Promise<FetchableApp> => {
  const mod: unknown = await import(pathToFileURL(appFile).href);
  if (typeof mod === "object" && mod !== null && "default" in mod && isFetchableApp(mod.default)) {
    return mod.default;
  }
  throw new Error(`${appFile} has no default-exported app with fetch()`);
};

// AIDEV-NOTE: Void's prerender writes only .html, so feed.xml, sitemap.xml, the llms files and
// Robots.txt are fetched from the built server app once the client build is done
const emitRoutesPlugin = (paths: readonly string[]): Plugin => {
  let distDir = "";

  return {
    apply: "build",

    closeBundle: {
      async handler(): Promise<void> {
        if (this.environment.name !== "client") {
          return;
        }
        const app = await loadApp(join(distDir, "ssr/app.js"));
        await Promise.all(
          paths.map(async (path) => {
            const response = await app.fetch(new Request(`http://localhost${path}`));
            if (!response.ok) {
              throw new Error(`${path}: HTTP ${response.status}`);
            }
            const file = join(distDir, "client", path);
            mkdirSync(dirname(file), { recursive: true });
            writeFileSync(file, await response.text());
          }),
        );
      },
      order: "post",
      sequential: true,
    },

    configResolved(config): void {
      distDir = join(config.root, "dist");
    },

    enforce: "post",

    name: "vite-plugin-emit-routes",
  };
};

export { emitRoutesPlugin };
