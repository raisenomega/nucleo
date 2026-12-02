// NÚCLEO by raisen — configuración de ESLint 9 (flat config).
// El enforcement duro (cero any, ≤75 líneas, aislamiento de tenant, sin marca) vive en
// scripts/validate-before-push.sh y los hooks; esto es el linter base de TS/React.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "**/routeTree.gen.ts",
      "supabase/functions/**",
      "**/*.config.{js,ts,mjs,cjs}",
      "coverage/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
  },
);
