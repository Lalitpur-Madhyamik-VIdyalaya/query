'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Lock, LogOut, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import { ErrorBanner } from '../components/UiPrimitives';

export function SettingsPage() {
  const { user, session, refreshUser, logout } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaved, setPwSaved] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);
    try {
      await apiRequest('/api/student/profile', {
        method: 'PATCH',
        body: { displayName },
      });
      await refreshUser();
      setProfileSaved(true);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update display name.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSaved(false);
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setPwSaved(true);
      await refreshUser();
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Unable to change password.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div className="border-b border-[#252D3A] pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
          ACCOUNT // SECURITY &amp; IDENTITY
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Account Settings</h1>
      </div>

      {/* Display Name */}
      <form
        onSubmit={handleSaveDisplayName}
        className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
          <User className="h-4 w-4 text-[#7895FF]" />
          Operative Display Name
        </div>
        <p className="text-xs text-[#929BAC]">
          This name is shown on class and global leaderboards instead of your real name.
        </p>

        {profileError && <ErrorBanner message={profileError} />}
        {profileSaved && (
          <div className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Display name updated.
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            minLength={2}
            maxLength={36}
            className="flex-1 rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-sm text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
          >
            Save Name
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
          <Lock className="h-4 w-4 text-[#7895FF]" />
          Change Password
        </div>

        {pwError && <ErrorBanner message={pwError} />}
        {pwSaved && (
          <div className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Password updated securely.
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="password"
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-sm text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
          />
          <input
            type="password"
            placeholder="New password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-sm text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded border border-[#7895FF]/50 bg-[#7895FF]/15 px-4 py-2 text-xs font-semibold text-[#7895FF] hover:bg-[#7895FF]/25 cursor-pointer"
        >
          Update Password
        </button>
      </form>

      {/* Shared-Device Session Security */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Shared Computer Session Protection
        </div>

        {session && (
          <div className="rounded border border-[#252D3A] bg-[#11151D] p-3.5 font-mono text-xs space-y-1 text-[#929BAC]">
            <div>Session ID: <span className="text-[#F1F3F8]">{session.sessionId}</span></div>
            <div>Expires At: <span className="text-[#F1F3F8]">{new Date(session.expiresAt).toLocaleString()}</span></div>
            <div>Cookie Mode: <span className="text-emerald-400">HttpOnly • No LocalStorage Credentials</span></div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              await logout('Switched account. Previous student data cleared.');
              router.replace('/login');
            }}
            className="inline-flex items-center gap-2 rounded border border-[#252D3A] bg-[#11151D] px-4 py-2 text-xs font-medium text-[#F1F3F8] hover:border-[#7895FF]/50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Switch Account
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace('/login');
            }}
            className="inline-flex items-center gap-2 rounded border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Revoke Session &amp; Logout
          </button>
        </div>
      </div>
    </div>
  );
}
