"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  AppMode,
  ErrorStreakItem,
  ExamResult,
  MathPathPersisted,
  ProblemHistoryItem,
  ReviewSession,
  SkillLevel,
} from "@/types/mathpath";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { pullRemote, pushRemote } from "@/lib/supabase/sync";
import {
  DEFAULT_STATE,
  getServerSnapshot,
  getSnapshot,
  parseState,
  subscribe,
  updateState,
  writeState,
} from "@/lib/persistence";

interface MathPathContextValue extends MathPathPersisted {
  hydrated: boolean;
  mode: AppMode;
  setMode: (m: AppMode) => void;
  graphExpressions: string[];
  setGraphExpressions: (e: string[]) => void;
  /** Categoría de error pedida desde el panel de Streak para practicar. */
  practiceFocus: string | null;
  requestPractice: (category: string) => void;
  clearPracticeFocus: () => void;
  diagnosticOpen: boolean;
  setDiagnosticOpen: (open: boolean) => void;
  completeDiagnostic: (level: SkillLevel) => void;
  setLevel: (level: SkillLevel) => void;
  recordError: (category: string, example?: string) => void;
  clearStreaks: () => void;
  addHistory: (item: ProblemHistoryItem) => void;
  setReviewSessions: (sessions: ReviewSession[]) => void;
  addExamResult: (result: ExamResult) => void;
  resetAll: () => void;
}

const MathPathContext = createContext<MathPathContextValue | null>(null);

const subscribeHydration = () => () => {};

export function MathPathProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const persisted = useMemo(() => parseState(raw), [raw]);

  const pulledRef = useRef(false);
  const syncedLogsRef = useRef<Set<string>>(new Set());

  // Supabase opcional: al iniciar, si el almacenamiento local está vacío, adopta lo remoto
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    pullRemote()
      .then((remote) => {
        if (cancelled) return;
        if (remote) {
          updateState((local) =>
            local.level === null && local.errorStreaks.length === 0
              ? { ...local, ...remote }
              : local,
          );
        }
        pulledRef.current = true;
        return pushRemote(
          parseState(getSnapshot()),
          syncedLogsRef.current,
        );
      })
      .catch(() => {
        pulledRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Con cada cambio local, sube el estado a Supabase (con debounce)
  useEffect(() => {
    if (!pulledRef.current || !isSupabaseConfigured()) return;
    const t = setTimeout(() => {
      void pushRemote(persisted, syncedLogsRef.current);
    }, 800);
    return () => clearTimeout(t);
  }, [persisted]);

  const [mode, setMode] = useState<AppMode>("tutor");
  const [graphExpressions, setGraphExpressions] = useState<string[]>([]);
  const [practiceFocus, setPracticeFocus] = useState<string | null>(null);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);

  const requestPractice = useCallback((category: string) => {
    setPracticeFocus(category);
    setMode("practica");
  }, []);
  const clearPracticeFocus = useCallback(() => setPracticeFocus(null), []);

  const completeDiagnostic = useCallback((level: SkillLevel) => {
    updateState((s) => ({ ...s, level, diagnosticCompleted: true }));
  }, []);

  const setLevel = useCallback((level: SkillLevel) => {
    updateState((s) => ({ ...s, level }));
  }, []);

  const recordError = useCallback((category: string, example?: string) => {
    const clean = category.trim();
    if (!clean) return;
    updateState((s) => {
      const now = new Date().toISOString();
      const idx = s.errorStreaks.findIndex(
        (e) => e.category.toLowerCase() === clean.toLowerCase(),
      );
      let next: ErrorStreakItem[];
      if (idx >= 0) {
        next = s.errorStreaks.map((e, i) =>
          i === idx
            ? {
                ...e,
                count: e.count + 1,
                lastSeen: now,
                lastExample: example ?? e.lastExample,
              }
            : e,
        );
      } else {
        next = [
          ...s.errorStreaks,
          { category: clean, count: 1, lastSeen: now, lastExample: example },
        ];
      }
      next.sort((a, b) => b.count - a.count);
      return { ...s, errorStreaks: next };
    });
  }, []);

  const clearStreaks = useCallback(() => {
    updateState((s) => ({ ...s, errorStreaks: [] }));
  }, []);

  const addHistory = useCallback((item: ProblemHistoryItem) => {
    updateState((s) => ({
      ...s,
      history: [item, ...s.history].slice(0, 50),
    }));
  }, []);

  const setReviewSessions = useCallback((sessions: ReviewSession[]) => {
    updateState((s) => ({ ...s, reviewSessions: sessions }));
  }, []);

  const addExamResult = useCallback((result: ExamResult) => {
    updateState((s) => ({
      ...s,
      examResults: [result, ...s.examResults].slice(0, 30),
    }));
  }, []);

  const resetAll = useCallback(() => {
    writeState(DEFAULT_STATE);
  }, []);

  const value: MathPathContextValue = {
    ...persisted,
    hydrated,
    mode,
    setMode,
    graphExpressions,
    setGraphExpressions,
    practiceFocus,
    requestPractice,
    clearPracticeFocus,
    diagnosticOpen,
    setDiagnosticOpen,
    completeDiagnostic,
    setLevel,
    recordError,
    clearStreaks,
    addHistory,
    setReviewSessions,
    addExamResult,
    resetAll,
  };

  return (
    <MathPathContext.Provider value={value}>
      {children}
    </MathPathContext.Provider>
  );
}

export function useMathPath(): MathPathContextValue {
  const ctx = useContext(MathPathContext);
  if (!ctx) {
    throw new Error("useMathPath debe usarse dentro de <MathPathProvider>");
  }
  return ctx;
}
