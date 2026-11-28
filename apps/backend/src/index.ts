import { Hono } from 'hono';
import type { Env, AppVariables } from './types';
import { corsAndCsrfMiddleware } from './middleware/security';
import { authRoutes } from './routes/auth';
import { studentRoutes } from './routes/student';
import { gameRoutes } from './routes/game';
import { leaderboardRoutes } from './routes/leaderboards';
import { teacherRoutes } from './routes/teacher';

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

app.use('/api/*', corsAndCsrfMiddleware);

// Health endpoint
app.get('/api/health', (c) => {
  return c.json({
    service: 'query-api',
    status: 'operational',
    universe: 'THE LOST DATABASE // DATA BUREAU',
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.route('/api/auth', authRoutes);
app.route('/api/student', studentRoutes);
app.route('/api', gameRoutes);
app.route('/api/leaderboards', leaderboardRoutes);
app.route('/api/teacher', teacherRoutes);

app.notFound((c) => c.json({ error: 'Endpoint not found.' }, 404));

app.onError((err, c) => {
  console.error('[QUERY-API ERROR]', err);
  return c.json({ error: 'An internal server error occurred.' }, 500);
});

export default app;
