import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en el archivo .env'
  );
}

if (supabaseUrl.includes('supabase.com/dashboard')) {
  throw new Error(
    'URL incorrecta en .env: usa la Project URL de Settings -> API (https://xxxx.supabase.co).'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);