import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    exclude: [...configDefaults.exclude, "e2e/**", ".superpowers/**"],
    // Keep isolation, but only initialize a DOM for component suites.
    maxWorkers: 2,
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          exclude: ["**/*.{jsx,tsx}"],
        },
      },
      {
        extends: true,
        test: {
          name: "ui",
          environment: "jsdom",
          include: ["**/*.{test,spec}.{jsx,tsx}"],
        },
      },
    ],
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
    css: true,
  },
});
