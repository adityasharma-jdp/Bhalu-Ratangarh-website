import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { AUTHORIZED_ADMIN_EMAIL, isSupabaseConfigured } from '../../lib/supabase';
import {
  sendAdminPasswordReset,
  signInAdmin,
} from '../../services/adminAuthService';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function AdminLogin() {
  useDocumentTitle(
    'Admin Login — खम्मा घणी सा!',
    'Secure Rajasthan-themed administration portal login for Bhalu Ratangarh Digital Village.'
  );

  const navigate = useNavigate();
  const location = useLocation();
  const { authorized, loading: authLoading, refreshSession } = useAdminAuth();

  const [email, setEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const state = location.state as { from?: string; reason?: string } | null;
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (!authLoading && authorized) {
      const target = state?.from && state.from.startsWith('/admin') && state.from !== '/admin/login'
        ? state.from
        : '/admin';
      navigate(target, { replace: true });
    }
  }, [authLoading, authorized, navigate, state]);

  useEffect(() => {
    if (state?.reason) {
      setError(state.reason);
    }
  }, [state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabaseReady) {
      setError('Supabase credentials are not configured in this deployment.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(email, password);
      await refreshSession();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setNotice(null);
    setResetSending(true);
    try {
      await sendAdminPasswordReset(email);
      setNotice(
        `A secure password setup/reset link has been sent to ${AUTHORIZED_ADMIN_EMAIL} (if initialized in Supabase Auth).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send password reset email.');
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF7E8] via-[#F4E3C2] to-[#E6C792] px-4 py-10 sm:px-6">
      {/* Subtle Animated Royal Mandana Background */}
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] opacity-15 animate-mandala-slow"
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 240" fill="none" className="h-full w-full text-[#702B32]">
          <circle cx="120" cy="120" r="110" stroke="currentColor" strokeWidth="2" strokeDasharray="8 6" />
          <circle cx="120" cy="120" r="82" stroke="#B85C38" strokeWidth="2" />
          <circle cx="120" cy="120" r="54" stroke="#D9A441" strokeWidth="3" />
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={i}
              x1="120"
              y1="10"
              x2="120"
              y2="230"
              stroke="currentColor"
              strokeWidth="1"
              transform={`rotate(${i * 11.25} 120 120)`}
            />
          ))}
        </svg>
      </div>

      <div
        className="pointer-events-none absolute -bottom-28 -left-28 h-[340px] w-[340px] opacity-10 animate-mandala-slow"
        aria-hidden="true"
      >
        <svg viewBox="0 0 200 200" fill="none" className="h-full w-full text-[#702B32]">
          <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx="100" cy="100" r="60" stroke="#D9A441" strokeWidth="2.5" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-lg">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#702B32]/25 bg-[#FFFDF8]/90 px-3.5 py-2 text-xs font-semibold text-[#702B32] shadow-sm transition hover:bg-[#EAD8B5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Village Website
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441] bg-[#702B32] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFF7E8]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D9A441]" />
            Single-Admin Secure CMS
          </span>
        </div>

        {/* Royal Haveli Jharokha Card */}
        <div className="overflow-hidden rounded-3xl border-2 border-[#D9A441] bg-[#FFFDF8] shadow-2xl">
          {/* Jharokha Arch Header */}
          <div className="relative border-b-2 border-[#D9A441]/60 bg-gradient-to-b from-[#702B32] to-[#561F25] px-6 pb-7 pt-8 text-center text-[#FFF7E8] sm:px-8">
            <svg
              viewBox="0 0 360 32"
              className="mx-auto mb-3 h-7 w-64 text-[#D9A441]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 28 H118 C134 28 144 10 180 6 C216 10 226 28 242 28 H350"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <circle cx="180" cy="18" r="5" fill="currentColor" />
              <circle cx="96" cy="22" r="2.5" fill="currentColor" opacity="0.8" />
              <circle cx="264" cy="22" r="2.5" fill="currentColor" opacity="0.8" />
            </svg>

            <h1 className="font-hindi text-3xl font-extrabold tracking-wide text-[#D9A441] sm:text-4xl">
              खम्मा घणी सा!
            </h1>
            <p className="font-hindi mt-1.5 text-lg font-semibold text-[#FFF7E8]">
              पधारो म्हारे गाँव में
            </p>
            <p className="font-display mt-2 text-sm font-medium tracking-wide text-[#EAD8B5]">
              Welcome to Your Village Administration Portal
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#B85C38] bg-[#B85C38]/10 p-3.5 text-xs leading-relaxed text-[#702B32]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#77805B] bg-[#77805B]/10 p-3.5 text-xs leading-relaxed text-[#30251F]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4D5538]" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]"
                >
                  Authorized Administrator Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B85C38]" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="adityasankhi20@gmail.com"
                    className="w-full rounded-xl border border-[#DFC89F] bg-[#FFF7E8] py-3 pl-10 pr-4 text-sm text-[#30251F] focus:border-[#702B32] focus:bg-[#FFFDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#702B32]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B85C38]" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full rounded-xl border border-[#DFC89F] bg-[#FFF7E8] py-3 pl-10 pr-11 text-sm text-[#30251F] focus:border-[#702B32] focus:bg-[#FFFDF8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#702B32]/75 hover:bg-[#EAD8B5]/60 hover:text-[#702B32]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#30251F]/85">
                  <input
                    type="checkbox"
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="h-4 w-4 rounded border-[#DFC89F] text-[#702B32] focus:ring-[#D9A441]"
                  />
                  <span>Keep session active securely</span>
                </label>

                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={resetSending || !supabaseReady}
                  className="inline-flex items-center gap-1 font-semibold text-[#702B32] hover:underline disabled:opacity-50"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#B85C38]" />
                  {resetSending ? 'Sending...' : 'Reset / Initialize Password'}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || !supabaseReady}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#702B32] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[#FFF7E8] shadow-md transition hover:bg-[#5B2127] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#D9A441] border-t-transparent" />
                    Verifying Credentials...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#D9A441]" />
                    Enter Administration Portal
                  </>
                )}
              </button>
            </form>

            {/* First-Time Account Initialization Guide */}
            <div className="mt-6 border-t border-[#EAD8B5] pt-4">
              <button
                type="button"
                onClick={() => setShowSetupGuide((prev) => !prev)}
                className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#344C70] hover:underline"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" />
                  First-time Admin Account Initialization Guide
                </span>
                <span>{showSetupGuide ? 'Hide' : 'Show'}</span>
              </button>

              {showSetupGuide && (
                <div className="mt-3 space-y-2 rounded-2xl border border-[#DFC89F] bg-[#FFF7E8] p-4 text-xs leading-relaxed text-[#30251F]/90">
                  <p className="font-semibold text-[#702B32]">
                    No hardcoded passwords exist in this codebase. To initialize your administrator account once:
                  </p>
                  <ol className="list-decimal space-y-1 pl-4">
                    <li>
                      Open your Supabase Dashboard → <strong>Authentication → Users</strong>.
                    </li>
                    <li>
                      Click <strong>Add user → Create new user</strong>.
                    </li>
                    <li>
                      Enter email <code>{AUTHORIZED_ADMIN_EMAIL}</code>, choose your private password, and enable <strong>Auto Confirm User</strong>.
                    </li>
                    <li>
                      Postgres automatically provisions your <code>admin_profiles</code> record on confirmation; sign in here immediately.
                    </li>
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
