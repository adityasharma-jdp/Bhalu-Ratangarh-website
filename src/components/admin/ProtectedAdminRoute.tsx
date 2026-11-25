import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

export function ProtectedAdminRoute({ children }: { children?: React.ReactNode }) {
  const { loading, authorized, authError } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF7E8] px-4">
        <div className="folk-card max-w-sm rounded-3xl p-8 text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-[#EAD8B5] border-t-[#702B32]" />
          <p className="font-hindi mt-4 text-base font-bold text-[#702B32]">खम्मा घणी सा!</p>
          <p className="mt-1 text-xs text-[#30251F]/80">
            Verifying royal administration session...
          </p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from: location.pathname,
          reason: authError ?? 'Please sign in with the authorized administrator account.',
        }}
      />
    );
  }

  return <>{children ?? <Outlet />}</>;
}

export function UnauthorizedNotice({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-[#B85C38] bg-[#B85C38]/10 p-3.5 text-sm text-[#702B32]"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
