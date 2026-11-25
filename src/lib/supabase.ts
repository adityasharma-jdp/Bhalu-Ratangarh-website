import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

let cachedClient: SupabaseClient<Database> | null = null;
let cachedConfigKey = '';

export const AUTHORIZED_ADMIN_EMAIL = 'adityasankhi20@gmail.com';
export const VILLAGE_GALLERY_BUCKET = 'village-gallery';

export interface SupabaseConfig {
  url: string;
  key: string;
}

/**
 * Reads Supabase client credentials from Vite environment variables.
 * Prefers the modern publishable key (`VITE_SUPABASE_PUBLISHABLE_KEY`),
 * falling back to `VITE_SUPABASE_ANON_KEY` for compatibility.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
  const key = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!url || !key) {
    return null;
  }

  return {
    url: url.replace(/\/$/, ''),
    key,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Returns a typed Supabase browser client with persistent Auth session support,
 * or `null` when credentials are not configured.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  const nextKey = `${config.url}::${config.key}`;
  if (!cachedClient || cachedConfigKey !== nextKey) {
    cachedClient = createClient<Database>(config.url, config.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    cachedConfigKey = nextKey;
  }

  return cachedClient;
}

/**
 * Resolves a stored relative path in `village-gallery` (or an external/static URL)
 * to a renderable image URL.
 */
export function resolveGalleryImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('/')) {
    return imagePath;
  }
  const supabase = getSupabaseClient();
  if (!supabase) return imagePath;
  const { data } = supabase.storage.from(VILLAGE_GALLERY_BUCKET).getPublicUrl(imagePath);
  return data.publicUrl;
}
