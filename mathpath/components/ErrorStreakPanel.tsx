"use client";

import { Flame, Target, Trash2 } from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";

export default function ErrorStreakPanel() {
  const { errorStreaks, requestPractice, clearStreaks } = useMathPath();
  const total = errorStreaks.reduce((acc, e) => acc + e.count, 0);
  const max = Math.max(1, ...errorStreaks.map((e) => e.count));
  const top = errorStreaks[0];

  return (
    <section
      aria-label="Streak de Errores"
      className="rounded-2xl border-2 border-slate-300 bg-white p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Flame className="h-5 w-5 text-orange-600" />
          Streak de Errores
        </h2>
        {errorStreaks.length > 0 && (
          <button
            onClick={clearStreaks}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
            title="Reiniciar streak"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        )}
      </div>

      {errorStreaks.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">
          Aún no hay errores registrados. Resuelve ejercicios en Práctica o
          Examen y aquí verás tus patrones de error más repetidos.
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-slate-600">
            {total} {total === 1 ? "error registrado" : "errores registrados"}
          </p>
          <ul className="mt-3 space-y-2">
            {errorStreaks.slice(0, 5).map((e) => (
              <li key={e.category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">
                    {e.category}
                  </span>
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800">
                    ×{e.count}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-orange-500"
                    style={{ width: `${(e.count / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          {top && (
            <button
              onClick={() => requestPractice(top.category)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              <Target className="h-4 w-4" />
              Generar ejercicio de mi error más repetido
            </button>
          )}
        </>
      )}
    </section>
  );
}
