import {
  AUTHORIZED_ADMIN_EMAIL,
  getSupabaseClient,
  isSupabaseConfigured,
} from '../lib/supabase';
import type { Database } from '../types/supabase';

export type AdminProfile = Database['public']['Tables']['admin_profiles']['Row'];

export interface AdminAuthState {
  authorized: boolean;
  userId: string | null;
  email: string | null;
  profile: AdminProfile | null;
  error: string | null;
}

export function isAuthorizedEmail(email: string | null | undefined): boolean {
  return (email ?? '').trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL;
}

/**
 * Verifies the active Supabase Auth session against the server (`auth.getUser()`)
 * and confirms authorization via RLS-protected `public.admin_profiles`.
 * Never trusts localStorage or unverified client claims alone.
 */
export async function verifyAuthorizedAdminSession(): Promise<AdminAuthState> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured()) {
    return {
      authorized: false,
      userId: null,
      email: null,
      profile: null,
      error: 'Supabase credentials are not configured in this environment.',
    };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return {
      authorized: false,
      userId: null,
      email: null,
      profile: null,
      error: null,
    };
  }

  const user = userData.user;
  if (!isAuthorizedEmail(user.email)) {
    await supabase.auth.signOut();
    return {
      authorized: false,
      userId: null,
      email: null,
      profile: null,
      error: 'Access denied. Only the authorized village administrator can access this portal.',
    };
  }

  // Server-enforced RLS check against public.admin_profiles
  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || !profile || !isAuthorizedEmail(profile.email)) {
    await supabase.auth.signOut();
    return {
      authorized: false,
      userId: null,
      email: null,
      profile: null,
      error:
        profileError?.message ??
        'Admin profile verification failed. Ensure your account email is confirmed and initialized in Supabase Auth.',
    };
  }

  return {
    authorized: true,
    userId: user.id,
    email: profile.email,
    profile,
    error: null,
  };
}

/**
 * Signs in with Supabase email/password authentication and enforces
 * single-admin authorization on both client and Postgres RLS.
 */
export async function signInAdmin(email: string, password: string): Promise<AdminAuthState> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured. Check VITE_SUPABASE_URL and publishable key.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    throw new Error('Please enter both your administrator email and password.');
  }

  if (!isAuthorizedEmail(normalizedEmail)) {
    throw new Error('Access denied. This portal is restricted to the authorized village administrator.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? 'Invalid administrator credentials.');
  }

  const verified = await verifyAuthorizedAdminSession();
  if (!verified.authorized) {
    throw new Error(verified.error ?? 'Authorization check failed.');
  }

  return verified;
}

/**
 * Sends a secure Supabase password reset / initialization email
 * exclusively for the authorized admin email.
 */
export async function sendAdminPasswordReset(email: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!isAuthorizedEmail(normalizedEmail)) {
    throw new Error('Password reset is only permitted for the authorized administrator email.');
  }

  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function updateAdminDisplayName(fullName: string): Promise<AdminProfile> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const { data, error } = await supabase
    .from('admin_profiles')
    .update({ full_name: fullName.trim() })
    .eq('id', userData.user.id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Unable to update admin profile.');
  }

  return data;
}
