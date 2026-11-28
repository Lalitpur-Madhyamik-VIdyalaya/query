import { Hono } from 'hono';
import { calculateLevelInfo } from '@query/shared-types';
import { CHAPTERS, MISSIONS, getMissionById } from '@query/story-content';
import type { Env, AppVariables } from '../types';
import { requireAuth, requireTeacher } from '../middleware/auth';
import { generateId, generateTemporaryPassword, hashPassword } from '../auth/crypto';
import { logAudit } from '../services/audit';

export const teacherRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

// Strict server-side role verification for all teacher routes
teacherRoutes.use('*', requireAuth, requireTeacher);

// GET /api/teacher/students
teacherRoutes.get('/students', async (c) => {
  const classIdFilter = c.req.query('classId');
  const query = classIdFilter
    ? c.env.DB.prepare(
        `SELECT
           u.id, u.username, u.created_at,
           p.display_name, p.total_xp,
           ds.current_streak,
           cm.class_id, cl.name AS class_name,
           (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.status = 'completed' AND up.chapter_id != 'daily') AS missions_completed,
           (SELECT MAX(s.last_active_at) FROM sessions s WHERE s.user_id = u.id) AS last_active_at
         FROM users u
         JOIN profiles p ON p.user_id = u.id
         LEFT JOIN daily_streaks ds ON ds.user_id = u.id
         JOIN class_members cm ON cm.user_id = u.id AND cm.class_id = ?
         LEFT JOIN classes cl ON cl.id = cm.class_id
         WHERE u.role = 'student'
         ORDER BY p.total_xp DESC, u.username ASC`
      ).bind(classIdFilter)
    : c.env.DB.prepare(
        `SELECT
           u.id, u.username, u.created_at,
           p.display_name, p.total_xp,
           ds.current_streak,
           cm.class_id, cl.name AS class_name,
           (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.status = 'completed' AND up.chapter_id != 'daily') AS missions_completed,
           (SELECT MAX(s.last_active_at) FROM sessions s WHERE s.user_id = u.id) AS last_active_at
         FROM users u
         JOIN profiles p ON p.user_id = u.id
         LEFT JOIN daily_streaks ds ON ds.user_id = u.id
         LEFT JOIN class_members cm ON cm.user_id = u.id
         LEFT JOIN classes cl ON cl.id = cm.class_id
         WHERE u.role = 'student'
         ORDER BY p.total_xp DESC, u.username ASC`
      );

  const res = await query.all<{
    id: string;
    username: string;
    created_at: string;
    display_name: string;
    total_xp: number;
    current_streak: number | null;
    class_id: string | null;
    class_name: string | null;
    missions_completed: number;
    last_active_at: string | null;
  }>();

  const students = (res.results ?? []).map((r) => {
    const info = calculateLevelInfo(r.total_xp);
    return {
      id: r.id,
      username: r.username,
      displayName: r.display_name,
      classId: r.class_id ?? null,
      className: r.class_name ?? null,
      totalXp: r.total_xp,
      level: info.level,
      rankTitle: info.rank.title,
      missionsCompleted: r.missions_completed,
      currentStreak: r.current_streak ?? 0,
      lastActiveAt: r.last_active_at ?? null,
      createdAt: r.created_at,
    };
  });

  return c.json({ students });
});

