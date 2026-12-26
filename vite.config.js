import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// The dev server forwards /api to the Spring Boot web service, so the browser only talks to one
// origin and the web service does not need to allow the Vite port in its CORS settings.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const proxy = {
    "/api": {
      target: env.VITE_API_PROXY_TARGET || "http://localhost:8081",
      changeOrigin: true,
      configure: (server) => {
        server.on("proxyReq", (request) => request.removeHeader("origin"));
      },
    },
  };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  };
});
