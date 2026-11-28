import type { Context, Next } from 'hono';
import type { Env, AppVariables } from '../types';

// Lightweight per-isolate sliding-window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(opts: { keyPrefix: string; maxRequests: number; windowMs: number }) {
  return async (c: Context<{ Bindings: Env; Variables: AppVariables }>, next: Next) => {
    const ip =
      c.req.header('CF-Connecting-IP') ??
      c.req.header('X-Forwarded-For')?.split(',')[0]?.trim() ??
      'local';
    const key = `${opts.keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + opts.windowMs });
    } else {
      bucket.count += 1;
      if (bucket.count > opts.maxRequests) {
        const retrySec = Math.ceil((bucket.resetAt - now) / 1000);
        c.header('Retry-After', String(retrySec));
        return c.json(
          { error: 'Too many requests. Please wait a moment before trying again.' },
          429
        );
      }
    }

    // Periodic cleanup to keep memory bounded
    if (rateBuckets.size > 2000) {
      for (const [k, v] of rateBuckets.entries()) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }

    await next();
  };
}

export function getAllowedOrigins(env: Env): string[] {
  const raw = env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173';
  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

/**
 * Strict CORS + CSRF protection middleware:
 * - Only echoes Access-Control-Allow-Origin for explicitly configured origins.
 * - Requires X-Requested-With: QueryClient on all state-mutating requests (blocks cross-site form CSRF).
 * - Verifies Origin header matches allowlist when present on mutating requests.
 */
export async function corsAndCsrfMiddleware(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
) {
  const origin = c.req.header('Origin')?.replace(/\/$/, '');
  const allowed = getAllowedOrigins(c.env);
  const isAllowedOrigin = origin ? allowed.includes(origin) : false;

  if (isAllowedOrigin && origin) {
    c.header('Access-Control-Allow-Origin', origin);
    c.header('Access-Control-Allow-Credentials', 'true');
    c.header('Vary', 'Origin');
  }

  if (c.req.method === 'OPTIONS') {
    if (isAllowedOrigin) {
      c.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
      c.header('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
      c.header('Access-Control-Max-Age', '600');
    }
    return c.body(null, 204);
  }

  // CSRF check on state-mutating methods
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(c.req.method);
  if (isMutating) {
    if (origin && !isAllowedOrigin) {
      return c.json({ error: 'Origin not permitted.' }, 403);
    }
    const requestedWith = c.req.header('X-Requested-With');
    if (requestedWith !== 'QueryClient') {
      return c.json({ error: 'Missing required CSRF verification header.' }, 403);
    }
  }

  // Security headers
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Cache-Control', 'no-store');

  await next();
}
