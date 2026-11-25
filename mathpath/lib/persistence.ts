import type { MathPathPersisted } from "@/types/mathpath";

const STORAGE_KEY = "mathpath:v1";

export const DEFAULT_STATE: MathPathPersisted = {
  level: null,
  diagnosticCompleted: false,
  errorStreaks: [],
  history: [],
  reviewSessions: [],
  examResults: [],
};

const listeners = new Set<() => void>();

function safeGet(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function parseState(raw: string | null): MathPathPersisted {
  if (!raw) return DEFAULT_STATE;
  try {
    const data = JSON.parse(raw) as Partial<MathPathPersisted>;
    return { ...DEFAULT_STATE, ...data };
  } catch {
    return DEFAULT_STATE;
  }
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSnapshot(): string | null {
  return safeGet();
}

export function getServerSnapshot(): string | null {
  return null;
}

/** Guarda el estado completo y avisa a los suscriptores. */
export function writeState(next: MathPathPersisted): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* almacenamiento lleno o bloqueado: se ignora sin romper la app */
  }
  listeners.forEach((l) => l());
}

export function updateState(
  fn: (prev: MathPathPersisted) => MathPathPersisted,
): void {
  writeState(fn(parseState(safeGet())));
}
