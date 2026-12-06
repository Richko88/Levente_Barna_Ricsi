import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "../", "");
  const backendPort = env.BACKEND_PORT || "3000";

  return {
    plugins: [vue(), tailwindcss()],
    server: {
      host: "0.0.0.0",
      port: Number(env.FRONTEND_PORT || 5173),
      proxy: {
        "/api": {
          target: `http://localhost:${backendPort}`,
          changeOrigin: true
        }
      }
    }
  };
});
