import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "https://rayone.kyptronix.us",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          console.log("Proxying request:", path);
          return path;
        },
      },
    },
  },
});
