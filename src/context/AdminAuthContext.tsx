import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getSupabaseClient } from '../lib/supabase';
import {
  type AdminProfile,
  signOutAdmin,
  verifyAuthorizedAdminSession,
} from '../services/adminAuthService';

interface AdminAuthContextValue {
  loading: boolean;
  authorized: boolean;
  userId: string | null;
  email: string | null;
  profile: AdminProfile | null;
  authError: string | null;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const state = await verifyAuthorizedAdminSession();
      setAuthorized(state.authorized);
      setUserId(state.userId);
      setEmail(state.email);
      setProfile(state.profile);
      setAuthError(state.error);
    } catch (err) {
      setAuthorized(false);
      setUserId(null);
      setEmail(null);
      setProfile(null);
      setAuthError(err instanceof Error ? err.message : 'Unable to verify admin session.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setAuthorized(false);
        setUserId(null);
        setEmail(null);
        setProfile(null);
        setLoading(false);
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void refreshSession();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await signOutAdmin();
    setAuthorized(false);
    setUserId(null);
    setEmail(null);
    setProfile(null);
    setAuthError(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        authorized,
        userId,
        email,
        profile,
        authError,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider.');
  }
  return ctx;
}
