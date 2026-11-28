'use client';

import React, { useEffect, useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import type { TeacherAssignmentSummary, TeacherClassSummary } from '@query/shared-types';
import { MISSIONS } from '@query/story-content';
import { apiRequest } from '../../lib/api';
import { ErrorBanner, LoadingState } from '../../components/UiPrimitives';
import { TeacherNav } from './TeacherNav';

export function MissionAssignmentPage() {
  const [assignments, setAssignments] = useState<TeacherAssignmentSummary[]>([]);
  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [classId, setClassId] = useState('');
  const [missionId, setMissionId] = useState(MISSIONS[0].id);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const loadAll = async () => {
    try {
      const [aRes, cRes] = await Promise.all([
        apiRequest<{ assignments: TeacherAssignmentSummary[] }>('/api/teacher/assignments'),
        apiRequest<{ classes: TeacherClassSummary[] }>('/api/teacher/classes'),
      ]);
      setAssignments(aRes.assignments);
      setClasses(cRes.classes);
      if (!classId && cRes.classes.length > 0) {
        setClassId(cRes.classes[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/teacher/assignments', {
        method: 'POST',
        body: { classId, missionId, dueDate: dueDate || null, notes },
      });
      setNotes('');
      setDueDate('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to assign mission.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
          TEACHER CONSOLE // CURRICULUM
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Mission Assignments</h1>
      </div>

      <TeacherNav />

      {error && <ErrorBanner message={error} />}

      <form
        onSubmit={handleAssign}
        className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
          <ClipboardList className="h-4 w-4 text-[#7895FF]" />
          Assign Mission to Class
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            required
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8]"
          >
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            required
            value={missionId}
            onChange={(e) => setMissionId(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8]"
          >
            {MISSIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.title} ({m.difficulty})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 font-mono text-xs text-[#F1F3F8]"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Optional instructions for students..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="flex-1 rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Assign Mission
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState />
      ) : assignments.length === 0 ? (
        <div className="rounded border border-[#252D3A] bg-[#151B26] p-8 text-center text-xs text-[#929BAC]">
          No missions have been formally assigned yet. Use the form above to assign an operation to
          a class.
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((asg) => {
            const pct =
              asg.totalStudents > 0
                ? Math.round((asg.completedCount / asg.totalStudents) * 100)
                : 0;
            return (
              <div
                key={asg.id}
                className="rounded border border-[#252D3A] bg-[#151B26] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#9B83FF]">{asg.className}</span>
                    <span className="text-[#252D3A]">•</span>
                    <span className="text-sm font-semibold text-[#F1F3F8]">{asg.missionTitle}</span>
                  </div>
                  {asg.notes && <p className="mt-1 text-xs text-[#929BAC]">{asg.notes}</p>}
                  {asg.dueDate && (
                    <div className="mt-1 font-mono text-[11px] text-amber-400">
                      Due: {asg.dueDate}
                    </div>
                  )}
                </div>
                <div className="text-right font-mono text-xs shrink-0">
                  <div className="text-[#F1F3F8]">
                    {asg.completedCount}/{asg.totalStudents} completed ({pct}%)
                  </div>
                  <div className="mt-1.5 h-1.5 w-36 rounded bg-[#11151D] overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
