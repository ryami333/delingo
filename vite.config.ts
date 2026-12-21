import babel from "@rolldown/plugin-babel";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// The dev server reads the env variables from .env. In production, they come
// from Docker Compose.
try {
  process.loadEnvFile(new URL(".env", import.meta.url));
} catch {
  // The file is optional.
}

export default defineConfig({
  server: {
    host: "127.0.0.1",
    // Not the port of stripclub (3000) or ledger (3001). Pocket ID needs a
    // fixed callback URL, so do not switch to a free port.
    port: 3002,
    strictPort: true,
  },
  css: {
    modules: {
      generateScopedName: "[name]__[local]__[hash:base64:5]",
    },
  },
  plugins: [
    tanstackStart({ srcDirectory: "src" }),
    viteReact(),
    babel({
      presets: [reactCompilerPreset()],
    }),
    nitro(),
  ],
});
