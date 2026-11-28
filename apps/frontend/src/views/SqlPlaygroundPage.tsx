'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Key,
  Lightbulb,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Swords,
  Table as TableIcon,
  Trash2,
  Wand2,
  Zap,
} from 'lucide-react';
import type {
  ChapterDefinition,
  DailyChallengeSummary,
  MissionCompleteResponse,
  MissionDataset,
  MissionDefinition,
  QueryResultSet,
  SqlExecutionResponse,
  ValidationFeedback,
} from '@query/shared-types';
import { getCharacter } from '@query/story-content';
import { apiRequest } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import {
  executeStudentSql,
  getOrInitMissionDb,
  getSampleRows,
  resetMissionDb,
  validateStudentQuery,
} from '../features/sql-playground/sqlEngine';
import { DifficultyBadge, ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface MissionPayload {
  mission: MissionDefinition;
  chapter: ChapterDefinition | null;
  dataset: MissionDataset;
  completed: boolean;
  isDaily?: boolean;
}

export function SqlPlaygroundPage({ isDailyMode = false }: { isDailyMode?: boolean }) {
  const params = useParams<{ missionId: string }>();
  const missionId = params?.missionId;
  const router = useRouter();
  const { refreshUser, setLastMissionResult } = useAuth();

  const [payload, setPayload] = useState<MissionPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [sql, setSql] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execResult, setExecResult] = useState<SqlExecutionResponse | null>(null);
  const [validation, setValidation] = useState<ValidationFeedback | null>(null);

  const [samplePreview, setSamplePreview] = useState<{
    tableName: string;
    data: QueryResultSet;
  } | null>(null);

  const [revealedHints, setRevealedHints] = useState(0);
  const completionProviderRef = useRef<{ dispose: () => void } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    setExecResult(null);
    setValidation(null);
    setSamplePreview(null);
    setRevealedHints(0);

    async function load() {
      try {
        let loaded: MissionPayload;
        if (isDailyMode) {
          const daily = await apiRequest<DailyChallengeSummary>('/api/student/daily');
          loaded = {
            mission: daily.mission,
            chapter: null,
            dataset: daily.dataset,
            completed: daily.completedToday,
            isDaily: true,
          };
        } else {
          const res = await apiRequest<MissionPayload>(`/api/missions/${missionId}`);
          loaded = { ...res, isDaily: false };
        }
        if (!active) return;

        await getOrInitMissionDb(loaded.dataset);
        if (!active) return;

        setPayload(loaded);
        setSql('SELECT ');

        if (loaded.dataset.tables.length > 0) {
          const firstTable = loaded.dataset.tables[0].name;
          const preview = await getSampleRows(loaded.dataset, firstTable, 6);
          if (active && preview) {
            setSamplePreview({ tableName: firstTable, data: preview });
          }
        }
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load quest.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      if (completionProviderRef.current) {
        completionProviderRef.current.dispose();
        completionProviderRef.current = null;
      }
    };
  }, [missionId, isDailyMode]);

  const insertToken = (token: string) => {
    setSql((prev) => {
      if (!prev.trim()) return token;
      if (prev.endsWith(' ') || prev.endsWith('\n') || token === ';' || token === ',') {
        return `${prev}${token}`;
      }
      return `${prev} ${token}`;
    });
  };

  const handleRunQuery = useCallback(async () => {
    if (!payload) return;
    setRunning(true);
    setValidation(null);
    setSamplePreview(null);

    try {
      const res = await executeStudentSql(payload.dataset, sql);
      setExecResult(res);

      if (res.ok) {
        apiRequest(`/api/missions/${payload.mission.id}/submit`, {
          method: 'POST',
          body: {
            sqlQuery: sql,
            passed: false,
            hintsUsed: revealedHints,
            executionMs: res.durationMs,
          },
        }).catch(() => {});
      }
    } finally {
      setRunning(false);
    }
  }, [payload, sql, revealedHints]);

  const handleValidateAndSubmit = useCallback(async () => {
    if (!payload) return;
    setSubmitting(true);
    setSamplePreview(null);

    try {
      const { execution, validation: fb } = await validateStudentQuery(payload.dataset, sql);
      setExecResult(execution);
      setValidation(fb);

      if (fb.passed) {
        const completion = await apiRequest<MissionCompleteResponse>(
          `/api/missions/${payload.mission.id}/complete`,
          {
            method: 'POST',
            body: {
              sqlQuery: sql,
              hintsUsed: revealedHints,
              executionMs: execution.durationMs,
              isDaily: payload.isDaily === true,
            },
          }
        );
        await refreshUser();
        setLastMissionResult({
          completion,
          mission: payload.mission,
          chapter: payload.chapter,
          isDaily: payload.isDaily,
        });
        router.push(`/missions/${payload.mission.id}/results`);
      } else {
        apiRequest(`/api/missions/${payload.mission.id}/submit`, {
          method: 'POST',
          body: {
            sqlQuery: sql,
            passed: false,
            hintsUsed: revealedHints,
            executionMs: execution.durationMs,
          },
        }).catch(() => {});
      }
    } catch (err) {
      setValidation({
        passed: false,
        message: err instanceof Error ? err.message : 'Failed to check answer.',
      });
    } finally {
      setSubmitting(false);
    }
  }, [payload, sql, revealedHints, refreshUser, setLastMissionResult, router]);

  const handleResetDb = async () => {
    if (!payload) return;
    await resetMissionDb(payload.dataset);
    setExecResult(null);
    setSql('SELECT ');
    setValidation({
      passed: false,
      message: 'Quest tables reset to their starting state!',
    });
  };

  const handlePreviewTable = async (tableName: string) => {
    if (!payload) return;
    const sample = await getSampleRows(payload.dataset, tableName, 8);
    if (sample) {
      setSamplePreview({ tableName, data: sample });
    }
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme('query-quest', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '7895FF', fontStyle: 'bold' },
        { token: 'string', foreground: '56C2A5' },
        { token: 'number', foreground: 'C084FC' },
        { token: 'comment', foreground: '64748B', fontStyle: 'italic' },
      ],
      colors: {
        'editor.background': '#0E1320',
        'editor.foreground': '#F1F3F8',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#7895FF',
        'editor.lineHighlightBackground': '#161E31',
        'editor.selectionBackground': '#7895FF33',
        'editorCursor.foreground': '#7895FF',
      },
    });
    monaco.editor.setTheme('query-quest');

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleRunQuery();
    });

    if (completionProviderRef.current) {
      completionProviderRef.current.dispose();
    }
    if (payload) {
      completionProviderRef.current = monaco.languages.registerCompletionItemProvider('sql', {
        provideCompletionItems: (
          model: {
            getWordUntilPosition: (pos: { lineNumber: number; column: number }) => {
              startColumn: number;
              endColumn: number;
            };
          },
          position: { lineNumber: number; column: number }
        ) => {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          };

          const keywords = [
            'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'HAVING',
            'LIMIT', 'DISTINCT', 'INNER JOIN', 'LEFT JOIN', 'ON', 'AS', 'COUNT',
            'SUM', 'AVG', 'MIN', 'MAX', 'IS NULL', 'IS NOT NULL', 'LIKE', 'IN',
            'EXISTS', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
          ];

          return {
            suggestions: [
              ...keywords.map((kw) => ({
                label: kw,
                kind: monaco.languages.CompletionItemKind.Keyword,
                insertText: kw,
                range,
              })),
              ...payload.dataset.tables.map((t) => ({
                label: t.name,
                kind: monaco.languages.CompletionItemKind.Struct,
                detail: 'Table Scroll',
                insertText: t.name,
                range,
              })),
              ...payload.dataset.tables.flatMap((t) =>
                t.columns.map((c) => ({
                  label: c.name,
                  kind: monaco.languages.CompletionItemKind.Field,
                  detail: `${t.name}.${c.name}`,
                  insertText: c.name,
                  range,
                }))
              ),
            ],
          };
        },
      });
    }
  };

  if (loading) return <LoadingState label="Opening your Quest Spellbook..." />;
  if (loadError || !payload) {
    return (
      <div className="mx-auto max-w-4xl p-6 space-y-4">
        <ErrorBanner message={loadError ?? 'Unable to load quest.'} />
        <Link href="/story" className="inline-block font-mono text-xs text-[#7895FF] hover:underline">
          ← Return to Story Map
        </Link>
      </div>
    );
  }

  const { mission, chapter, dataset } = payload;
  const guideChar = getCharacter(mission.debriefSpeakerId);
  const activeResultSet = samplePreview
    ? samplePreview.data
    : execResult?.results[execResult.results.length - 1] ?? null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 space-y-5 animate-fade-in">
      {/* Top Quest HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#252D3A] bg-[#151B26] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={chapter ? `/chapters/${chapter.id}` : '/dashboard'}
            className="inline-flex items-center gap-1 rounded-md border border-[#252D3A] bg-[#11151D] px-2.5 py-1.5 text-xs text-[#929BAC] hover:text-[#F1F3F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Map
          </Link>
          <div className="flex items-center gap-2">
            {mission.isBoss ? (
              <Swords className="h-4 w-4 text-[#9B83FF]" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#7895FF]" />
            )}
            <span className="font-mono text-xs font-bold text-[#7895FF]">{mission.code}</span>
            <h1 className="text-sm sm:text-base font-bold text-[#F1F3F8]">{mission.title}</h1>
          </div>
          <DifficultyBadge difficulty={mission.difficulty} />
        </div>

        <div className="flex items-center gap-3">
          {chapter && (
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs text-[#929BAC]">
              <span>Quest {mission.orderInChapter} of {chapter.missionIds.length}</span>
              <div className="flex gap-1 ml-1">
                {chapter.missionIds.map((id, idx) => (
                  <span
                    key={id}
                    className={`h-2 w-5 rounded-full ${
                      idx + 1 <= mission.orderInChapter ? 'bg-[#7895FF]' : 'bg-[#252D3A]'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          <div className="inline-flex items-center gap-1 rounded-full border border-[#7895FF]/40 bg-[#7895FF]/15 px-3 py-1 font-mono text-xs font-bold text-[#7895FF]">
            <Zap className="h-3.5 w-3.5" />
            +{mission.xpReward} QXP
          </div>
        </div>
      </div>

      {/* Main 2-Column Game Arena */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* LEFT/MAIN ARENA (8 cols): Character Bubble + Spellbook + Result Scroll */}
        <div className="lg:col-span-8 space-y-4">
          {/* Character Quest Dialogue Bubble */}
          <div className="rounded-lg border border-[#7895FF]/35 bg-[#151B26] p-4 flex items-start gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold"
              style={{
                borderColor: guideChar.accentColor,
                backgroundColor: `${guideChar.accentColor}20`,
                color: guideChar.accentColor,
              }}
            >
              {guideChar.initials}
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#F1F3F8]">{guideChar.name}</span>
                <span className="rounded bg-[#11151D] px-2 py-0.5 font-mono text-[10px] text-[#929BAC]">
                  {guideChar.role}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#F1F3F8]">“{mission.storyContext}”</p>
              <div className="pt-1 text-xs font-medium text-[#7895FF]">
                Quest Goal: <span className="text-[#F1F3F8] font-normal">{mission.objective}</span>
              </div>
            </div>
          </div>

          {/* Spellbook Card (Clickable Rune Blocks + Editor + Cast Buttons) */}
          <div className="rounded-lg border border-[#252D3A] bg-[#11151D] overflow-hidden">
            {/* Clickable SQL Rune Blocks */}
            <div className="border-b border-[#252D3A] bg-[#151B26] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9B83FF] mr-1">
                  <Wand2 className="h-3.5 w-3.5" />
                  Spell Blocks:
                </span>
                {['SELECT', '*', 'FROM', ...dataset.tables.map((t) => t.name), 'WHERE', 'ORDER BY', 'LIMIT', ';'].map(
                  (block) => (
                    <button
                      key={block}
                      type="button"
                      onClick={() => insertToken(block)}
                      className="rounded-md border border-[#7895FF]/35 bg-[#11151D] px-2.5 py-1 font-mono text-xs font-medium text-[#7895FF] hover:bg-[#7895FF]/20 hover:border-[#7895FF] active:scale-95 transition-all cursor-pointer"
                    >
                      {block}
                    </button>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={() => setSql('')}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[#929BAC] hover:text-[#F1F3F8] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            {/* Editor */}
            <div className="h-[190px] bg-[#0E1320]">
              <Editor
                height="100%"
                defaultLanguage="sql"
                value={sql}
                onChange={(val) => setSql(val ?? '')}
                onMount={handleEditorMount}
                options={{
                  minimap: { enabled: false },
                  fontSize: 16,
                  lineHeight: 26,
                  fontFamily: '"JetBrains Mono", monospace',
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 14, bottom: 14 },
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252D3A] bg-[#151B26] px-4 py-3">
              <button
                type="button"
                onClick={handleResetDb}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#929BAC] hover:text-[#F1F3F8] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Quest
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRunQuery}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#7895FF]/50 bg-[#7895FF]/15 px-4 py-2 text-xs font-semibold text-[#7895FF] hover:bg-[#7895FF]/25 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  {running ? 'Casting...' : 'Test Spell'}
                </button>
                <button
                  type="button"
                  onClick={handleValidateAndSubmit}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-5 py-2 text-xs font-bold text-[#090B10] hover:bg-emerald-400 disabled:opacity-50 shadow-sm cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {submitting ? 'Checking...' : 'Complete Quest'}
                </button>
              </div>
            </div>
          </div>

          {/* Feedback & Result Scroll */}
          <div className="rounded-lg border border-[#252D3A] bg-[#151B26] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#252D3A] bg-[#11151D] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F3F8]">
                <ScrollText className="h-4 w-4 text-[#7895FF]" />
                <span>
                  {samplePreview
                    ? `Peeking at Scroll: ${samplePreview.tableName}`
                    : 'Your Spell Result'}
                </span>
              </div>
              {activeResultSet && (
                <span className="font-mono text-xs text-[#7895FF]">
                  {activeResultSet.rowCount} {activeResultSet.rowCount === 1 ? 'row' : 'rows'}
                </span>
              )}
            </div>

            <div className="p-4 space-y-3">
              {validation && (
                <div
                  className={`flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-xs ${
                    validation.passed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  {validation.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <div className="space-y-1">
                    <div className="font-semibold">{validation.message}</div>
                    {validation.details?.map((d, i) => (
                      <div key={i} className="font-mono text-[11px] opacity-90">
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {execResult && !execResult.ok && execResult.error && (
                <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">
                  Spell Fizzled: {execResult.error}
                </div>
              )}

              {activeResultSet && activeResultSet.columns.length > 0 ? (
                <div className="overflow-x-auto rounded-md border border-[#252D3A] bg-[#090B10]">
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-[#252D3A] bg-[#11151D] text-[#7895FF]">
                        {activeResultSet.columns.map((col) => (
                          <th key={col} className="px-3 py-2 font-semibold whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#252D3A]/60">
                      {activeResultSet.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={activeResultSet.columns.length}
                            className="px-3 py-4 text-center text-[#929BAC]"
                          >
                            Your spell returned 0 rows.
                          </td>
                        </tr>
                      ) : (
                        activeResultSet.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#151B26]/60">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-3 py-2 whitespace-nowrap text-[#F1F3F8]"
                              >
                                {cell === null ? (
                                  <span className="italic text-[#929BAC]">NULL</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                !execResult?.error && (
                  <p className="text-center text-xs text-[#929BAC] py-4">
                    Click <strong>Test Spell</strong> to see your results!
                  </p>
                )
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR (4 cols): Table Scrolls (Click columns to insert!) + Hints */}
        <div className="lg:col-span-4 space-y-4">
          {/* Table Scrolls */}
          <div className="rounded-lg border border-[#252D3A] bg-[#151B26] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F1F3F8]">
                <TableIcon className="h-4 w-4 text-[#7895FF]" />
                Kingdom Tables
              </div>
              <span className="text-[11px] text-[#929BAC]">Click any column to insert</span>
            </div>

            <div className="space-y-3">
              {dataset.tables.map((table) => (
                <div
                  key={table.name}
                  className="rounded-md border border-[#252D3A] bg-[#11151D] p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => insertToken(table.name)}
                      className="font-mono text-xs font-bold text-[#7895FF] hover:underline cursor-pointer"
                    >
                      {table.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreviewTable(table.name)}
                      className="inline-flex items-center gap-1 rounded border border-[#252D3A] bg-[#151B26] px-2 py-0.5 font-mono text-[10px] text-[#F1F3F8] hover:border-[#7895FF]/60 cursor-pointer"
                    >
                      <Eye className="h-3 w-3 text-[#7895FF]" />
                      Peek Rows
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {table.columns.map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => insertToken(col.name)}
                        className="inline-flex items-center gap-1 rounded border border-[#252D3A] bg-[#090B10] px-2 py-1 font-mono text-[11px] text-[#F1F3F8] hover:border-[#7895FF] hover:text-[#7895FF] transition-colors cursor-pointer"
                        title={`Insert column ${col.name} (${col.type})`}
                      >
                        {col.isPrimaryKey && <Key className="h-2.5 w-2.5 text-amber-400" />}
                        {col.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ask Pip for a Hint */}
          <div className="rounded-lg border border-amber-500/30 bg-[#151B26] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                Pip’s Spell Hints ({revealedHints}/{mission.hints.length})
              </div>
            </div>

            {revealedHints === 0 ? (
              <p className="text-xs text-[#929BAC]">
                Need help? Ask Pip for a step-by-step clue—or solve it solo to earn the{' '}
                <span className="font-mono text-[#F1F3F8]">PERFECTIONIST</span> badge!
              </p>
            ) : (
              <div className="space-y-2">
                {mission.hints.slice(0, revealedHints).map((hint, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-100 leading-relaxed"
                  >
                    <span className="font-mono font-bold text-amber-400 mr-1.5">#{idx + 1}</span>
                    {hint}
                  </div>
                ))}
              </div>
            )}

            {revealedHints < mission.hints.length && (
              <button
                type="button"
                onClick={() => setRevealedHints((h) => h + 1)}
                className="w-full rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
              >
                {revealedHints === 0 ? 'Ask Pip for a Hint' : 'Show Next Hint'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
