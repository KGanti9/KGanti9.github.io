import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({ base: "/", plugins: [react()], build: { target: "es2022", ...(mode === "preview" ? { copyPublicDir: true } : {}) } }));
