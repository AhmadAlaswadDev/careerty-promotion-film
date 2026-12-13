import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        site: root + "index.html",
        studio: root + "studio/index.html",
        promo: root + "promo/index.html"
      }
    }
  }
});
