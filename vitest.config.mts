import { defineConfig } from "vitest/config";
import path from "path";

const root = path.dirname(new URL(import.meta.url).pathname);

export default defineConfig({
  resolve: { alias: { "@": path.resolve(root, "./src") } },
  test: {
    // Pure math/logic tests: fast, no DOM.
    environment: "node",
    include: ["src/**/*.test.ts"],
    globals: false,
  },
});
