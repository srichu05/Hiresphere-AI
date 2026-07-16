import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const missingEnvVars = !supabaseUrl || !supabaseAnonKey;

if (missingEnvVars) {
  console.error(
    'Missing frontend environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required.\n' +
    'Create hiresphere-frontend/.env from hiresphere-frontend/.env.example and restart Vite.'
  );
}

const fallbackSupabase = {
  auth: {
    getSession: async () => ({ data: { session: null } }),
    getUser: async () => ({ data: { user: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signOut: async () => ({ error: new Error('Supabase is not configured') }),
    signInWithPassword: async () => ({ error: new Error('Supabase is not configured') }),
    signUp: async () => ({ error: new Error('Supabase is not configured') }),
  },
};

export const supabase = missingEnvVars
  ? fallbackSupabase
  : createClient(supabaseUrl, supabaseAnonKey);
