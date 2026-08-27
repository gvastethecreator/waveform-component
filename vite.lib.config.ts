import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: {
        index: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
        session: fileURLToPath(new URL("./src/entries/session.ts", import.meta.url)),
        analysis: fileURLToPath(new URL("./src/entries/analysis.ts", import.meta.url)),
        vfx: fileURLToPath(new URL("./src/entries/vfx.ts", import.meta.url)),
        react: fileURLToPath(new URL("./src/entries/react.ts", import.meta.url)),
      },
      formats: ["es"],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
    },
  },
});
