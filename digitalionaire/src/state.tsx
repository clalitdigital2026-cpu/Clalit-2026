import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Backend, ConnectionState } from './backend/types';
import type { Category, Department, LeaderboardEntry, PublicStats, Settings } from './engine/types';
import { DEFAULT_SETTINGS } from './engine/types';
import { compareEntries } from './engine/core';

export interface AppData {
  backend: Backend;
  settings: Settings;
  categories: Category[];
  departments: Department[];
  /** leaderboard filtered to the current environment (conference mode hides demo entries) */
  leaderboard: LeaderboardEntry[];
  connection: ConnectionState;
  stats: PublicStats;
}

const Ctx = createContext<AppData | null>(null);

export function DataProvider({ backend, children }: { backend: Backend; children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [rawBoard, setRawBoard] = useState<LeaderboardEntry[]>([]);
  const [connection, setConnection] = useState<ConnectionState>({ online: true });

  useEffect(() => {
    const u = [
      backend.onSettings(setSettings),
      backend.onCategories(setCategories),
      backend.onDepartments(setDepartments),
      backend.onLeaderboard(setRawBoard),
      backend.onConnection(setConnection),
    ];
    return () => u.forEach((f) => f());
  }, [backend]);

  const leaderboard = useMemo(
    () => rawBoard.filter((e) => settings.demoMode || !e.isDemo),
    [rawBoard, settings.demoMode],
  );

  const stats = useMemo<PublicStats>(() => {
    const sorted = leaderboard.slice().sort(compareEntries);
    const top = sorted[0];
    return {
      participants: leaderboard.length,
      games: leaderboard.reduce((n, e) => n + (e.attempts || 1), 0),
      topScore: top?.score ?? 0,
      leader: top ? { name: top.name, departmentName: top.departmentName, score: top.score } : undefined,
      millionaires: leaderboard.filter((e) => e.won).length,
    };
  }, [leaderboard]);

  const value = useMemo(
    () => ({ backend, settings, categories, departments, leaderboard, connection, stats }),
    [backend, settings, categories, departments, leaderboard, connection, stats],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData(): AppData {
  const v = useContext(Ctx);
  if (!v) throw new Error('DataProvider missing');
  return v;
}
