"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Lock,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import { postJson } from "@/lib/client-api";
import MathRenderer from "@/components/MathRenderer";
import MathText from "@/components/MathText";
import {
  LEVEL_LABELS,
  type ExamQuestion,
  type ExamQuestionResult,
  type ExamResult,
} from "@/types/mathpath";

interface GradeResponse {
  results: Array<{
    questionIndex: number;
    scoreFraction: number;
    isCorrect: boolean;
    feedback: string;
    errorCategory: string | null;
  }>;
}

type Phase = "idle" | "loading" | "taking" | "grading" | "done";

export default function ExamView() {
  const { level, errorStreaks, recordError, addExamResult, addHistory } =
    useMathPath();
  const [phase, setPhase] = useState<Phase>("idle");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const effectiveLevel = level ?? "intermedio";

  async function start() {
    setPhase("loading");
    setError(null);
    setResult(null);
    try {
      const data = await postJson<{ questions: ExamQuestion[] }>(
        "/api/generate-exam",
        {
          level: effectiveLevel,
          errorStreaks: errorStreaks.map((e) => ({
            category: e.category,
            count: e.count,
          })),
        },
      );
      setQuestions(data.questions);
      setAnswers(data.questions.map(() => ""));
      setPhase("taking");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar el examen.");
      setPhase("idle");
    }
  }

  async function submit() {
    setPhase("grading");
    setError(null);
    try {
      const graded = await postJson<GradeResponse>("/api/grade-exam", {
        questions,
        answers,
      });
      const maxTotal = questions.reduce((a, q) => a + q.points, 0) || 100;
      const perQuestion: ExamQuestionResult[] = questions.map((q, i) => {
        const g = graded.results.find((r) => r.questionIndex === i);
        const fraction = g ? Math.min(1, Math.max(0, g.scoreFraction)) : 0;
        return {
          questionId: q.id,
          isCorrect: g?.isCorrect ?? false,
          score: Math.round(q.points * fraction * 10) / 10,
          maxScore: q.points,
          studentAnswer: answers[i],
          feedback: g?.feedback ?? "No se pudo calificar esta pregunta.",
          errorCategory: g?.isCorrect ? null : (g?.errorCategory ?? "Respuesta incorrecta"),
          expectedAnswer: q.expectedAnswer,
        };
      });
      const earned = perQuestion.reduce((a, r) => a + r.score, 0);
      const score = Math.round((earned / maxTotal) * 100);
      const exam: ExamResult = {
        id: `exam-${Date.now()}`,
        date: new Date().toISOString(),
        level: effectiveLevel,
        score,
        gradeOutOf10: Math.round(score) / 10,
        questions: perQuestion,
      };
      perQuestion.forEach((r) => {
        if (r.errorCategory) recordError(r.errorCategory, r.studentAnswer);
      });
      addExamResult(exam);
      addHistory({
        id: exam.id,
        problemStatement: `Examen (${LEVEL_LABELS[effectiveLevel]}): ${score}/100`,
        topicLabel: "Examen",
        date: exam.date,
        mode: "examen",
      });
      setResult(exam);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo calificar el examen.");
      setPhase("taking");
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <ClipboardCheck className="h-5 w-5 text-indigo-700" />
          Modo Examen
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-slate-700">
          <Lock className="h-3.5 w-3.5" />
          Sin pistas, sin gráfica y sin soluciones hasta que envíes.
        </p>
        {phase === "idle" && (
          <div className="mt-3">
            <p className="text-sm text-slate-800">
              Examen de 3 preguntas · Nivel{" "}
              <strong>{LEVEL_LABELS[effectiveLevel]}</strong>
              {errorStreaks.length > 0 && (
                <>
                  {" "}
                  · adaptado a tus errores:{" "}
                  <strong>
                    {errorStreaks
                      .slice(0, 3)
                      .map((e) => e.category)
                      .join(", ")}
                  </strong>
                </>
              )}
            </p>
            <button
              onClick={start}
              className="mt-3 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
            >
              Comenzar examen
            </button>
          </div>
        )}
        {phase === "loading" && (
          <div className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-700">
            <Loader2 className="h-4 w-4 animate-spin" />
            Generando tu examen…
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {(phase === "taking" || phase === "grading") && (
        <section className="space-y-4">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className="rounded-2xl border-2 border-slate-300 bg-white p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Pregunta {i + 1} · {q.topic} · {q.points} pts
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                <MathText text={q.prompt} />
              </p>
              {q.latex && (
                <div className="my-2 rounded-xl bg-slate-100 p-3">
                  <MathRenderer latex={q.latex} block />
                </div>
              )}
              <textarea
                value={answers[i]}
                onChange={(e) =>
                  setAnswers((prev) =>
                    prev.map((a, j) => (j === i ? e.target.value : a)),
                  )
                }
                rows={4}
                disabled={phase === "grading"}
                aria-label={`Respuesta a la pregunta ${i + 1}`}
                placeholder="Escribe tu procedimiento y respuesta final…"
                className="mt-2 w-full rounded-xl border-2 border-slate-300 p-3 font-mono text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          ))}
          <button
            onClick={submit}
            disabled={phase === "grading"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {phase === "grading" && <Loader2 className="h-4 w-4 animate-spin" />}
            {phase === "grading" ? "Calificando…" : "Enviar examen"}
          </button>
        </section>
      )}

      {phase === "done" && result && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-indigo-900 p-5 text-center text-white">
            <p className="text-sm text-indigo-200">Tu calificación</p>
            <p className="text-5xl font-extrabold">{result.score}/100</p>
            <p className="text-lg font-semibold text-indigo-100">
              {result.gradeOutOf10.toFixed(1)} / 10
            </p>
          </div>
          {result.questions.map((r, i) => (
            <div
              key={r.questionId}
              className={`rounded-2xl border-2 p-4 ${
                r.isCorrect
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-red-400 bg-red-50"
              }`}
            >
              <h3
                className={`flex items-center gap-2 text-sm font-bold ${r.isCorrect ? "text-emerald-900" : "text-red-900"}`}
              >
                {r.isCorrect ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Pregunta {i + 1}: {r.score}/{r.maxScore} pts
              </h3>
              <p className="mt-2 text-sm text-slate-900">{r.feedback}</p>
              {!r.isCorrect && (
                <>
                  <p className="mt-2 text-sm text-slate-900">
                    <strong>Respuesta esperada:</strong>{" "}
                    <MathText text={r.expectedAnswer} />
                  </p>
                  {r.errorCategory && (
                    <p className="mt-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-900">
                      Patrón registrado: {r.errorCategory}
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
          <button
            onClick={() => {
              setPhase("idle");
              setResult(null);
            }}
            className="rounded-xl border-2 border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-indigo-600"
          >
            Hacer otro examen
          </button>
        </section>
      )}
    </div>
  );
}
