"use client";

import { CalendarDays, Download, ExternalLink, RefreshCw } from "lucide-react";
import { useMathPath } from "@/context/MathPathContext";
import { buildReviewPlan } from "@/lib/calendar/buildReviewPlan";
import { downloadIcs, googleCalendarLink } from "@/lib/calendar/generateIcs";

const dateFmt = new Intl.DateTimeFormat("es-MX", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

export default function CalendarView() {
  const { errorStreaks, level, reviewSessions, setReviewSessions, hydrated } =
    useMathPath();

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border-2 border-slate-300 bg-white p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <CalendarDays className="h-5 w-5 text-indigo-700" />
          Calendario de Repaso
        </h2>
        <p className="text-sm text-slate-700">
          MathPath arma sesiones espaciadas (1, 3 y 7 días) para tus 3
          patrones de error más repetidos.
        </p>
        {errorStreaks.length === 0 && (
          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs font-medium text-amber-900">
            Todavía no hay errores en tu Streak, así que el plan será de repaso
            general. Practica o presenta un examen para personalizarlo.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() =>
              setReviewSessions(buildReviewPlan(errorStreaks, level))
            }
            disabled={!hydrated}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            <RefreshCw className="h-4 w-4" />
            {reviewSessions.length ? "Regenerar plan" : "Generar plan de repaso"}
          </button>
          {reviewSessions.length > 0 && (
            <button
              onClick={() => downloadIcs(reviewSessions)}
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <Download className="h-4 w-4" />
              Descargar .ics
            </button>
          )}
        </div>
      </section>

      {reviewSessions.length > 0 && (
        <ul className="space-y-3">
          {reviewSessions.map((s) => (
            <li
              key={s.id}
              className="rounded-2xl border-2 border-slate-300 bg-white p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                {dateFmt.format(new Date(s.start))} · {s.durationMinutes} min
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">
                {s.title}
              </h3>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-800">
                {s.description}
              </p>
              <a
                href={googleCalendarLink(s)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border-2 border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-indigo-600"
              >
                <ExternalLink className="h-4 w-4" />
                Agregar a Google Calendar
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
