import type {
  ErrorStreakItem,
  ReviewSession,
  SkillLevel,
} from "@/types/mathpath";

const SPACING_DAYS = [1, 3, 7];
const SESSION_LABELS = ["Repaso inicial", "Refuerzo", "Consolidación"];
const SESSION_TASKS = [
  "Lee la explicación del error en Modo Tutor y resuelve 2 ejercicios guiados.",
  "Resuelve 3 ejercicios en Modo Práctica sin mirar la solución.",
  "Haz un mini-examen en Modo Examen enfocado en este punto y revisa tu calificación.",
];

function at(base: Date, daysAhead: number, hour: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, 0, 0, 0);
  return d;
}

/** Arma sesiones de repaso espaciadas para los patrones de error más repetidos. */
export function buildReviewPlan(
  streaks: ErrorStreakItem[],
  level: SkillLevel | null,
  now: Date = new Date(),
): ReviewSession[] {
  const top = [...streaks].sort((a, b) => b.count - a.count).slice(0, 3);
  const stamp = now.getTime();

  if (top.length === 0) {
    return SPACING_DAYS.map((days, i) => ({
      id: `rev-${stamp}-general-${i}`,
      title: `MathPath: ${SESSION_LABELS[i]} general (${level ?? "nivel por definir"})`,
      focusCategory: "General",
      description:
        "Repaso general de álgebra y geometría analítica. Resuelve ejercicios en Modo Práctica y registra tus errores para personalizar el siguiente plan.",
      start: at(now, days, 18).toISOString(),
      durationMinutes: 30,
    }));
  }

  const sessions: ReviewSession[] = [];
  top.forEach((item, ti) => {
    SPACING_DAYS.forEach((days, i) => {
      sessions.push({
        id: `rev-${stamp}-${ti}-${i}`,
        title: `MathPath: ${SESSION_LABELS[i]} – ${item.category}`,
        focusCategory: item.category,
        description: `Punto débil: ${item.category} (${item.count} ${item.count === 1 ? "error" : "errores"} registrados).\n${SESSION_TASKS[i]}`,
        // Cada patrón usa una hora distinta para que las sesiones no se encimen
        start: at(now, days, 17 + ti).toISOString(),
        durationMinutes: 30,
      });
    });
  });
  return sessions.sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
}
