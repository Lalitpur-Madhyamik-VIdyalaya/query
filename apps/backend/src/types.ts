import type { AuthUser, SessionMeta } from '@query/shared-types';

export interface Env {
  DB: D1Database;
  ENVIRONMENT?: string;
  ALLOWED_ORIGINS?: string;
  SESSION_TTL_SECONDS?: string;
  SESSION_IDLE_SECONDS?: string;
}

export interface AppVariables {
  user: AuthUser;
  session: SessionMeta;
}
