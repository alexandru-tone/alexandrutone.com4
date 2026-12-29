import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = process.env.BACKEND_URL ?? "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    // changeOrigin off: Django must see the browser's Host, for ALLOWED_HOSTS and CSRF.
    proxy: Object.fromEntries(
      ["/api", "/admin", "/static", "/login"].map((p) => [p, { target: backend, changeOrigin: false }]),
    ),
  },
});