// POST /api/teacher/students (Create student account with generated or custom temporary password)
teacherRoutes.post('/students', async (c) => {
  const teacher = c.get('user');
  const body = await c.req
    .json<{
      username?: string;
      displayName?: string;
      password?: string;
      classId?: string | null;
    }>()
    .catch(
      () =>
        ({}) as {
          username?: string;
          displayName?: string;
          password?: string;
          classId?: string | null;
        }
    );

  const username = (body.username ?? '').trim().toLowerCase();
  const displayName = (body.displayName ?? '').trim();
  const temporaryPassword = (body.password ?? '').trim() || generateTemporaryPassword();
  const classId = body.classId || null;

  if (!/^[a-z0-9._-]{3,28}$/.test(username)) {
    return c.json({ error: 'Username must be 3–28 valid characters.' }, 400);
  }
  if (displayName.length < 2 || displayName.length > 36) {
    return c.json({ error: 'Display name must be 2–36 characters.' }, 400);
  }
  if (temporaryPassword.length < 8) {
    return c.json({ error: 'Password must be at least 8 characters.' }, 400);
  }

  const exists = await c.env.DB.prepare(`SELECT id FROM users WHERE LOWER(username) = ?`)
    .bind(username)
    .first<{ id: string }>();
  if (exists) {
    return c.json({ error: 'A user with that username already exists.' }, 409);
  }

  const studentId = generateId('usr');
  const passwordHash = await hashPassword(temporaryPassword);
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO users (id, username, password_hash, role, must_change_password, is_active, created_at, updated_at)
     VALUES (?, ?, ?, 'student', 1, 1, ?, ?)`
  )
    .bind(studentId, username, passwordHash, nowIso, nowIso)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO profiles (user_id, display_name, total_xp, level, current_chapter_number, created_at, updated_at)
     VALUES (?, ?, 0, 1, 1, ?, ?)`
  )
    .bind(studentId, displayName, nowIso, nowIso)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO daily_streaks (user_id, current_streak, longest_streak, updated_at)
     VALUES (?, 0, 0, ?)`
  )
    .bind(studentId, nowIso)
    .run();

  if (classId) {
    await c.env.DB.prepare(
      `INSERT OR IGNORE INTO class_members (id, class_id, user_id, joined_at) VALUES (?, ?, ?, ?)`
    )
      .bind(generateId('cm'), classId, studentId, nowIso)
      .run();
  }

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_CREATE_STUDENT',
    targetType: 'user',
    targetId: studentId,
    metadata: { username, classId },
  });

  return c.json(
    {
      student: {
        id: studentId,
        username,
        displayName,
        classId,
      },
      temporaryPassword,
    },
    201
  );
});

// POST /api/teacher/students/:id/reset-password
teacherRoutes.post('/students/:id/reset-password', async (c) => {
  const teacher = c.get('user');
  const studentId = c.req.param('id');
  const body = await c.req
    .json<{ newPassword?: string }>()
    .catch(() => ({}) as { newPassword?: string });
  const temporaryPassword = (body.newPassword ?? '').trim() || generateTemporaryPassword();

  const target = await c.env.DB.prepare(`SELECT id, role FROM users WHERE id = ?`)
    .bind(studentId)
    .first<{ id: string; role: string }>();

  if (!target || target.role !== 'student') {
    return c.json({ error: 'Student account not found.' }, 404);
  }

  const hash = await hashPassword(temporaryPassword);
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `UPDATE users SET password_hash = ?, must_change_password = 1, updated_at = ? WHERE id = ?`
  )
    .bind(hash, nowIso, studentId)
    .run();

  // Revoke active sessions for that student on password reset
  await c.env.DB.prepare(`UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL`)
    .bind(nowIso, studentId)
    .run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_RESET_PASSWORD',
    targetType: 'user',
    targetId: studentId,
  });

  return c.json({ ok: true, temporaryPassword });
});

// GET /api/teacher/classes
teacherRoutes.get('/classes', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT
       cl.id, cl.name, cl.code, cl.description, cl.created_at,
       COUNT(cm.user_id) AS student_count,
       COALESCE(ROUND(AVG(p.total_xp)), 0) AS avg_xp
     FROM classes cl
     LEFT JOIN class_members cm ON cm.class_id = cl.id
     LEFT JOIN profiles p ON p.user_id = cm.user_id
     GROUP BY cl.id
     ORDER BY cl.created_at DESC`
  ).all<{
    id: string;
    name: string;
    code: string;
    description: string;
    created_at: string;
    student_count: number;
    avg_xp: number;
  }>();

  return c.json({
    classes: (res.results ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      description: r.description,
      studentCount: r.student_count,
      avgXp: r.avg_xp,
      createdAt: r.created_at,
    })),
  });
});

