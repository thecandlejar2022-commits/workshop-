import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.{test,spec}.{ts,tsx}", "src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@backend": path.resolve(__dirname, "./backend"),
      "@frontend": path.resolve(__dirname, "./frontend"),
      "@assets": path.resolve(__dirname, "./assets"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
