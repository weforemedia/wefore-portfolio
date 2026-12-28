import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Preact is a small stand-in for React: the page loads about 45 KB less script.
  resolve: { alias: { "react-dom/server": "preact-render-to-string", "react-dom/client": "preact/compat/client", "react-dom": "preact/compat", "react/jsx-runtime": "preact/jsx-runtime", react: "preact/compat" } },
  ssr: { noExternal: true },
  build: {
    target: "es2020",
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
  },
});
