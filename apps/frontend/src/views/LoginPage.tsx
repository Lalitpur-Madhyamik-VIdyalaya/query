'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Lock, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { QueryLogo } from '../components/QueryLogo';
import { ErrorBanner } from '../components/UiPrimitives';

export function LoginPage() {
  const { login, sessionExpiredNotice, clearSessionNotice } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearSessionNotice();
    setSubmitting(true);

    try {
      const user = await login(username, password);
      if (user.role === 'teacher' || user.role === 'admin') {
        router.replace('/teacher');
      } else {
        router.replace('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090B10] flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <Link href="/">
            <QueryLogo size="lg" showTagline />
          </Link>
          <p className="text-xs text-[#929BAC]">
            Authenticate with your DATA BUREAU credentials to access your personal investigation.
          </p>
        </div>

        {sessionExpiredNotice && (
          <div className="flex items-start gap-2.5 rounded border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{sessionExpiredNotice}</span>
          </div>
        )}

        <div className="rounded border border-[#252D3A] bg-[#151B26] p-6 space-y-5">
          <div className="border-b border-[#252D3A] pb-3">
            <h1 className="text-base font-semibold text-[#F1F3F8]">Operative Sign In</h1>
            <p className="mt-0.5 font-mono text-[11px] text-[#929BAC]">
              SHARED COMPUTER SAFE • SHORT-LIVED HTTPONLY SESSION
            </p>
          </div>

          {error && <ErrorBanner message={error} />}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-xs font-medium text-[#929BAC]">
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#929BAC]" />
                <input
                  id="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex.mercer"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 text-sm text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-[#929BAC]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#929BAC]" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 text-sm text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#7895FF] px-4 py-2.5 text-sm font-semibold text-[#090B10] hover:bg-[#8DA5FF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Verifying Credentials...' : 'Sign In to Terminal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="border-t border-[#252D3A] pt-4 text-center text-xs text-[#929BAC]">
            Have a school access code?{' '}
            <Link href="/register" className="text-[#7895FF] hover:underline font-medium">
              Create student account
            </Link>
          </div>
        </div>

        {/* Shared Computer Reminder */}
        <div className="rounded border border-[#252D3A] bg-[#11151D] p-4 space-y-2.5 text-xs text-[#929BAC]">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#F1F3F8]">
            <KeyRound className="h-3.5 w-3.5 text-[#7895FF]" />
            Shared School Computer Notice
          </div>
          <p className="leading-relaxed">
            Always click <span className="text-[#F1F3F8]">Logout</span> or{' '}
            <span className="text-[#F1F3F8]">Switch Account</span> when leaving a lab workstation.
            Sessions automatically expire after 30 minutes of inactivity.
          </p>
        </div>
      </div>
    </div>
  );
}
