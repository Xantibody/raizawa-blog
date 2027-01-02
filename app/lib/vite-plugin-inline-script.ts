import { build } from "vite-plus";
import type { Plugin } from "vite-plus";

// AIDEV-NOTE: Void bundles client code only for islands, which would ship React. This bundles one
// Script into a string instead, and the layout writes it into every page
const bundle = async (input: string): Promise<{ code: string; sources: string[] }> => {
  const output = await build({
    build: {
      minify: true,
      modulePreload: false,
      rolldownOptions: { input, output: { format: "iife" } },
      write: false,
    },
    configFile: false,
    logLevel: "warn",
    publicDir: false,
  });
  const [result] = [output].flat();
  if (result === undefined || !("output" in result)) {
    throw new Error(`${input} was not built`);
  }
  const [{ code, moduleIds }] = result.output;
  // Ids that start with a null byte are the bundler's own, not files
  return { code: code.trim(), sources: moduleIds.filter((id) => !id.startsWith("\0")) };
};

const inlineScriptPlugin = (virtualId: string, input: string): Plugin => {
  const resolvedId = `\0${virtualId}`;

  return {
    async load(id): Promise<string | undefined> {
      if (id !== resolvedId) {
        return undefined;
      }
      const { code, sources } = await bundle(input);
      // The inner build is out of Vite's sight: without this, the dev server keeps the first result
      for (const source of sources) {
        this.addWatchFile(source);
      }
      return `export default ${JSON.stringify(code)};`;
    },

    name: "vite-plugin-inline-script",

    resolveId(id): string | undefined {
      if (id !== virtualId) {
        return undefined;
      }
      return resolvedId;
    },
  };
};

export { inlineScriptPlugin };
