import type { DiagnosticQuestion, SkillLevel } from "@/types/mathpath";

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "d1",
    prompt: "Resuelve la ecuación para x.",
    latex: "3x - 7 = 11",
    options: ["x = 4", "x = 6", "x = 18", "x = -6"],
    correctIndex: 1,
    difficulty: "basico",
    topic: "Ecuaciones lineales",
    explanation:
      "Suma 7 en ambos lados: 3x = 18. Divide entre 3: x = 6.",
  },
  {
    id: "d2",
    prompt: "¿Cuál es la pendiente de la recta que pasa por A(2, 1) y B(6, 9)?",
    latex: "m = \\frac{y_2 - y_1}{x_2 - x_1}",
    options: ["1/2", "2", "4", "8"],
    correctIndex: 1,
    difficulty: "intermedio",
    topic: "Pendiente de una recta",
    explanation: "m = (9 − 1) / (6 − 2) = 8 / 4 = 2.",
  },
  {
    id: "d3",
    prompt: "¿Cuáles son las coordenadas del vértice de esta parábola?",
    latex: "y = x^2 - 6x + 5",
    options: ["(3, -4)", "(-3, -4)", "(3, 4)", "(6, 5)"],
    correctIndex: 0,
    difficulty: "avanzado",
    topic: "Vértice de la parábola",
    explanation:
      "x = −b/2a = 6/2 = 3. Luego y = 9 − 18 + 5 = −4. El vértice es (3, −4).",
  },
];

/** 0–1 aciertos → básico, 2 → intermedio, 3 → avanzado. */
export function levelFromScore(correct: number): SkillLevel {
  if (correct >= 3) return "avanzado";
  if (correct === 2) return "intermedio";
  return "basico";
}
