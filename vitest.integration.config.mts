import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    globalSetup: ["tests/integration/global-setup.ts"],
    hookTimeout: 60_000,
    include: ["tests/integration/**/*.test.ts"],
    testTimeout: 60_000,
  },
});
