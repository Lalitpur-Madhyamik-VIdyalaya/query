'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, UserPlus } from 'lucide-react';
import type { TeacherClassSummary, TeacherStudentSummary } from '@query/shared-types';
import { apiRequest } from '../../lib/api';
import { ErrorBanner, LoadingState } from '../../components/UiPrimitives';
import { TeacherNav } from './TeacherNav';

export function StudentManagementPage() {
  const [students, setStudents] = useState<TeacherStudentSummary[]>([]);
  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create student form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [classId, setClassId] = useState('');
  const [credentialNotice, setCredentialNotice] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [sRes, cRes] = await Promise.all([
        apiRequest<{ students: TeacherStudentSummary[] }>('/api/teacher/students'),
        apiRequest<{ classes: TeacherClassSummary[] }>('/api/teacher/classes'),
      ]);
      setStudents(sRes.students);
      setClasses(cRes.classes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCredentialNotice(null);
    try {
      const res = await apiRequest<{
        student: { username: string };
        temporaryPassword: string;
      }>('/api/teacher/students', {
        method: 'POST',
        body: { username, displayName, classId: classId || null },
      });
      setCredentialNotice(
        `Account created for "${res.student.username}". Temporary password: ${res.temporaryPassword}`
      );
      setUsername('');
      setDisplayName('');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create student.');
    }
  };

  const handleResetPassword = async (student: TeacherStudentSummary) => {
    setError(null);
    setCredentialNotice(null);
    try {
      const res = await apiRequest<{ temporaryPassword: string }>(
        `/api/teacher/students/${student.id}/reset-password`,
        { method: 'POST', body: {} }
      );
      setCredentialNotice(
        `Password reset for "${student.username}" (active sessions revoked). New temporary password: ${res.temporaryPassword}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  const handleAssignClass = async (studentId: string, newClassId: string) => {
    if (!newClassId) return;
    await apiRequest(`/api/teacher/classes/${newClassId}/members`, {
      method: 'POST',
      body: { studentId },
    });
    await loadAll();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
          TEACHER CONSOLE // ACCOUNTS
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Student Management</h1>
      </div>

      <TeacherNav />

      {error && <ErrorBanner message={error} />}

      {credentialNotice && (
        <div className="rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-300">
          {credentialNotice}
        </div>
      )}

      {/* Provision Student Account */}
      <form
        onSubmit={handleCreateStudent}
        className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F8]">
          <UserPlus className="h-4 w-4 text-[#7895FF]" />
          Create Student Account (Auto-Generates Temporary Password)
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Username (e.g. sam.lee)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Display Name (e.g. Agent Sam)"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8] focus:border-[#7895FF] focus:outline-none"
          />
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8]"
          >
            <option value="">Assign Class (Optional)</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
          >
            Provision Account
          </button>
        </div>
      </form>

      {/* Roster Table */}
      {loading ? (
        <LoadingState />
      ) : (
        <div className="rounded border border-[#252D3A] bg-[#151B26] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#252D3A] bg-[#11151D] font-mono text-[11px] uppercase text-[#929BAC]">
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3 text-right">QXP / Level</th>
                <th className="px-4 py-3 text-right">Missions</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252D3A]">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-[#11151D]/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#F1F3F8]">{st.displayName}</div>
                    <div className="font-mono text-[11px] text-[#929BAC]">@{st.username}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={st.classId ?? ''}
                      onChange={(e) => handleAssignClass(st.id, e.target.value)}
                      className="rounded border border-[#252D3A] bg-[#11151D] px-2 py-1 text-xs text-[#F1F3F8]"
                    >
                      <option value="">Unassigned</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    <span className="text-[#7895FF] font-semibold">{st.totalXp} QXP</span>
                    <span className="text-[#929BAC] ml-2">LVL {st.level}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#F1F3F8]">
                    {st.missionsCompleted}/24
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleResetPassword(st)}
                      className="inline-flex items-center gap-1 rounded border border-[#252D3A] bg-[#11151D] px-2.5 py-1 font-mono text-[11px] text-[#929BAC] hover:text-[#F1F3F8] hover:border-[#7895FF]/50 cursor-pointer"
                    >
                      <KeyRound className="h-3 w-3" />
                      Reset Password
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
