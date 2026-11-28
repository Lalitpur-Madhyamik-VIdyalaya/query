'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Database,
  Lock,
  ShieldCheck,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import { CHAPTERS } from '@query/story-content';
import { QueryLogo } from '../components/QueryLogo';
import { useAuth } from '../features/auth/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#090B10] text-[#F1F3F8]">
      {/* Header */}
      <header className="border-b border-[#252D3A] bg-[#090B10]/90 sticky top-0 z-30 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <QueryLogo size="md" />
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded border border-[#7895FF] bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] transition-colors"
              >
                Open Command Center
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded border border-[#252D3A] bg-[#11151D] px-4 py-2 text-xs font-medium text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] transition-colors"
                >
                  Join DATA BUREAU
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded border border-[#252D3A] bg-[#11151D] px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#7895FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7895FF]" />
              KINGDOM OF AETHELGARD // ORDER OF THE QUERY
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[#F1F3F8] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Every answer starts with a{' '}
              <span className="font-mono text-[#7895FF]">query</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#929BAC]">
              Last night at midnight, the <span className="text-[#F1F3F8] font-medium">Starlight Crown</span>{' '}
              and pages of the Grand Grimoire vanished from Aethelgard’s Royal Vault. As a new{' '}
              <span className="text-[#F1F3F8] font-medium">Apprentice Scribe</span>, learn SQL step by
              step—from your very first <code className="font-mono text-[#7895FF]">SELECT</code> to
              multi-table <code className="font-mono text-[#7895FF]">JOIN</code>s—to follow the clues
              and save the kingdom.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-3 text-sm font-semibold text-[#090B10] hover:bg-[#8DA5FF] transition-colors"
              >
                <Terminal className="h-4 w-4" />
                {user ? 'Continue Investigation' : 'Enter Forensic Terminal'}
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded border border-[#252D3A] bg-[#11151D] px-5 py-3 text-sm font-medium text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors"
              >
                Register with School Code
              </Link>
            </div>
          </div>

          {/* Terminal Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded border border-[#252D3A] bg-[#11151D] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#252D3A] bg-[#151B26] px-4 py-2.5">
                <span className="font-mono text-[11px] text-[#929BAC]">
                  neoterra_sector1_mirror.db
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                  SANDBOXED SQLITE
                </span>
              </div>
              <div className="p-4 font-mono text-xs leading-6 space-y-3">
                <pre className="text-[#F1F3F8] overflow-x-auto">
                  <code>
                    <span className="text-[#929BAC]">-- 02:43:11 AM Integrity Triage</span>
                    {'\n'}
                    <span className="text-[#7895FF]">SELECT</span> vault_code, sector, current_rows
                    {'\n'}
                    <span className="text-[#7895FF]">FROM</span> vault_partitions{'\n'}
                    <span className="text-[#7895FF]">WHERE</span> current_rows ={' '}
                    <span className="text-[#9B83FF]">0</span>
                    {'\n'}
                    <span className="text-[#7895FF]">  AND</span> status ={' '}
                    <span className="text-emerald-400">'ONLINE'</span>;
                  </code>
                </pre>
                <div className="border-t border-[#252D3A] pt-3">
                  <div className="text-[10px] uppercase tracking-wider text-[#929BAC] mb-2">
                    Result Set (1 row • 2 ms)
                  </div>
                  <div className="rounded border border-[#252D3A] bg-[#090B10] overflow-hidden text-[11px]">
                    <div className="grid grid-cols-3 border-b border-[#252D3A] bg-[#151B26] px-3 py-1.5 text-[#929BAC]">
                      <span>vault_code</span>
                      <span>sector</span>
                      <span>current_rows</span>
                    </div>
                    <div className="grid grid-cols-3 px-3 py-2 text-[#F1F3F8]">
                      <span className="text-[#7895FF]">VAULT-C04</span>
                      <span>Sector 4</span>
                      <span className="text-rose-400">0</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="border-t border-[#252D3A] bg-[#11151D]/50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Database,
                title: 'Real SQLite Engine',
                desc: 'Write and execute genuine SQL inside isolated in-browser SQLite databases powered by Monaco Editor and sql.js.',
              },
              {
                icon: Lock,
                title: 'Shared-PC Security',
                desc: 'Built for school computer labs. HttpOnly sessions, zero LocalStorage credentials, auto-expiry, and instant Account Switch.',
              },
              {
                icon: Trophy,
                title: 'QXP, Ranks & Badges',
                desc: 'Earn server-verified QXP from SQL Beginner to Database Legend, unlock 12 badges, and compete on class leaderboards.',
              },
              {
                icon: Users,
                title: 'Teacher Command',
                desc: 'Create classes, provision student accounts, reset passwords, assign missions, and inspect SQL submissions.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#252D3A] bg-[#11151D] text-[#7895FF]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#F1F3F8]">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-[#929BAC]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8-Chapter Curriculum Preview */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
              THE LOST DATABASE // 8 CHAPTERS
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#F1F3F8]">
              Investigation Curriculum
            </h2>
          </div>
          <p className="text-xs text-[#929BAC]">
            24 progressive missions from SELECT fundamentals to multi-table forensic indictments.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((ch) => (
            <div
              key={ch.id}
              className="rounded border border-[#252D3A] bg-[#151B26] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-[#929BAC]">
                  <span>CHAPTER 0{ch.number}</span>
                  <span className="text-[#7895FF]">+{ch.completionBonusXp} QXP</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[#F1F3F8]">{ch.title}</h3>
                <p className="mt-1 text-xs text-[#929BAC] line-clamp-2">{ch.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#252D3A]">
                {ch.sqlConcepts.slice(0, 3).map((c) => (
                  <span
                    key={c}
                    className="rounded bg-[#11151D] px-1.5 py-0.5 font-mono text-[10px] text-[#929BAC]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#252D3A] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <QueryLogo size="sm" />
            <span className="text-xs text-[#929BAC]">Every answer starts with a query.</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#929BAC]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7895FF]" />
            Isolated SQLite Sandbox • DATA BUREAU 2042
          </div>
        </div>
      </footer>
    </div>
  );
}
