'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Lock, Tag, User } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { QueryLogo } from '../components/QueryLogo';
import { ErrorBanner } from '../components/UiPrimitives';

export function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [accessCode, setAccessCode] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await register({ username, displayName, password, accessCode });
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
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
            Register with your teacher’s school access code. No personal email required.
          </p>
        </div>

        <div className="rounded border border-[#252D3A] bg-[#151B26] p-6 space-y-5">
          <div className="border-b border-[#252D3A] pb-3">
            <h1 className="text-base font-semibold text-[#F1F3F8]">Student Enrollment</h1>
            <p className="mt-0.5 font-mono text-[11px] text-[#929BAC]">
              DEMO ACCESS CODE: NEOTERRA-2042
            </p>
          </div>

          {error && <ErrorBanner message={error} />}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div className="space-y-1.5">
              <label htmlFor="accessCode" className="block text-xs font-medium text-[#929BAC]">
                School Access Code
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7895FF]" />
                <input
                  id="accessCode"
                  type="text"
                  required
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                  placeholder="NEOTERRA-2042"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 font-mono text-sm uppercase text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-xs font-medium text-[#929BAC]">
                Username (for login)
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#929BAC]" />
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. jordan.k"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 text-sm text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="displayName" className="block text-xs font-medium text-[#929BAC]">
                Operative Display Name (shown on leaderboards)
              </label>
              <div className="relative">
                <Tag className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#929BAC]" />
                <input
                  id="displayName"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Agent Cipher"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 text-sm text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-[#929BAC]">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#929BAC]" />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong password"
                  className="w-full rounded border border-[#252D3A] bg-[#11151D] py-2 pl-9 pr-3 text-sm text-[#F1F3F8] placeholder-[#929BAC]/50 focus:border-[#7895FF] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#7895FF] px-4 py-2.5 text-sm font-semibold text-[#090B10] hover:bg-[#8DA5FF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Creating Operative Profile...' : 'Register & Enter Bureau'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="border-t border-[#252D3A] pt-4 text-center text-xs text-[#929BAC]">
            Already have an account?{' '}
            <Link href="/login" className="text-[#7895FF] hover:underline font-medium">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
