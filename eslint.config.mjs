import setEslint from "@monospaced/set-config/eslint";

export default [
  { ignores: ["src/v1/"] },
  ...setEslint,
  {
    // Everything in src except the client script runs under Node at build
    // time, where the Baseline browser-support rule doesn't apply.
    files: ["src/**"],
    ignores: ["src/scripts/**"],
    rules: { "baseline-js/use-baseline": "off" },
  },
  {
    // Unused vars are a warning, not an error, so work-in-progress imports
    // and commented-out code paths don't break the build while iterating.
    files: ["**/*.{js,cjs,mjs,jsx}"],
    rules: { "no-unused-vars": "warn" },
  },
  {
    files: ["**/*.{ts,cts,mts,tsx}"],
    rules: { "@typescript-eslint/no-unused-vars": "warn" },
  },
];
