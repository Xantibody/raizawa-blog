import { resolve } from "node:path";
import { defineConfig, lazyPlugins } from "vite-plus";
import type { OxlintConfig } from "vite-plus/lint";
import { defaultExtensionMap } from "hono/ssg";
import honox from "honox/vite";
import ssg from "@hono/vite-ssg";
import tailwindcss from "@tailwindcss/vite";
import { gitTimestampsPlugin } from "./app/lib/vite-plugin-git-timestamps";

const entry = "./app/server.ts";

// Moved from .oxlintrc.jsonc by `vp migrate`. Comments are carried over by hand
const lint: OxlintConfig = {
  // Enable TypeScript, Unicorn, Oxc, Node, JSDoc, and Import plugins
  plugins: ["typescript", "unicorn", "oxc", "node", "jsdoc", "import"],
  env: {
    builtin: true,
    es2024: true,
    browser: true,
    node: true,
  },
  ignorePatterns: [
    "dist",
    "node_modules",
    ".honox",
    ".direnv",
    "*.log",
    "/nix/store/**",
    // Generated files
    "app/lib/posts-data.ts",
    "app/lib/posts-data.d.ts",
    // Design handoff artifacts, not product code
    "design_handoff_paper_blog",
  ],
  // Maximum strictness: ALL categories enabled as error
  categories: {
    correctness: "error",
    suspicious: "error",
    pedantic: "error",
    perf: "error",
    style: "error",
    restriction: "error",
    nursery: "error",
  },
  rules: {
    // ===================
    // Restriction rules opted out (each bans a construct this project relies on)
    // ===================
    // Async/await is the async model of this SSG codebase; the rule targets generator-based codebases
    "oxc/no-async-await": "off",
    // Optional chaining (ES2020) is supported by all build/runtime targets (env is es2024)
    "oxc/no-optional-chaining": "off",
    // Object rest/spread (ES2018) is supported by all targets
    "oxc/no-rest-spread-properties": "off",
    // `undefined` is the idiomatic absence value in TypeScript (optional props, `?? undefined`);
    // The rule guards against pre-ES5 environments where `undefined` was mutable
    "no-undefined": "off",
    // Direct opposite of no-default-export (both live in restriction); named exports win
    "import/prefer-default-export": "off",
    // Always `return await` for better stack traces.
    // This also satisfies require-await in async delegation functions required by promise-function-async
    "typescript/return-await": ["error", "always"],
    // ===================
    // Rules added between oxlint 1.42 and 1.94 that this codebase opts out of
    // ===================
    // One declaration per statement is the house style (329 sites); combining them hurts diffs
    "one-var": "off",
    // Library types (Hono Context, MarkdownIt, Vite plugin hooks) are not deeply readonly.
    // The rule cannot be satisfied for them without casting (126 sites)
    "typescript/prefer-readonly-parameter-types": "off",
    // HonoX routes reach components and lib through `../`; there is no path alias to use instead
    "import/no-relative-parent-imports": "off",
    // Everything here runs in Node at build time (SSG, Vite plugin, scripts)
    "import/no-nodejs-modules": "off",
    // Build-time code and CLI scripts read files and run git synchronously on purpose
    "node/no-sync": "off",
    // Named imports from node:path are used everywhere; the rule wants `import path from`
    "unicorn/import-style": "off",
    // Contradicts unicorn/prefer-top-level-await, which the scripts override turns on
    "node/no-top-level-await": "off",
    // Match results are read by position next to the regex; naming every group adds noise
    "prefer-named-capture-group": "off",
    // `__raw` is Shiki's documented meta property
    "no-underscore-dangle": ["error", { allow: ["__raw"] }],
    // Vite hooks fall through to "not handled" by returning nothing; an explicit
    // `return undefined` trips unicorn/no-useless-undefined and `return null` trips unicorn/no-null
    "typescript/consistent-return": "off",
    // ===================
    // Override category defaults with custom options
    // ===================
    // Unused variables - allow underscore prefix for intentional unused
    "no-unused-vars": [
      "error",
      {
        vars: "all",
        varsIgnorePattern: "^_",
        args: "after-used",
        argsIgnorePattern: "^_",
      },
    ],
    // Limit cyclomatic complexity (not in any category)
    complexity: ["error", { max: 7 }],
    // ===================
    // TypeScript Rules
    // ===================
    "typescript/no-unused-vars": [
      "error",
      {
        vars: "all",
        varsIgnorePattern: "^_",
        args: "after-used",
        argsIgnorePattern: "^_",
      },
    ],
    "typescript/no-explicit-any": "error",
    "typescript/no-floating-promises": "error",
    "typescript/await-thenable": "error",
    // Enforce `import type` with separate style
    // (inline style conflicts with restriction rule no-import-type-side-effects)
    "typescript/consistent-type-imports": [
      "error",
      {
        prefer: "type-imports",
        disallowTypeAnnotations: false,
        fixStyle: "separate-type-imports",
      },
    ],
    "typescript/no-unnecessary-type-arguments": "error",
    "typescript/strict-boolean-expressions": [
      "error",
      {
        allowNullableBoolean: false,
        allowNullableObject: false,
        allowString: false,
        allowNumber: false,
      },
    ],
    "typescript/no-extraneous-class": "error",
    // Ban @ts-ignore, allow @ts-expect-error with description (override pedantic default)
    "typescript/ban-ts-comment": [
      "error",
      {
        "ts-ignore": true,
        "ts-expect-error": "allow-with-description",
      },
    ],
    // ===================
    // Node.js Rules
    // ===================
    "node/no-exports-assign": "error",
    "node/no-new-require": "error",
    // ===================
    // JSDoc Rules
    // ===================
    "jsdoc/check-access": "warn",
    "jsdoc/check-property-names": "warn",
    "jsdoc/empty-tags": "warn",
    "jsdoc/implements-on-classes": "warn",
    "jsdoc/no-defaults": "warn",
    "jsdoc/require-param-name": "warn",
    "jsdoc/require-property": "warn",
    "jsdoc/require-property-description": "warn",
    "jsdoc/require-property-name": "warn",
    "jsdoc/require-returns-description": "warn",
    // ===================
    // Import Rules
    // ===================
    // Allow up to 15 dependencies for route files with many component imports
    "import/max-dependencies": ["error", { max: 15 }],
    // Enforce top-level `import type` style (compatible with no-import-type-side-effects)
    "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
    // Separate `import type` lines are required by consistent-type-specifier-style,
    // So they must not count as duplicates
    "no-duplicate-imports": ["error", { allowSeparateTypeImports: true }],
    "import/first": "error",
    "import/no-duplicates": "error",
    "import/no-mutable-exports": "error",
    "import/no-named-default": "error",
    // Allow named exports (common pattern for multi-function modules)
    "import/no-named-export": "off",
    // ===================
    // Unicorn Rules
    // ===================
    // Disable top-level await in src (library code should not use top-level await)
    "unicorn/prefer-top-level-await": "off",
    // ===================
    // Style Rules
    // ===================
    curly: ["error", "all"],
    "no-magic-numbers": ["error", { ignore: [-1, 0, 1] }],
    // Sort imports - ignore declaration sort to avoid conflicts with syntax ordering
    "sort-imports": ["error", { ignoreDeclarationSort: true }],
    // Allow PascalCase library functions that aren't constructors
    "new-cap": ["error", { capIsNewExceptions: ["Shiki"] }],
    // Allow common short identifiers
    "id-length": ["error", { exceptions: ["c"] }],
    // Added by `vp migrate`: keep vitest/vite imports pointing at vite-plus
    "vite-plus/prefer-vite-plus-imports": "error",
  },
  overrides: [
    {
      // HonoX file-based routing requires default exports in routes and the server entry.
      // Tool config files (vite, knip) are loaded the same way by their loaders
      files: ["app/routes/**", "app/server.ts", "vite.config.ts", "knip.config.ts"],
      rules: { "import/no-default-export": "off" },
    },
    {
      // Config object keys follow each tool's documented order (build, plugins, entry, project).
      // Alphabetising them makes the file harder to check against the upstream docs.
      // The lint block below is the former .oxlintrc.jsonc, so this file is long by nature
      files: ["vite.config.ts", "knip.config.ts"],
      rules: { "sort-keys": "off", "max-lines": "off" },
    },
    {
      // Ambient declaration files have no imports/exports by nature
      files: ["**/*.d.ts"],
      rules: { "import/unambiguous": "off" },
    },
    {
      // The hono/jsx element type includes Promise<HtmlEscapedString>, so these rules
      // Would force every JSX component to be async and change render semantics
      files: ["**/*.tsx"],
      rules: {
        "typescript/promise-function-async": "off",
        "typescript/return-await": "off",
      },
    },
    {
      // HonoX server entry point has type inference issues with createApp
      files: ["app/server.ts"],
      rules: {
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-argument": "off",
      },
    },
    {
      // Relaxed rules for test files
      files: ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "test/**/*.ts"],
      rules: {
        "no-console": "off",
        "no-magic-numbers": "off",
        "typescript/no-explicit-any": "warn",
        "typescript/no-floating-promises": "warn",
        "max-lines-per-function": "off",
        "no-await-in-loop": "off",
        // A test body is a straight arrange/act/assert sequence; splitting it to
        // Satisfy a statement count hides what is being verified
        "max-statements": "off",
      },
    },
    {
      // Build scripts can use console
      files: ["scripts/**/*.ts"],
      rules: {
        "no-console": "off",
        "unicorn/prefer-top-level-await": "error",
        // A CLI reports failure through its exit status; there is no caller to throw to
        "unicorn/no-process-exit": "off",
        // $EDITOR is the interface for "which editor to open", set by the user's shell
        "node/no-process-env": "off",
      },
    },
    {
      // JSX components tend to be longer due to markup
      files: ["**/*.tsx"],
      rules: { "max-lines-per-function": ["error", { max: 100 }] },
    },
  ],
  options: {
    typeAware: true,
    typeCheck: true,
  },
  jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
};

