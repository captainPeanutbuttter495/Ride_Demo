/** Jest for Cloud Functions. TypeScript is compiled per test file by ts-jest. */
module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.test.json",
        // 151002: ts-jest warns that module "NodeNext" (set by firebase init) is
        // only fully supported with isolatedModules. That option would turn off
        // type checking in tests. This package is CommonJS, so NodeNext emits
        // CommonJS and works; the warning is silenced, type checking stays on.
        diagnostics: { ignoreCodes: [151002] },
      },
    ],
  },
  // lib/ is the compiled build output. Without this, Jest would also find a
  // compiled copy of every test there.
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/lib/"],
};
