import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Three.js alone passes the 500 kB warning. The app loads from disk, so size barely matters.
  build: { chunkSizeWarningLimit: 2000 },
  server: {
    // In development, `worldloom --serve` runs the API with the known token "dev".
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
        headers: { "X-WorldLoom-Token": "dev" },
      },
    },
  },
});
