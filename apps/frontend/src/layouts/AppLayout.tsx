'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Flame,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  RefreshCw,
  Settings,
  Shield,
  Terminal,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { QueryLogo } from '../components/QueryLogo';
import { LoadingState } from '../components/UiPrimitives';

export function AppShell({
  children,
  requireTeacher = false,
}: {
  children: React.ReactNode;
  requireTeacher?: boolean;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    } else if (!loading && user && requireTeacher && !isTeacher) {
      router.replace('/dashboard');
    }
  }, [loading, user, requireTeacher, isTeacher, router]);

  if (loading || !user || (requireTeacher && !isTeacher)) {
    return (
      <div className="min-h-screen bg-[#090B10] flex items-center justify-center">
        <LoadingState label="Verifying DATA BUREAU clearance..." />
      </div>
    );
  }

  const handleLogout = async (switchAccount = false) => {
    await logout(
      switchAccount
        ? 'Previous session cleared. Sign in with the next student account.'
        : undefined
    );
    router.replace('/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Command', icon: LayoutDashboard },
    { href: '/story', label: 'Story Map', icon: Map },
    { href: '/daily', label: 'Daily Brief', icon: Terminal },
    { href: '/achievements', label: 'Badges', icon: Award },
    { href: '/leaderboards', label: 'Rankings', icon: Trophy },
  ];

  const isActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F1F3F8] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[#252D3A] bg-[#090B10]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="focus:outline-none">
              <QueryLogo size="sm" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#151B26] text-[#F1F3F8] border border-[#252D3A]'
                        : 'text-[#929BAC] hover:text-[#F1F3F8] hover:bg-[#11151D]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}

              {isTeacher && (
                <Link
                  href="/teacher"
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive('/teacher')
                      ? 'bg-[#9B83FF]/15 text-[#9B83FF] border border-[#9B83FF]/40'
                      : 'text-[#9B83FF]/80 hover:text-[#9B83FF] hover:bg-[#11151D]'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  Teacher Console
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-3 rounded border border-[#252D3A] bg-[#11151D] px-3 py-1 font-mono text-xs">
              <span className="inline-flex items-center gap-1 text-[#7895FF]" title="Total QXP">
                <Zap className="h-3.5 w-3.5" />
                {user.totalXp} QXP
              </span>
              <span className="text-[#252D3A]">|</span>
              <span className="text-[#F1F3F8]" title="Current Level">
                LVL {user.level}
              </span>
              <span className="text-[#252D3A]">|</span>
              <span className="inline-flex items-center gap-1 text-amber-400" title="Daily Streak">
                <Flame className="h-3.5 w-3.5" />
                {user.currentStreak}d
              </span>
            </div>

            <Link
              href="/profile"
              className="hidden md:inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#11151D] px-2.5 py-1.5 text-xs text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors"
              title="Student Profile"
            >
              <User className="h-3.5 w-3.5 text-[#7895FF]" />
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </Link>

            <Link
              href="/settings"
              className="hidden md:inline-flex items-center justify-center rounded border border-[#252D3A] bg-[#11151D] p-1.5 text-[#929BAC] hover:text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors"
              title="Account Settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => handleLogout(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#11151D] px-2.5 py-1.5 text-xs font-medium text-[#929BAC] hover:text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors cursor-pointer"
              title="Clear session and switch student on shared computer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Switch Account</span>
            </button>

            <button
              type="button"
              onClick={() => handleLogout(false)}
              className="inline-flex items-center gap-1.5 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
              title="Log out immediately"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center rounded border border-[#252D3A] bg-[#11151D] p-1.5 text-[#929BAC]"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#252D3A] bg-[#11151D] px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded px-3 py-2 text-sm ${
                    isActive(item.href) ? 'bg-[#151B26] text-[#F1F3F8]' : 'text-[#929BAC]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-2 text-sm text-[#929BAC]"
            >
              <User className="h-4 w-4" />
              Profile
            </Link>
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-2 text-sm text-[#929BAC]"
            >
              <Settings className="h-4 w-4" />
              Account Settings
            </Link>
            {isTeacher && (
              <Link
                href="/teacher"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded px-3 py-2 text-sm text-[#9B83FF]"
              >
                <Shield className="h-4 w-4" />
                Teacher Console
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
