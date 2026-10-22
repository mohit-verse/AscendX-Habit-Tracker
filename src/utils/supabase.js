import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    import.meta.env.SUPABASE_URL ||
    'https://placeholder-url.supabase.co';

const supabaseKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.SUPABASE_ANON_KEY ||
    'placeholder-anon-key';

const serviceRoleKey =
    import.meta.env.SUPABASE_SERVICE_ROLE_KEY ||
    import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

export const supabase = createClient(
    supabaseUrl,
    supabaseKey
);

// Admin client should never run in the browser. The service role key is a secret and
// must only be used on a secure server-side route or backend environment.
export const supabaseAdmin =
    typeof window === 'undefined' && serviceRoleKey
        ? createClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })
        : null;
