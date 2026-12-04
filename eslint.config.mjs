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
    // Generated test and review output (git-ignored).
    "playwright-report/**",
    "test-results/**",
    ".lighthouseci/**",
    // Third-party design tooling (Impeccable) installed by Kyle.
    ".agents/**",
    ".claude/skills/**",
    ".github/skills/**",
    ".codex/**",
    ".superpowers/**",
  ]),
]);

export default eslintConfig;
