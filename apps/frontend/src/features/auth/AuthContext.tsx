'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AuthMeResponse,
  AuthUser,
  ChapterDefinition,
  MissionCompleteResponse,
  MissionDefinition,
  SessionMeta,
} from '@query/shared-types';
import { apiRequest, setUnauthorizedHandler } from '../../lib/api';
import { clearAllSqlInstances } from '../sql-playground/sqlEngine';

export interface LastMissionResultState {
  completion: MissionCompleteResponse;
  mission: MissionDefinition;
  chapter: ChapterDefinition | null;
  isDaily?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  session: SessionMeta | null;
  loading: boolean;
  sessionExpiredNotice: string | null;
  lastMissionResult: LastMissionResultState | null;
  setLastMissionResult: (res: LastMissionResultState | null) => void;
  clearSessionNotice: () => void;
  refreshUser: () => Promise<void>;
  login: (username: string, password: string) => Promise<AuthUser>;
  register: (params: {
    username: string;
    displayName: string;
    password: string;
    accessCode: string;
  }) => Promise<AuthUser>;
  logout: (reason?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Auth state lives ONLY in React memory—never persisted in LocalStorage or SessionStorage
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<SessionMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState<string | null>(null);
  const [lastMissionResult, setLastMissionResult] = useState<LastMissionResultState | null>(null);

  const clearClientState = useCallback(() => {
    setUser(null);
    setSession(null);
    setLastMissionResult(null);
    clearAllSqlInstances();
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<AuthMeResponse>('/api/auth/me', {
        skipAuthRedirect: true,
      });
      setUser(data.user);
      setSession(data.session);
    } catch {
      clearClientState();
    } finally {
      setLoading(false);
    }
  }, [clearClientState]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearClientState();
      setSessionExpiredNotice(
        'Your session expired or was revoked for shared-device security. Please sign in again.'
      );
    });
    return () => setUnauthorizedHandler(null);
  }, [clearClientState]);

  const login = useCallback(
    async (username: string, password: string): Promise<AuthUser> => {
      clearClientState();
      setSessionExpiredNotice(null);
      const data = await apiRequest<AuthMeResponse>('/api/auth/login', {
        method: 'POST',
        body: { username, password },
        skipAuthRedirect: true,
      });
      setUser(data.user);
      setSession(data.session);
      return data.user;
    },
    [clearClientState]
  );

  const register = useCallback(
    async (params: {
      username: string;
      displayName: string;
      password: string;
      accessCode: string;
    }): Promise<AuthUser> => {
      clearClientState();
      setSessionExpiredNotice(null);
      const data = await apiRequest<AuthMeResponse>('/api/auth/register', {
        method: 'POST',
        body: params,
        skipAuthRedirect: true,
      });
      setUser(data.user);
      setSession(data.session);
      return data.user;
    },
    [clearClientState]
  );

  const logout = useCallback(
    async (reason?: string) => {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST', skipAuthRedirect: true });
      } catch {
        // Always clear client state even if network fails
      }
      clearClientState();
      if (reason) {
        setSessionExpiredNotice(reason);
      }
    },
    [clearClientState]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        sessionExpiredNotice,
        lastMissionResult,
        setLastMissionResult,
        clearSessionNotice: () => setSessionExpiredNotice(null),
        refreshUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
