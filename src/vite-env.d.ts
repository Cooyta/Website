/// <reference types="vite/client" />

interface ImportMetaEnv {
  VITE_SUPABASE_URL: string;
  VITE_SUPABASE_ANON_KEY: string;
  VITE_SUPABASE_SERVICE_ROLE?: string;
  VITE_STRIPE_PUBLISHABLE_KEY?: string;
  VITE_SENTRY_DSN?: string;
  VITE_USE_MOCK?: string;
  DEV: boolean;
  PROD: boolean;
  MODE: string;
}

interface ImportMeta {
  env: ImportMetaEnv;
}