// POST /api/teacher/classes
teacherRoutes.post('/classes', async (c) => {
  const teacher = c.get('user');
  const body = await c.req
    .json<{ name?: string; code?: string; description?: string }>()
    .catch(() => ({}) as { name?: string; code?: string; description?: string });

  const name = (body.name ?? '').trim();
  const code = (body.code ?? '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const description = (body.description ?? '').trim().slice(0, 240);

  if (name.length < 2 || name.length > 60) {
    return c.json({ error: 'Class name must be 2–60 characters.' }, 400);
  }
  if (code.length < 3 || code.length > 18) {
    return c.json({ error: 'Class code must be 3–18 alphanumeric characters.' }, 400);
  }

  const existing = await c.env.DB.prepare(`SELECT id FROM classes WHERE UPPER(code) = ?`)
    .bind(code)
    .first<{ id: string }>();
  if (existing) {
    return c.json({ error: 'That class code is already in use.' }, 409);
  }

  const classId = generateId('cls');
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO classes (id, name, code, description, teacher_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(classId, name, code, description, teacher.id, nowIso)
    .run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_CREATE_CLASS',
    targetType: 'class',
    targetId: classId,
    metadata: { name, code },
  });

  return c.json(
    {
      class: {
        id: classId,
        name,
        code,
        description,
        studentCount: 0,
        avgXp: 0,
        createdAt: nowIso,
      },
    },
    201
  );
});

// POST /api/teacher/classes/:id/members (Add student to class)
teacherRoutes.post('/classes/:id/members', async (c) => {
  const teacher = c.get('user');
  const classId = c.req.param('id');
  const body = await c.req
    .json<{ studentId?: string }>()
    .catch(() => ({}) as { studentId?: string });
  const studentId = body.studentId ?? '';

  if (!studentId) {
    return c.json({ error: 'studentId is required.' }, 400);
  }

  // Move student to this class (clean single-class membership)
  await c.env.DB.prepare(`DELETE FROM class_members WHERE user_id = ?`).bind(studentId).run();
  await c.env.DB.prepare(
    `INSERT INTO class_members (id, class_id, user_id, joined_at) VALUES (?, ?, ?, ?)`
  )
    .bind(generateId('cm'), classId, studentId, new Date().toISOString())
    .run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_ASSIGN_CLASS_MEMBER',
    targetType: 'class',
    targetId: classId,
    metadata: { studentId },
  });

  return c.json({ ok: true });
});

