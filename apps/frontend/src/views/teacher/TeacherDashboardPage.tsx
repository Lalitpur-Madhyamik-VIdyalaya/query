'use client';

import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, FolderKanban, Users, Zap } from 'lucide-react';
import type { TeacherAnalyticsResponse } from '@query/shared-types';
import { apiRequest } from '../../lib/api';
import { ErrorBanner, LoadingState } from '../../components/UiPrimitives';
import { TeacherNav } from './TeacherNav';

export function TeacherDashboardPage() {
  const [data, setData] = useState<TeacherAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<TeacherAnalyticsResponse>('/api/teacher/analytics')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
          TEACHER CONSOLE // ADMINISTRATION
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Cohort Analytics</h1>
      </div>

      <TeacherNav />

      {loading ? (
        <LoadingState label="Aggregating class-wide telemetry..." />
      ) : error || !data ? (
        <ErrorBanner message={error ?? 'Unable to load analytics.'} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Students', value: data.totalStudents, icon: Users },
              { label: 'Classes', value: data.totalClasses, icon: FolderKanban },
              { label: 'Active Today', value: data.activeToday, icon: Activity },
              { label: 'Pass Rate', value: `${data.passRatePercent}%`, icon: CheckCircle2 },
              { label: 'Avg QXP', value: data.avgXp, icon: Zap },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="rounded border border-[#252D3A] bg-[#151B26] p-4">
                  <div className="flex items-center justify-between text-xs text-[#929BAC]">
                    <span>{m.label}</span>
                    <Icon className="h-4 w-4 text-[#9B83FF]" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-[#F1F3F8]">{m.value}</div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Chapter Completion Breakdown */}
            <div className="lg:col-span-5 rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
              <h2 className="text-sm font-semibold text-[#F1F3F8]">Chapter Clearance Count</h2>
              <div className="space-y-3">
                {data.chapterCompletionRates.map((ch) => {
                  const pct =
                    data.totalStudents > 0
                      ? Math.round((ch.completedByCount / data.totalStudents) * 100)
                      : 0;
                  return (
                    <div key={ch.chapterId} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#F1F3F8]">
                          <span className="font-mono text-[#7895FF] mr-1.5">
                            0{ch.chapterNumber}
                          </span>
                          {ch.title}
                        </span>
                        <span className="font-mono text-[#929BAC]">
                          {ch.completedByCount} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-[#11151D] overflow-hidden">
                        <div
                          className="h-full bg-[#9B83FF]"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Student SQL Submissions */}
            <div className="lg:col-span-7 rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F1F3F8]">Recent SQL Submissions</h2>
                <span className="font-mono text-xs text-[#929BAC]">
                  {data.totalSubmissions} total runs
                </span>
              </div>

              {data.recentActivity.length === 0 ? (
                <p className="text-xs text-[#929BAC]">No student submissions recorded yet.</p>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {data.recentActivity.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded border border-[#252D3A] bg-[#11151D] p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-semibold text-[#F1F3F8]">
                            {sub.studentDisplayName}
                          </span>
                          <span className="mx-2 text-[#252D3A]">•</span>
                          <span className="font-mono text-[#7895FF]">{sub.missionTitle}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-[#929BAC]">{sub.executionMs}ms</span>
                          <span className={sub.passed ? 'text-emerald-400' : 'text-amber-400'}>
                            {sub.passed ? 'VERIFIED' : 'ATTEMPT'}
                          </span>
                        </div>
                      </div>
                      <pre className="rounded bg-[#090B10] p-2 font-mono text-[11px] text-[#929BAC] overflow-x-auto">
                        {sub.sqlQuery}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
