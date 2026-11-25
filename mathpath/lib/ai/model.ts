import { openai } from "@ai-sdk/openai";
import type { SkillLevel } from "@/types/mathpath";

export const MISSING_KEY_MESSAGE =
  "Falta configurar OPENAI_API_KEY en el servidor. Crea un archivo .env.local con OPENAI_API_KEY=tu_llave y reinicia `npm run dev`.";

export function hasOpenAIKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function getModel(withImage = false) {
  const id = withImage
    ? (process.env.OPENAI_VISION_MODEL ?? "gpt-4o")
    : (process.env.OPENAI_MODEL ?? "gpt-4o-mini");
  return openai(id);
}

export function errorJson(message: string, status = 500) {
  return Response.json({ error: message }, { status });
}

export function describeError(e: unknown): string {
  if (e instanceof Error) {
    if (/api key/i.test(e.message)) return MISSING_KEY_MESSAGE;
    return e.message;
  }
  return "Error desconocido al contactar a la IA.";
}

export const LEVEL_GUIDE: Record<SkillLevel, string> = {
  basico:
    "Nivel BÁSICO: lenguaje muy simple, pasos pequeños y explícitos, números enteros pequeños, recuerda las fórmulas antes de usarlas.",
  intermedio:
    "Nivel INTERMEDIO: lenguaje claro, pasos moderados, puedes combinar operaciones sencillas en un paso.",
  avanzado:
    "Nivel AVANZADO: lenguaje conciso y riguroso, puedes omitir aritmética trivial y usar notación formal.",
};

export const DESMOS_RULES = `Reglas para desmosExpressions (MUY IMPORTANTE, nunca deben romper el renderizado):
- Solo ecuaciones o puntos válidos en LaTeX simple de Desmos: "y = 2x + 1", "x^2 + y^2 = 25", "y = (x - 2)(x - 3)", "x = 2", "(2, 3)".
- Usa exclusivamente las variables x e y. Nada de texto, unidades, palabras, signos Unicode (usa ^2 en vez de ², "-" en vez de "−").
- Una expresión por elemento del arreglo. Máximo 6 por paso.
- Cada paso debe acumular lo relevante: si ya se graficó la recta o la parábola, mantenla en los pasos siguientes y agrega los puntos nuevos.
- Si el paso no es graficable, devuelve [].`;