// HonoX SSG requires a 2-stage build when using external CSS files:
// 1. `vp build --mode client` - Build CSS assets and generate manifest
// 2. `vp build` - SSG build that resolves CSS paths from manifest
// See: https://github.com/honojs/honox#using-tailwind-css
export default defineConfig(({ mode }) => {
  // Stage 1: Client build for CSS assets
  if (mode === "client") {
    return {
      build: {
        rollupOptions: {
          input: ["./app/style.css"],
          output: {
            assetFileNames: "static/[name]-[hash].[ext]",
          },
        },
        emptyOutDir: false,
        manifest: true,
      },
      plugins: lazyPlugins(() => [tailwindcss()]),
    };
  }
  // AIDEV-NOTE: vp check / lint / fmt resolve this config without `--mode client`,
  // So the lint and fmt blocks only take effect in this branch
  return {
    lint,
    // Posts are prose checked by textlint; an oxfmt upgrade must not rewrite 100+ articles
    fmt: { ignorePatterns: ["app/posts/**"] },
    build: {
      emptyOutDir: false,
    },
    // AIDEV-NOTE: honox inlines every dependency into the SSG module runner, which has no
    // `require`. The Markdown parser is a native addon, and unified and the link card plugin
    // Pull in CommonJS packages, so these are left for Node to load
    ssr: { external: ["@ox-content/napi", "remark-link-card-plus", "unified"] },
    plugins: lazyPlugins(() => [
      tailwindcss(),
      gitTimestampsPlugin(resolve(import.meta.dirname, "app/posts")),
      honox(),
      ssg({
        entry,
        extensionMap: {
          "application/rss+xml": "xml",
          ...defaultExtensionMap,
        },
      }),
    ]),
    test: {
      exclude: ["**/node_modules/**", "**/.direnv/**"],
    },
  };
});
