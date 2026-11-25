"use client";

import { HelpCircle } from "lucide-react";
import MathRenderer from "@/components/MathRenderer";
import type { MathStep } from "@/types/mathpath";

interface StepListProps {
  steps: MathStep[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Si se omite, no se muestra el botón "Desglozar duda". */
  onBreakdown?: (index: number) => void;
  failedIndex?: number | null;
}

export default function StepList({
  steps,
  activeIndex,
  onSelect,
  onBreakdown,
  failedIndex = null,
}: StepListProps) {
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => {
        const active = i === activeIndex;
        const failed = i === failedIndex;
        return (
          <li key={step.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onSelect(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(i);
                }
              }}
              className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                failed
                  ? "border-red-500 bg-red-50"
                  : active
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-slate-300 bg-white hover:border-slate-500"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                    failed ? "bg-red-600" : active ? "bg-indigo-700" : "bg-slate-600"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">
                    {step.explanation}
                  </p>
                  <p className="mt-2 inline-block rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                    Regla: {step.ruleApplied}
                  </p>
                  <div className="mt-2 overflow-x-auto rounded-xl bg-white px-3 py-2 text-slate-900">
                    <MathRenderer latex={step.latex} block />
                  </div>
                  {onBreakdown && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onBreakdown(i);
                      }}
                      className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 hover:bg-amber-200"
                    >
                      <HelpCircle className="h-4 w-4" />
                      Desglozar duda
                    </button>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
