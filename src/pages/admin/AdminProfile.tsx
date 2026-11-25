import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, KeyRound, Mail, User, CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  sendAdminPasswordReset,
  updateAdminDisplayName,
} from '../../services/adminAuthService';
import { AUTHORIZED_ADMIN_EMAIL } from '../../lib/supabase';

export default function AdminProfile() {
  const { email, profile, userId, refreshSession } = useAdminAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile?.full_name]);

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      await updateAdminDisplayName(fullName.trim());
      await refreshSession();
      setStatusMessage({ type: 'success', text: 'Admin profile name updated.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update admin profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSendReset = async () => {
    setSendingReset(true);
    setStatusMessage(null);
    try {
      await sendAdminPasswordReset(email ?? AUTHORIZED_ADMIN_EMAIL);
      setStatusMessage({
        type: 'success',
        text: `Password reset email sent to ${email ?? AUTHORIZED_ADMIN_EMAIL}.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send password reset email.',
      });
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <AdminLayout
      title="Admin Profile"
      subtitle="Authorized administrator identity, role verification & password recovery"
    >
      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`mb-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
            statusMessage.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#D9A441]/40 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#702B32] p-3 text-[#D9A441]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#702B32]">
                Verified Administrator Account
              </h2>
              <p className="text-xs text-[#6B5449]">
                Protected by Supabase Auth &amp; Postgres Row Level Security
              </p>
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-[#FFF7E8] px-4 py-3">
              <dt className="flex items-center gap-2 font-medium text-[#6B5449]">
                <Mail className="h-4 w-4 text-[#C27834]" /> Authorized Email
              </dt>
              <dd className="font-semibold text-[#30251F]">{email ?? AUTHORIZED_ADMIN_EMAIL}</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#FFF7E8] px-4 py-3">
              <dt className="flex items-center gap-2 font-medium text-[#6B5449]">
                <User className="h-4 w-4 text-[#C27834]" /> Role
              </dt>
              <dd className="rounded-full bg-[#702B32] px-3 py-0.5 text-xs font-semibold text-[#FFF7E8]">
                {profile?.role ?? 'super_admin'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl bg-[#FFF7E8] px-4 py-3">
              <dt className="font-medium text-[#6B5449]">Auth User ID</dt>
              <dd className="truncate font-mono text-xs text-[#30251F]">{userId ?? '—'}</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-6 rounded-2xl border border-[#D9A441]/40 bg-white p-6 shadow-xs">
          <form onSubmit={handleSaveName} className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#702B32]">Display Details</h2>
            <div>
              <label
                htmlFor="admin-full-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#6B5449]"
              >
                Full Name
              </label>
              <input
                id="admin-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Bhalu Ratangarh Administrator"
                className="mt-1.5 w-full rounded-xl border border-[#D9A441]/50 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#30251F] focus:border-[#702B32] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#702B32] px-5 py-2.5 text-sm font-semibold text-[#FFF7E8] transition hover:bg-[#5B2127] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          <div className="border-t border-[#D9A441]/30 pt-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#702B32]">
              <KeyRound className="h-4 w-4 text-[#C27834]" /> Password Security
            </h3>
            <p className="mt-1 text-xs text-[#6B5449]">
              Send a secure Supabase password recovery link to{' '}
              <span className="font-semibold">{email ?? AUTHORIZED_ADMIN_EMAIL}</span>.
            </p>
            <button
              type="button"
              onClick={handleSendReset}
              disabled={sendingReset}
              className="mt-3 rounded-xl border border-[#702B32] px-4 py-2 text-xs font-semibold text-[#702B32] transition hover:bg-[#702B32] hover:text-[#FFF7E8] disabled:opacity-60"
            >
              {sendingReset ? 'Sending reset link...' : 'Send Password Reset Email'}
            </button>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
