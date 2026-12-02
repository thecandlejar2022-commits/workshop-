import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  // Make server-only settings from .env (ADMIN_PASSWORD, DB_PATH, ...) visible to server functions
  // during `vite dev`. Real environment variables always win over the file.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
    process.env[key] ??= value;
  }

  return {
    server: {
      port: 8080,
    },
    plugins: [
      tsConfigPaths(),
      tanstackStart({
        server: { entry: "server" },
      }),
      viteReact(),
      tailwindcss(),
    ],
  };
});
