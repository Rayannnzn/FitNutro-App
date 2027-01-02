import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The first test of a file loads the whole app, which can pass the default 5 seconds on a busy computer.
    testTimeout: 20_000,
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/generated/**"],
      reporter: ["text", "html", "json-summary"],
      thresholds: { statements: 95, branches: 95, functions: 95, lines: 95 },
    },
  },
});
