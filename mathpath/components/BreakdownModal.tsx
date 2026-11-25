"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Lightbulb, Loader2, X } from "lucide-react";
import MathRenderer from "@/components/MathRenderer";
import { postJson } from "@/lib/client-api";
import type { MathStep, StepBreakdown } from "@/types/mathpath";

interface BreakdownModalProps {
  problemStatement: string;
  step: MathStep;
  onClose: () => void;
}

export default function BreakdownModal({
  problemStatement,
  step,
  onClose,
}: BreakdownModalProps) {
  const [data, setData] = useState<StepBreakdown | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    postJson<StepBreakdown>("/api/breakdown", { problemStatement, step })
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "No se pudo desglosar.");
      });
    return () => {
      cancelled = true;
    };
  }, [problemStatement, step]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Desglose del paso"
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
              Desglozar duda
            </p>
            <h2 className="text-lg font-bold text-slate-900">{step.title}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl bg-slate-100 px-3 py-2">
          <MathRenderer latex={step.latex} block />
        </div>

        {!data && !error && (
          <div className="mt-6 flex items-center gap-2 text-slate-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm font-medium">Preparando una explicación más detallada…</span>
          </div>
        )}

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {data && (
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-900">
            <section>
              <h3 className="flex items-center gap-2 font-bold">
                <Lightbulb className="h-4 w-4 text-indigo-700" />
                ¿Por qué funciona?
              </h3>
              <p className="mt-1">{data.whyItWorks}</p>
            </section>
            <section className="rounded-xl bg-red-50 p-3">
              <h3 className="flex items-center gap-2 font-bold text-red-900">
                <AlertTriangle className="h-4 w-4" />
                Error común
              </h3>
              <p className="mt-1 text-red-900">{data.commonMistake}</p>
            </section>
            <section className="rounded-xl bg-indigo-50 p-3">
              <h3 className="font-bold text-indigo-900">Mini-ejemplo</h3>
              <div className="mt-1 overflow-x-auto">
                <MathRenderer latex={data.miniExampleLatex} block />
              </div>
              <p className="mt-1 text-indigo-900">{data.miniExampleExplanation}</p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
