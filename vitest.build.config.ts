import { defineConfig } from "vitest/config";

// Checks the prerendered output of `npm run build:dist2` (run that first).
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/build/**/*.test.ts"],
  },
});
