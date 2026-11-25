"use client";

import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Dumbbell,
  Lock,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import DesmosGraph from "@/components/DesmosGraph";
import ErrorStreakPanel from "@/components/ErrorStreakPanel";
import TutorView from "@/components/TutorView";
import PracticeView from "@/components/PracticeView";
import ExamView from "@/components/ExamView";
import CalendarView from "@/components/CalendarView";
import DiagnosticModal from "@/components/DiagnosticModal";
import { LEVEL_LABELS, type AppMode } from "@/types/mathpath";

const NAV: Array<{ mode: AppMode; label: string; icon: LucideIcon }> = [
  { mode: "tutor", label: "Tutor", icon: BookOpen },
  { mode: "practica", label: "Práctica", icon: Dumbbell },
  { mode: "examen", label: "Examen", icon: ClipboardCheck },
  { mode: "calendario", label: "Calendario", icon: CalendarDays },
];

export default function Home() {
  const {
    mode,
    setMode,
    level,
    diagnosticCompleted,
    setDiagnosticOpen,
    graphExpressions,
    hydrated,
  } = useMathPath();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b-2 border-slate-300 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-indigo-900">
              MathPath
            </h1>
            <p className="text-xs text-slate-600">
              Tutor adaptativo de álgebra y geometría analítica
            </p>
          </div>
          {hydrated && level && (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-900">
              Nivel: {LEVEL_LABELS[level]}
            </span>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Columna izquierda: navegación + contenido del modo */}
        <div className="space-y-4">
          <nav
            aria-label="Modos"
            className="flex flex-wrap gap-2 rounded-2xl border-2 border-slate-300 bg-white p-2"
          >
            {NAV.map(({ mode: m, label, icon: Icon }) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                aria-current={mode === m ? "page" : undefined}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                  mode === m
                    ? "bg-indigo-700 text-white"
                    : "text-slate-800 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
            <button
              onClick={() => setDiagnosticOpen(true)}
              className="ml-auto flex items-center gap-2 rounded-xl border-2 border-amber-500 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-950 hover:bg-amber-100"
            >
              <Stethoscope className="h-4 w-4" />
              Diagnóstico (3 ejercicios)
            </button>
          </nav>

          {hydrated && !diagnosticCompleted && (
            <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3 text-sm font-medium text-amber-950">
              Haz el diagnóstico exprés para que MathPath adapte la dificultad a
              tu nivel.
            </div>
          )}

          {mode === "tutor" && <TutorView />}
          {mode === "practica" && <PracticeView />}
          {mode === "examen" && <ExamView />}
          {mode === "calendario" && <CalendarView />}
        </div>

        {/* Columna derecha: gráfica + streak */}
        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          {mode === "examen" ? (
            <div className="flex h-[360px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-400 bg-white p-6 text-center">
              <Lock className="h-8 w-8 text-slate-500" />
              <p className="text-base font-bold text-slate-800">
                Gráfica desactivada en Modo Examen
              </p>
              <p className="text-sm text-slate-600">
                Sin ayudas hasta que envíes tus respuestas.
              </p>
            </div>
          ) : (
            <DesmosGraph expressions={graphExpressions} className="h-[420px]" />
          )}
          <ErrorStreakPanel />
        </aside>
      </div>

      <DiagnosticModal />
    </div>
  );
}
