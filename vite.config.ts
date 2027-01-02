import { resolve } from "node:path";
import { defineConfig, lazyPlugins } from "vite-plus";
import type { OxlintConfig } from "vite-plus/lint";
import tailwindcss from "@tailwindcss/vite";
import { voidReact } from "@void/react/plugin";
import { voidPlugin } from "void";
import { emitRoutesPlugin } from "./app/lib/vite-plugin-emit-routes";
import { gitTimestampsPlugin } from "./app/lib/vite-plugin-git-timestamps";
import { inlineScriptPlugin } from "./app/lib/vite-plugin-inline-script";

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
    ".void",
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
    // Library types (Hono Context, Vite plugin hooks, React props) are not deeply readonly.
    // The rule cannot be satisfied for them without casting (126 sites)
    "typescript/prefer-readonly-parameter-types": "off",
    // Pages and routes reach components and lib through `../`; there is no path alias to use instead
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
    // Void links the stylesheet that the layout imports for its side effect
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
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
      // Void file-based pages need a default-exported component, and the layout is found the same way.
      // Tool config files (vite, void, cf, knip) are loaded the same way by their loaders
      files: [
        "app/pages/**",
        "vite.config.ts",
        "void.config.ts",
        "cloudflare.config.ts",
        "knip.config.ts",
      ],
      rules: { "import/no-default-export": "off" },
    },
    {
      // Config object keys follow each tool's documented order (build, plugins, entry, project).
      // Alphabetising them makes the file harder to check against the upstream docs.
      // The lint block below is the former .oxlintrc.jsonc, so this file is long by nature
      files: ["vite.config.ts", "void.config.ts", "cloudflare.config.ts", "knip.config.ts"],
      rules: { "sort-keys": "off", "max-lines": "off" },
    },
    {
      // Ambient declaration files have no imports/exports by nature
      files: ["**/*.d.ts"],
      rules: { "import/unambiguous": "off" },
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

export default defineConfig({
  lint,
  build: {
    // Inlining nothing keeps small font slices out of the CSS as base64 (it grew to hundreds of KB).
    // The fonts are split by unicode-range, so as files only the slices a page needs are fetched
    assetsInlineLimit: 0,
  },
  // Link cards are built from the record in app/lib/link-cards.json, so no build waits on another site.
  // The alias only reaches into the plugin when Vite bundles it instead of leaving it to Node
  resolve: {
    alias: {
      "open-graph-scraper": resolve(import.meta.dirname, "app/lib/recorded-open-graph.ts"),
    },
  },
  ssr: { noExternal: ["remark-link-card-plus"] },
  // Posts are prose checked by textlint; an oxfmt upgrade must not rewrite 100+ articles
  fmt: { ignorePatterns: ["app/posts/**"] },
  plugins: lazyPlugins(() => [
    voidPlugin(),
    voidReact(),
    tailwindcss(),
    gitTimestampsPlugin(resolve(import.meta.dirname, "app/posts")),
    inlineScriptPlugin("virtual:page-motion", "app/motion/page-motion.ts"),
    emitRoutesPlugin([
      "/feed.xml",
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
      "/robots.txt",
      "/font-licenses.txt",
    ]),
  ]),
  test: {
    exclude: ["**/node_modules/**", "**/.direnv/**"],
  },
});
