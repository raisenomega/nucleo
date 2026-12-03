// NÚCLEO by raisen — configuración de ESLint 9 (flat config).
// El enforcement duro (cero any, ≤75 líneas, aislamiento de tenant, sin marca) vive en
// scripts/validate-before-push.sh y los hooks; esto es el linter base de TS/React.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

const unusedOpts = {
  argsIgnorePattern: "^_",
  varsIgnorePattern: "^_",
  caughtErrorsIgnorePattern: "^_",
  ignoreRestSiblings: true, // ({ node, ...rest }) — omitir una prop sin "usarla"
};
const exprOpts = { allowShortCircuit: true, allowTernary: true }; // r.ok ? toast.success() : toast.error()

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      "**/.output/**", // build de nitro/vite (bundles, no fuente)
      "**/.vercel/**", // output de despliegue (bundles, no fuente)
      "**/routeTree.gen.ts",
      "apps/web/public/service-worker*.js", // generados desde sw-src/ (gitignored)
      "supabase/functions/**",
      "**/*.config.{js,ts,mjs,cjs}",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // TS/React: la base no-unused-vars la apaga tseslint (no entiende tipos); usamos la de @typescript-eslint.
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...reactHooks.configs.recommended.rules, // rules-of-hooks: error · exhaustive-deps: warn
      "@typescript-eslint/no-unused-vars": ["error", unusedOpts],
      "@typescript-eslint/no-unused-expressions": ["error", exprOpts],
    },
  },
  {
    // JS puro (service workers, scripts): la base sí aplica.
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "no-unused-vars": ["error", unusedOpts],
      "@typescript-eslint/no-unused-vars": ["error", unusedOpts], // tseslint la activa también en .js
      "no-unused-expressions": ["error", exprOpts],
    },
  },
  {
    // Service workers: templates fuente de apps/web/sw-src/ (los de public/ son generados e ignorados).
    files: ["apps/web/sw-src/**"],
    languageOptions: { globals: { ...globals.serviceworker } },
  },
  {
    // Scripts de build/herramienta en Node.
    files: ["scripts/**", "**/*.{mjs,cjs}"],
    languageOptions: { globals: { ...globals.node } },
  },
);
