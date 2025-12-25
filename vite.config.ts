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
      output: {
        // Improved manual chunks for better caching
        manualChunks: (id) => {
          // React core - rarely changes
          if (id.includes('node_modules/react/') || 
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')) {
            return 'react-core';
          }
          
          // React Router
          if (id.includes('react-router')) {
            return 'router';
          }
          
          // Radix UI components - group by usage frequency
          if (id.includes('@radix-ui')) {
            // Core UI components used everywhere
            if (id.includes('dialog') || 
                id.includes('dropdown') || 
                id.includes('popover') ||
                id.includes('tooltip')) {
              return 'radix-core';
            }
            // Form-related components
            if (id.includes('checkbox') || 
                id.includes('select') || 
                id.includes('switch') ||
                id.includes('radio') ||
                id.includes('slider')) {
              return 'radix-forms';
            }
            // Navigation components
            if (id.includes('tabs') || 
                id.includes('accordion') ||
                id.includes('navigation') ||
                id.includes('menubar')) {
              return 'radix-nav';
            }
            // Other Radix components
            return 'radix-misc';
          }
          
          // Supabase - large but needed early
          if (id.includes('@supabase')) {
            return 'supabase';
          }
          
          // React Query
          if (id.includes('@tanstack/react-query')) {
            return 'query';
          }
          
          // Charts - only loaded on analytics pages
          if (id.includes('recharts') || id.includes('d3-')) {
            return 'charts';
          }
          
          // Payments - only loaded on checkout
          if (id.includes('@stripe')) {
            return 'payments';
          }
          
          // Date picker - forms only
          if (id.includes('react-day-picker') || id.includes('date-fns')) {
            return 'dates';
          }
          
          // Form handling
          if (id.includes('react-hook-form') || 
              id.includes('@hookform') || 
              id.includes('zod')) {
            return 'forms';
          }
          
          // Icons - split for better caching
          if (id.includes('lucide-react')) {
            return 'icons';
          }
          
          // i18n
          if (id.includes('i18next')) {
            return 'i18n';
          }
          
          // QR code - rarely used
          if (id.includes('qrcode')) {
            return 'qrcode';
          }
          
          // Sentry - analytics
          if (id.includes('@sentry')) {
            return 'sentry';
          }
          
          // Vercel analytics
          if (id.includes('@vercel')) {
            return 'vercel-analytics';
          }
          
          // Other utilities
          if (id.includes('clsx') || 
              id.includes('tailwind-merge') ||
              id.includes('class-variance-authority')) {
            return 'styling-utils';
          }
        },
      },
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
      'recharts',
      'd3-shape',
      'd3-scale',
      'd3-path',
      'd3-array',
      'd3-interpolate',
      'd3-color',
      'd3-format',
      'd3-time',
      'd3-time-format',
    ],
  },
  // Performance: enable esbuild for dependencies
  esbuild: {
    // Remove legal comments
    legalComments: 'none',
  },
});
