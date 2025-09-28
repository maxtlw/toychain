// eslint.config.mjs
import js from "@eslint/js";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";
import stylistic from "@stylistic/eslint-plugin";
import importx from "eslint-plugin-import-x";
import n from "eslint-plugin-n";
import unicorn from "eslint-plugin-unicorn";
import security from "eslint-plugin-security";

export default [
  // Global ignores
  {
    ignores: ["dist/**", "node_modules/**", ".toychain/**"],
  },

  // Base JS rules
  js.configs.recommended,

  // TypeScript (type-aware)
  {
    files: ["**/*.ts", "**/*.mts", "**/*.cts"],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: ["./tsconfig.json"],     // enable type-aware rules
        tsconfigRootDir: import.meta.dirname,
        sourceType: "module",
        ecmaVersion: "latest",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
      stylistic,
      "import-x": importx,
      n,
      unicorn,
      security,
    },
    rules: {
      // --- TypeScript safety (not pedantic)
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": "warn",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],

      // --- Imports / ESM hygiene
      "import-x/no-duplicates": "error",
      "import-x/first": "error",
      "import-x/newline-after-import": "warn",
      "import-x/no-useless-path-segments": "warn",
      "import-x/order": ["warn", {
        "newlines-between": "always",
        "alphabetize": { order: "asc", caseInsensitive: true },
        "groups": [["builtin", "external"], ["internal"], ["parent", "sibling", "index"]],
      }],

      // --- Node
      "n/no-missing-import": "off", // TS handles this
      "n/no-process-exit": "off",

      // --- Unicorn (a few low-noise wins)
      "unicorn/prefer-node-protocol": "warn",
      "unicorn/no-array-push-push": "warn",
      "unicorn/no-useless-undefined": "warn",

      // --- Security (keep minimal to avoid FPs)
      "security/detect-object-injection": "off",

      // --- Formatting via ESLint (stylistic)
      "stylistic/indent": ["error", 4, { SwitchCase: 1 }],
      "stylistic/semi": ["error", "always"],
      "stylistic/quotes": ["error", "double", { avoidEscape: true }],
      "stylistic/comma-dangle": ["error", "always-multiline"],
      "stylistic/object-curly-spacing": ["error", "always"],
      "stylistic/array-bracket-spacing": ["error", "never"],
      "stylistic/linebreak-style": ["error", "unix"],
      "stylistic/no-trailing-spaces": "error",
      "stylistic/eol-last": ["error", "always"],
      "stylistic/max-len": ["warn", { code: 120, ignoreStrings: true, ignoreComments: true }],
    },
  },

  // Tests (looser)
  {
    files: ["**/*.test.ts", "**/*.spec.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
];