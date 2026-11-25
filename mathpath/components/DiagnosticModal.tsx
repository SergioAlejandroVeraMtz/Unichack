"use client";

import { useState } from "react";
import { CheckCircle2, Trophy, X } from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import {
  DIAGNOSTIC_QUESTIONS,
  levelFromScore,
} from "@/lib/diagnostic-questions";
import MathRenderer from "@/components/MathRenderer";
import { LEVEL_LABELS, type SkillLevel } from "@/types/mathpath";

export default function DiagnosticModal() {
  const { diagnosticOpen, setDiagnosticOpen, completeDiagnostic } =
    useMathPath();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<SkillLevel | null>(null);

  if (!diagnosticOpen) return null;

  const q = DIAGNOSTIC_QUESTIONS[index];

  function reset() {
    setIndex(0);
    setAnswers([]);
    setPicked(null);
    setResult(null);
  }

  function close() {
    setDiagnosticOpen(false);
    reset();
  }

  function next() {
    if (picked === null) return;
    const all = [...answers, picked];
    if (index + 1 < DIAGNOSTIC_QUESTIONS.length) {
      setAnswers(all);
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const correct = all.filter(
      (a, i) => a === DIAGNOSTIC_QUESTIONS[i].correctIndex,
    ).length;
    const level = levelFromScore(correct);
    completeDiagnostic(level);
    setAnswers(all);
    setResult(level);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Diagnóstico exprés"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Diagnóstico exprés
          </h2>
          <button
            onClick={close}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {result ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-indigo-900 p-5 text-center text-white">
              <Trophy className="mx-auto h-8 w-8 text-amber-300" />
              <p className="mt-2 text-sm text-indigo-200">Tu nivel es</p>
              <p className="text-3xl font-extrabold">{LEVEL_LABELS[result]}</p>
            </div>
            <ul className="space-y-2 text-sm">
              {DIAGNOSTIC_QUESTIONS.map((dq, i) => {
                const ok = answers[i] === dq.correctIndex;
                return (
                  <li
                    key={dq.id}
                    className={`rounded-xl p-3 ${ok ? "bg-emerald-50 text-emerald-950" : "bg-red-50 text-red-950"}`}
                  >
                    <p className="font-bold">
                      {i + 1}. {dq.topic} {ok ? "✓" : "✗"}
                    </p>
                    {!ok && <p className="mt-1">{dq.explanation}</p>}
                  </li>
                );
              })}
            </ul>
            <button
              onClick={close}
              className="w-full rounded-xl bg-indigo-700 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
            >
              Empezar a aprender
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex gap-1.5">
              {DIAGNOSTIC_QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-indigo-600" : "bg-slate-200"}`}
                />
              ))}
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-600">
              Pregunta {index + 1} de {DIAGNOSTIC_QUESTIONS.length} · {q.topic}
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {q.prompt}
            </p>
            {q.latex && (
              <div className="my-2 rounded-xl bg-slate-100 p-3">
                <MathRenderer latex={q.latex} block />
              </div>
            )}
            <div className="mt-3 space-y-2">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setPicked(i)}
                  className={`flex w-full items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-left text-sm font-semibold ${
                    picked === i
                      ? "border-indigo-600 bg-indigo-50 text-indigo-950"
                      : "border-slate-300 text-slate-900 hover:border-slate-500"
                  }`}
                >
                  {picked === i && (
                    <CheckCircle2 className="h-4 w-4 text-indigo-700" />
                  )}
                  {opt}
                </button>
              ))}
            </div>
            <button
              onClick={next}
              disabled={picked === null}
              className="mt-4 w-full rounded-xl bg-indigo-700 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {index + 1 < DIAGNOSTIC_QUESTIONS.length ? "Siguiente" : "Ver mi nivel"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
