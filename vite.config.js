import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "./",
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("/scheduler/")
          ) {
            return "react-vendor";
          }
          if (id.includes("/lucide-react/")) {
            return "icons-vendor";
          }
          if (
            id.includes("@firebase/auth") ||
            id.includes("@firebase/app/") ||
            id.includes("@firebase/component") ||
            id.includes("@firebase/util") ||
            id.includes("@firebase/logger") ||
            id.includes("/idb/") ||
            id.includes("/firebase/app/") ||
            id.includes("/firebase/auth/")
          ) {
            return "firebase-auth";
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
  },
});
