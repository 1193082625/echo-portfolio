import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [nextTypeScript],
  },
  {
    files: ["server/**/*.js"],
    languageOptions: { sourceType: "commonjs" },
  },
  globalIgnores([".history/**", ".specstory/**", ".workbuddy/**", "coverage/**", "server/data/**"]),
]);
