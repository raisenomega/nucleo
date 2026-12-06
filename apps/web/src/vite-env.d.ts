/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_DEMO_URL?: string;
  readonly VITE_DEMO_HOST?: string;
  readonly VITE_DEMO_EMAIL?: string;
  readonly VITE_DEMO_PASS?: string;
  readonly VITE_DEMO_NAME?: string;
}
