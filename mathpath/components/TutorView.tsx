"use client";

import { useState } from "react";
import { Loader2, Sparkles, TriangleAlert } from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import { SAMPLE_PROBLEMS } from "@/lib/sample-problems";
import { postJson } from "@/lib/client-api";
import ImageInput, { getPastedImage } from "@/components/ImageInput";
import StepList from "@/components/StepList";
import BreakdownModal from "@/components/BreakdownModal";
import MathRenderer from "@/components/MathRenderer";
import MathText from "@/components/MathText";
import { imageFileToDataUrl } from "@/lib/client-api";
import type { MathProblemSolution } from "@/types/mathpath";

export default function TutorView() {
  const { level, setGraphExpressions, addHistory } = useMathPath();
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<MathProblemSolution | null>(null);
  const [active, setActive] = useState(0);
  const [breakdownIndex, setBreakdownIndex] = useState<number | null>(null);

  function showSolution(sol: MathProblemSolution) {
    setSolution(sol);
    setActive(0);
    setGraphExpressions(sol.steps[0]?.desmosExpressions ?? []);
    addHistory({
      id: sol.id,
      problemStatement: sol.problemStatement,
      topicLabel: sol.topicLabel,
      date: new Date().toISOString(),
      mode: "tutor",
    });
  }

  function selectStep(i: number) {
    if (!solution) return;
    setActive(i);
    setGraphExpressions(solution.steps[i]?.desmosExpressions ?? []);
  }

  async function solve() {
    if (!text.trim() && !image) {
      setError("Escribe un problema o sube una foto.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const sol = await postJson<MathProblemSolution>("/api/solve", {
        promptText: text.trim() || undefined,
        imageBase64: image ?? undefined,
        level: level ?? "intermedio",
      });
      showSolution(sol);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo resolver el problema.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-4">
        <h2 className="text-lg font-bold text-slate-900">
          ¿Qué problema quieres resolver?
        </h2>
        <p className="text-sm text-slate-700">
          Escríbelo, pega una captura (Ctrl+V) o sube una foto de tu cuaderno.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => {
            const file = getPastedImage(e);
            if (file) {
              e.preventDefault();
              imageFileToDataUrl(file)
                .then(setImage)
                .catch(() => setError("No se pudo leer la imagen pegada."));
            }
          }}
          rows={3}
          placeholder="Ej: Encuentra la ecuación de la recta que pasa por (1, 3) y (4, 9)"
          className="mt-3 w-full rounded-xl border-2 border-slate-300 p-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <ImageInput value={image} onChange={setImage} />
          <button
            onClick={solve}
            disabled={loading}
            className="ml-auto flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {loading ? "Resolviendo…" : "Resolver paso a paso"}
          </button>
        </div>

        <div className="mt-4 border-t border-slate-200 pt-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Ejemplos rápidos (sin IA)
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLE_PROBLEMS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setError(null);
                  showSolution(p);
                }}
                className="rounded-full border-2 border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-indigo-600 hover:text-indigo-800"
              >
                {p.topicLabel}
              </button>
            ))}
          </div>
        </div>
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

      {solution && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-indigo-900 p-4 text-white">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-200">
              {solution.topicLabel}
            </p>
            <p className="mt-1 text-lg font-semibold leading-snug">
              <MathText text={solution.problemStatement} />
            </p>
          </div>

          <StepList
            steps={solution.steps}
            activeIndex={active}
            onSelect={selectStep}
            onBreakdown={setBreakdownIndex}
          />

          <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Respuesta final
            </p>
            <div className="text-lg text-emerald-950">
              <MathRenderer latex={solution.finalAnswerLatex} block />
            </div>
          </div>
        </section>
      )}

      {solution && breakdownIndex !== null && solution.steps[breakdownIndex] && (
        <BreakdownModal
          problemStatement={solution.problemStatement}
          step={solution.steps[breakdownIndex]}
          onClose={() => setBreakdownIndex(null)}
        />
      )}
    </div>
  );
}
