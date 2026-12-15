// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier/flat");

module.exports = defineConfig([
  expoConfig,
  // Last, so it turns off every style rule above that would fight Prettier.
  prettierConfig,
  {
    // functions/ is its own package with its own tsconfig (Phase 0.6).
    ignores: ["dist/*", "functions/**"],
  },
]);
