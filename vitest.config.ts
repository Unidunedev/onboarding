import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: [
      "src/**/*.{test,spec}.{ts,tsx}",
      "estudos/src/**/*.{test,spec}.{ts,tsx}",
      "estudos/worker/**/*.{test,spec}.{ts,tsx}",
    ],
    env: {
      VITE_SUPABASE_URL: "https://exemplo.supabase.co",
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_teste",
    },
  },
});
