import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by Playwright.
    "playwright-report/**",
    "test-results/**",
    // Written by `astryx theme build` and read by `astryx theme add`.
    "src/themes/*/*.d.ts",
    "src/themes/*/*.js",
    "src/themes/*/*.doc.mjs",
  ]),
]);

export default eslintConfig;
