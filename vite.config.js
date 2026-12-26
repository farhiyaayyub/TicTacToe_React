import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function forwardTo(target) {
  return {
    target,
    changeOrigin: true,
    configure: (server) => {
      server.on("proxyReq", (request) => request.removeHeader("origin"));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const proxy = {
    "/api": forwardTo(env.VITE_API_PROXY_TARGET || "http://localhost:8081"),
    "/tictactoe": forwardTo(env.VITE_SERVLET_PROXY_TARGET || "http://localhost:8080"),
  };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  };
});
