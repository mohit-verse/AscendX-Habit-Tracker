import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ??
    import.meta.env.SUPABASE_URL;

const supabaseKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ??
    import.meta.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'Missing Supabase environment variables. In Vercel, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for the frontend. Keep SUPABASE_SERVICE_ROLE_KEY only on the server.'
    );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
    },
});

// Service role key is a secret and should never be used in the browser.
// Only use it in server-side code or serverless functions.
export const supabaseAdmin = null;
