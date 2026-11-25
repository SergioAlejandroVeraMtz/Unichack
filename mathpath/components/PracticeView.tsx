"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Dumbbell,
  Loader2,
  Send,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import { SAMPLE_PROBLEMS } from "@/lib/sample-problems";
import { imageFileToDataUrl, postJson } from "@/lib/client-api";
import ImageInput, { getPastedImage } from "@/components/ImageInput";
import StepList from "@/components/StepList";
import MathRenderer from "@/components/MathRenderer";
import MathText from "@/components/MathText";
import type {
  AttemptEvaluation,
  MathProblemSolution,
} from "@/types/mathpath";

export default function PracticeView() {
  const {
    level,
    errorStreaks,
    practiceFocus,
    clearPracticeFocus,
    recordError,
    setGraphExpressions,
    addHistory,
  } = useMathPath();

  const [problem, setProblem] = useState<MathProblemSolution | null>(null);
  const [focusLabel, setFocusLabel] = useState<string | null>(null);
  const [attempt, setAttempt] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<AttemptEvaluation | null>(null);
  const [active, setActive] = useState(0);
  const startedFocus = useRef<string | null>(null);

  function loadProblem(p: MathProblemSolution, focus: string | null) {
    setProblem(p);
    setFocusLabel(focus);
    setEvaluation(null);
    setAttempt("");
    setImage(null);
    setActive(0);
    setError(null);
    setGraphExpressions([]);
    addHistory({
      id: `${p.id}-${Date.now()}`,
      problemStatement: p.problemStatement,
      topicLabel: p.topicLabel,
      date: new Date().toISOString(),
      mode: "practica",
    });
  }

  async function generate(focus: string | null) {
    setGenerating(true);
    setError(null);
    try {
      const p = await postJson<MathProblemSolution>("/api/solve", {
        focusCategory:
          focus ?? "ejercicio variado de álgebra o geometría analítica",
        level: level ?? "intermedio",
      });
      loadProblem(p, focus);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar el ejercicio.");
    } finally {
      setGenerating(false);
    }
  }

  // Si llegan desde el panel de Streak con una categoría, genera el ejercicio automáticamente
  useEffect(() => {
    if (practiceFocus && startedFocus.current !== practiceFocus) {
      startedFocus.current = practiceFocus;
      const focus = practiceFocus;
      clearPracticeFocus();
      void generate(focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceFocus]);

  function loadSample() {
    const options = SAMPLE_PROBLEMS.filter((p) => p.id !== problem?.id);
    const p = options[Math.floor(Math.random() * options.length)];
    loadProblem(p, null);
  }

  async function submit() {
    if (!problem) return;
    if (!attempt.trim() && !image) {
      setError("Escribe tu procedimiento o sube una foto de tu trabajo.");
      return;
    }
    setEvaluating(true);
    setError(null);
    try {
      const result = await postJson<AttemptEvaluation>("/api/evaluate-attempt", {
        problemStatement: problem.problemStatement,
        expectedSteps: problem.steps.map((s) => ({
          title: s.title,
          latex: s.latex,
          explanation: s.explanation,
        })),
        studentAttempt: attempt.trim(),
        imageBase64: image ?? undefined,
      });
      setEvaluation(result);
      if (!result.isCorrect) {
        recordError(result.errorCategory, result.userErrorLatex);
        const idx = Math.min(
          Math.max(result.failedAtStep ?? 0, 0),
          problem.steps.length - 1,
        );
        setActive(idx);
        setGraphExpressions(problem.steps[idx]?.desmosExpressions ?? []);
      } else {
        const last = problem.steps.length - 1;
        setActive(last);
        setGraphExpressions(problem.steps[last]?.desmosExpressions ?? []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo evaluar tu intento.");
    } finally {
      setEvaluating(false);
    }
  }

  const topStreak = errorStreaks[0]?.category ?? null;
  const failedIdx =
    evaluation && !evaluation.isCorrect && problem
      ? Math.min(Math.max(evaluation.failedAtStep ?? 0, 0), problem.steps.length - 1)
      : null;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Dumbbell className="h-5 w-5 text-indigo-700" />
          Modo Práctica
        </h2>
        <p className="text-sm text-slate-700">
          Resuelve el ejercicio a mano, escribe tu procedimiento y MathPath te
          dirá en qué paso exacto te equivocaste.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => void generate(topStreak)}
            disabled={generating}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {generating && <Loader2 className="h-4 w-4 animate-spin" />}
            {topStreak
              ? "Generar ejercicio de mi error más repetido"
              : "Generar ejercicio con IA"}
          </button>
          <button
            onClick={loadSample}
            className="rounded-xl border-2 border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-indigo-600"
          >
            Ejercicio de ejemplo
          </button>
        </div>
        {topStreak && (
          <p className="mt-2 text-xs text-slate-600">
            Punto débil detectado: <strong>{topStreak}</strong>
          </p>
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

      {generating && !problem && (
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Loader2 className="h-4 w-4 animate-spin" />
          Preparando tu ejercicio…
        </div>
      )}

      {problem && (
        <>
          <section className="rounded-2xl bg-indigo-900 p-4 text-white">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-200">
              {problem.topicLabel}
              {focusLabel ? ` · Enfocado en: ${focusLabel}` : ""}
            </p>
            <p className="mt-1 text-lg font-semibold leading-snug">
              <MathText text={problem.problemStatement} />
            </p>
          </section>

          {!evaluation && (
            <section className="rounded-2xl border-2 border-slate-300 bg-white p-4">
              <label
                htmlFor="attempt"
                className="text-sm font-bold text-slate-900"
              >
                Tu procedimiento o respuesta
              </label>
              <textarea
                id="attempt"
                value={attempt}
                onChange={(e) => setAttempt(e.target.value)}
                onPaste={(e) => {
                  const file = getPastedImage(e);
                  if (file) {
                    e.preventDefault();
                    imageFileToDataUrl(file)
                      .then(setImage)
                      .catch(() => setError("No se pudo leer la imagen pegada."));
                  }
                }}
                rows={6}
                placeholder={"Paso 1: ...\nPaso 2: ...\nRespuesta: ..."}
                className="mt-2 w-full rounded-xl border-2 border-slate-300 p-3 font-mono text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <ImageInput
                  value={image}
                  onChange={setImage}
                  label="Foto de mi procedimiento"
                />
                <button
                  onClick={submit}
                  disabled={evaluating}
                  className="ml-auto flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {evaluating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {evaluating ? "Evaluando…" : "Evaluar mi intento"}
                </button>
              </div>
            </section>
          )}

          {evaluation && (
            <section
              className={`rounded-2xl border-2 p-4 ${
                evaluation.isCorrect
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-red-400 bg-red-50"
              }`}
            >
              <h3
                className={`flex items-center gap-2 text-base font-bold ${
                  evaluation.isCorrect ? "text-emerald-900" : "text-red-900"
                }`}
              >
                {evaluation.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
                {evaluation.isCorrect
                  ? "¡Correcto!"
                  : `Fallaste en el paso ${(failedIdx ?? 0) + 1}`}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-900">
                {evaluation.rootCauseExplanation}
              </p>
              {!evaluation.isCorrect && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs font-bold uppercase text-red-700">
                      Lo que escribiste
                    </p>
                    <MathRenderer latex={evaluation.userErrorLatex} block />
                  </div>
                  <div className="rounded-xl bg-white p-3">
                    <p className="text-xs font-bold uppercase text-emerald-700">
                      Lo esperado
                    </p>
                    <MathRenderer latex={evaluation.expectedStepLatex} block />
                  </div>
                </div>
              )}
              {!evaluation.isCorrect && (
                <p className="mt-3 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-900">
                  Patrón registrado: {evaluation.errorCategory}
                </p>
              )}
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    setEvaluation(null);
                    setGraphExpressions([]);
                  }}
                  className="rounded-lg border-2 border-slate-400 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-white"
                >
                  Intentar de nuevo
                </button>
                <button
                  onClick={() => void generate(topStreak)}
                  disabled={generating}
                  className="rounded-lg bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                >
                  Otro ejercicio
                </button>
              </div>
            </section>
          )}

          {evaluation && (
            <section>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
                Solución de referencia
              </h3>
              <StepList
                steps={problem.steps}
                activeIndex={active}
                failedIndex={failedIdx}
                onSelect={(i) => {
                  setActive(i);
                  setGraphExpressions(problem.steps[i]?.desmosExpressions ?? []);
                }}
              />
            </section>
          )}
        </>
      )}
    </div>
  );
}