// GET /api/teacher/assignments
teacherRoutes.get('/assignments', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT
       ca.id, ca.class_id, cl.name AS class_name, ca.mission_id, ca.due_date, ca.notes, ca.created_at,
       (SELECT COUNT(*) FROM class_members cm WHERE cm.class_id = ca.class_id) AS total_students,
       (SELECT COUNT(*) FROM class_members cm
        JOIN user_progress up ON up.user_id = cm.user_id AND up.mission_id = ca.mission_id AND up.status = 'completed'
        WHERE cm.class_id = ca.class_id) AS completed_count
     FROM class_assignments ca
     JOIN classes cl ON cl.id = ca.class_id
     ORDER BY ca.created_at DESC`
  ).all<{
    id: string;
    class_id: string;
    class_name: string;
    mission_id: string;
    due_date: string | null;
    notes: string;
    created_at: string;
    total_students: number;
    completed_count: number;
  }>();

  return c.json({
    assignments: (res.results ?? []).map((r) => {
      const m = getMissionById(r.mission_id);
      return {
        id: r.id,
        classId: r.class_id,
        className: r.class_name,
        missionId: r.mission_id,
        missionTitle: m ? `${m.code} — ${m.title}` : r.mission_id,
        dueDate: r.due_date,
        notes: r.notes,
        completedCount: r.completed_count,
        totalStudents: r.total_students,
        createdAt: r.created_at,
      };
    }),
  });
});

// POST /api/teacher/assignments
teacherRoutes.post('/assignments', async (c) => {
  const teacher = c.get('user');
  const body = await c.req
    .json<{ classId?: string; missionId?: string; dueDate?: string | null; notes?: string }>()
    .catch(
      () =>
        ({}) as { classId?: string; missionId?: string; dueDate?: string | null; notes?: string }
    );

  const classId = body.classId ?? '';
  const missionId = body.missionId ?? '';
  const dueDate = body.dueDate || null;
  const notes = (body.notes ?? '').trim().slice(0, 300);

  if (!classId || !getMissionById(missionId)) {
    return c.json({ error: 'Valid classId and missionId are required.' }, 400);
  }

  const assignmentId = generateId('asg');
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO class_assignments (id, class_id, mission_id, assigned_by, due_date, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(assignmentId, classId, missionId, teacher.id, dueDate, notes, nowIso)
    .run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_CREATE_ASSIGNMENT',
    targetType: 'assignment',
    targetId: assignmentId,
    metadata: { classId, missionId, dueDate },
  });

  return c.json({ id: assignmentId, ok: true }, 201);
});

// GET /api/teacher/access-codes
teacherRoutes.get('/access-codes', async (c) => {
  const res = await c.env.DB.prepare(
    `SELECT ac.id, ac.code, ac.class_id, cl.name AS class_name, ac.max_uses, ac.uses_count, ac.expires_at, ac.is_active, ac.created_at
     FROM access_codes ac
     LEFT JOIN classes cl ON cl.id = ac.class_id
     ORDER BY ac.created_at DESC`
  ).all<{
    id: string;
    code: string;
    class_id: string | null;
    class_name: string | null;
    max_uses: number;
    uses_count: number;
    expires_at: string | null;
    is_active: number;
    created_at: string;
  }>();

  return c.json({
    accessCodes: (res.results ?? []).map((r) => ({
      id: r.id,
      code: r.code,
      classId: r.class_id,
      className: r.class_name,
      maxUses: r.max_uses,
      usesCount: r.uses_count,
      expiresAt: r.expires_at,
      active: r.is_active === 1,
      createdAt: r.created_at,
    })),
  });
});

// POST /api/teacher/access-codes
teacherRoutes.post('/access-codes', async (c) => {
  const teacher = c.get('user');
  const body = await c.req
    .json<{ code?: string; classId?: string | null; maxUses?: number }>()
    .catch(() => ({}) as { code?: string; classId?: string | null; maxUses?: number });

  const code = (body.code ?? '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const classId = body.classId || null;
  const maxUses = Math.max(1, Math.min(500, Number(body.maxUses ?? 50)));

  if (code.length < 4 || code.length > 24) {
    return c.json({ error: 'Access code must be 4–24 characters.' }, 400);
  }

  const id = generateId('ac');
  await c.env.DB.prepare(
    `INSERT INTO access_codes (id, code, class_id, created_by, max_uses, uses_count, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, 0, 1, ?)`
  )
    .bind(id, code, classId, teacher.id, maxUses, new Date().toISOString())
    .run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_CREATE_ACCESS_CODE',
    targetType: 'access_code',
    targetId: id,
    metadata: { code, classId, maxUses },
  });

  return c.json({ id, code, ok: true }, 201);
});

// DELETE /api/teacher/access-codes/:id (Deactivate access code)
teacherRoutes.delete('/access-codes/:id', async (c) => {
  const teacher = c.get('user');
  const id = c.req.param('id');
  await c.env.DB.prepare(`UPDATE access_codes SET is_active = 0 WHERE id = ?`).bind(id).run();

  await logAudit(c.env.DB, {
    actorUserId: teacher.id,
    action: 'TEACHER_REVOKE_ACCESS_CODE',
    targetType: 'access_code',
    targetId: id,
  });

  return c.json({ ok: true });
});

// GET /api/teacher/analytics
teacherRoutes.get('/analytics', async (c) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [studentCount, classCount, activeToday, subStats, avgXpRow, recentSubs] = await Promise.all([
    c.env.DB.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'student' AND is_active = 1`).first<{ cnt: number }>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS cnt FROM classes`).first<{ cnt: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(DISTINCT user_id) AS cnt FROM mission_submissions WHERE created_at >= ?`
    )
      .bind(todayIso)
      .first<{ cnt: number }>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(passed), 0) AS passed_cnt FROM mission_submissions`
    ).first<{ total: number; passed_cnt: number }>(),
    c.env.DB.prepare(
      `SELECT COALESCE(ROUND(AVG(p.total_xp)), 0) AS avg_xp
       FROM users u JOIN profiles p ON p.user_id = u.id
       WHERE u.role = 'student' AND u.is_active = 1`
    ).first<{ avg_xp: number }>(),
    c.env.DB.prepare(
      `SELECT ms.id, ms.user_id, p.display_name, ms.mission_id, ms.sql_query, ms.passed, ms.hints_used, ms.execution_ms, ms.created_at
       FROM mission_submissions ms
       JOIN profiles p ON p.user_id = ms.user_id
       ORDER BY ms.created_at DESC LIMIT 15`
    ).all<{
      id: string;
      user_id: string;
      display_name: string;
      mission_id: string;
      sql_query: string;
      passed: number;
      hints_used: number;
      execution_ms: number;
      created_at: string;
    }>(),
  ]);

  // Chapter completion counts
  const chapterCompletionRows = await c.env.DB.prepare(
    `SELECT source_id AS chapter_id, COUNT(DISTINCT user_id) AS cnt
     FROM user_xp
     WHERE source_type = 'chapter_bonus'
     GROUP BY source_id`
  ).all<{ chapter_id: string; cnt: number }>();

  const chMap = new Map((chapterCompletionRows.results ?? []).map((r) => [r.chapter_id, r.cnt]));
  const totalSubs = subStats?.total ?? 0;
  const passedSubs = subStats?.passed_cnt ?? 0;

  return c.json({
    totalStudents: studentCount?.cnt ?? 0,
    totalClasses: classCount?.cnt ?? 0,
    activeToday: activeToday?.cnt ?? 0,
    totalSubmissions: totalSubs,
    passRatePercent: totalSubs > 0 ? Math.round((passedSubs / totalSubs) * 100) : 0,
    avgXp: avgXpRow?.avg_xp ?? 0,
    chapterCompletionRates: CHAPTERS.map((ch) => ({
      chapterId: ch.id,
      chapterNumber: ch.number,
      title: ch.title,
      completedByCount: chMap.get(ch.id) ?? 0,
    })),
    recentActivity: (recentSubs.results ?? []).map((r) => {
      const m = getMissionById(r.mission_id);
      return {
        id: r.id,
        studentId: r.user_id,
        studentDisplayName: r.display_name,
        missionId: r.mission_id,
        missionTitle: m ? `${m.code} — ${m.title}` : r.mission_id,
        sqlQuery: r.sql_query,
        passed: r.passed === 1,
        hintsUsed: r.hints_used,
        executionMs: r.execution_ms,
        createdAt: r.created_at,
      };
    }),
  });
});

// GET /api/teacher/missions (Helper list for assignment creation dropdown)
teacherRoutes.get('/missions', (c) => {
  return c.json({
    missions: MISSIONS.map((m) => ({
      id: m.id,
      code: m.code,
      title: m.title,
      chapterId: m.chapterId,
      difficulty: m.difficulty,
    })),
  });
});
