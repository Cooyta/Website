import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  base: "/",
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    minify: 'terser',
    // Increase chunk size warning limit - icons are inherently large
    chunkSizeWarningLimit: 600,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        // Additional compression
        passes: 2,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      mangle: {
        safari10: true,
      },
      format: {
        comments: false,
      },
    },
    rollupOptions: {
      output: {},
    },
    // CSS optimization
    cssCodeSplit: true,
    // Ensure proper module preload
    modulePreload: {
      polyfill: true,
    },
  },
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      'react-router-dom',
      '@tanstack/react-query',
      '@supabase/supabase-js',
    ],
    // Allow Vite to optimize `recharts` so chunk init order is correct
    // (removing the previous exclusion that caused the charts chunk error)
    exclude: [],
  },
  // Performance: enable esbuild for dependencies
  esbuild: {
    // Remove legal comments
    legalComments: 'none',
  },
});
