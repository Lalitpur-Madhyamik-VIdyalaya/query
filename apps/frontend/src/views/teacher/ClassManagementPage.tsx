'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, Trash2 } from 'lucide-react';
import type { AccessCodeSummary, TeacherClassSummary } from '@query/shared-types';
import { apiRequest } from '../../lib/api';
import { ErrorBanner, LoadingState } from '../../components/UiPrimitives';
import { TeacherNav } from './TeacherNav';

export function ClassManagementPage() {
  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [accessCodes, setAccessCodes] = useState<AccessCodeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create class form
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  // Create access code form
  const [newAccessCode, setNewAccessCode] = useState('');
  const [accessClassId, setAccessClassId] = useState('');
  const [maxUses, setMaxUses] = useState(40);

  const loadAll = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        apiRequest<{ classes: TeacherClassSummary[] }>('/api/teacher/classes'),
        apiRequest<{ accessCodes: AccessCodeSummary[] }>('/api/teacher/access-codes'),
      ]);
      setClasses(cRes.classes);
      setAccessCodes(aRes.accessCodes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load classes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/teacher/classes', {
        method: 'POST',
        body: { name, code, description },
      });
      setName('');
      setCode('');
      setDescription('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create class.');
    }
  };

  const handleCreateAccessCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/teacher/access-codes', {
        method: 'POST',
        body: { code: newAccessCode, classId: accessClassId || null, maxUses },
      });
      setNewAccessCode('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create access code.');
    }
  };

  const handleRevokeCode = async (id: string) => {
    await apiRequest(`/api/teacher/access-codes/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
          TEACHER CONSOLE // COHORTS
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Classes &amp; Access Codes</h1>
      </div>

      <TeacherNav />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Classes Column */}
          <div className="lg:col-span-7 space-y-5">
            <form
              onSubmit={handleCreateClass}
              className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3"
            >
              <h2 className="text-sm font-semibold text-[#F1F3F8]">Create New Class</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Class Name (e.g. Period 3 SQL)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Class Code (e.g. SQL-P3)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 font-mono text-xs uppercase text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Optional description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Class
              </button>
            </form>

            <div className="space-y-3">
              {classes.map((cl) => (
                <div
                  key={cl.id}
                  className="rounded border border-[#252D3A] bg-[#151B26] p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#7895FF]">{cl.code}</span>
                      <span className="text-sm font-semibold text-[#F1F3F8]">{cl.name}</span>
                    </div>
                    {cl.description && (
                      <p className="mt-1 text-xs text-[#929BAC]">{cl.description}</p>
                    )}
                  </div>
                  <div className="text-right font-mono text-xs shrink-0">
                    <div className="text-[#F1F3F8]">{cl.studentCount} students</div>
                    <div className="text-[#929BAC]">Avg {cl.avgXp} QXP</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Access Codes Column */}
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleCreateAccessCode}
              className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
                <KeyRound className="h-4 w-4 text-[#9B83FF]" />
                Generate School Access Code
              </div>
              <input
                type="text"
                required
                placeholder="Code (e.g. LAB-2042)"
                value={newAccessCode}
                onChange={(e) => setNewAccessCode(e.target.value.toUpperCase())}
                className="w-full rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 font-mono text-xs uppercase text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={accessClassId}
                  onChange={(e) => setAccessClassId(e.target.value)}
                  className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8]"
                >
                  <option value="">No specific class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={maxUses}
                  onChange={(e) => setMaxUses(Number(e.target.value))}
                  className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 font-mono text-xs text-[#F1F3F8]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded bg-[#9B83FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#AC96FF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Access Code
              </button>
            </form>

            <div className="space-y-2.5">
              {accessCodes.map((ac) => (
                <div
                  key={ac.id}
                  className="rounded border border-[#252D3A] bg-[#151B26] p-3.5 flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-[#F1F3F8]">{ac.code}</div>
                    <div className="font-mono text-[11px] text-[#929BAC]">
                      {ac.className ?? 'Unassigned'} • {ac.usesCount}/{ac.maxUses} used
                    </div>
                  </div>
                  {ac.active ? (
                    <button
                      type="button"
                      onClick={() => handleRevokeCode(ac.id)}
                      className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Revoke
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-[#929BAC]">REVOKED</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
