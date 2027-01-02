import { build } from "vite-plus";
import type { Plugin } from "vite-plus";

// AIDEV-NOTE: Void bundles client code only for islands, which would ship React. This bundles one
// Script into a string instead, and the layout writes it into every page
const bundle = async (input: string): Promise<string> => {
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
  return result.output[0].code.trim();
};

const inlineScriptPlugin = (virtualId: string, input: string): Plugin => {
  const resolvedId = `\0${virtualId}`;

  return {
    async load(id): Promise<string | undefined> {
      if (id !== resolvedId) {
        return undefined;
      }
      return `export default ${JSON.stringify(await bundle(input))};`;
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
