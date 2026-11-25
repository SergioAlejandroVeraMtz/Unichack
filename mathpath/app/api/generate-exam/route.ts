import { generateObject } from "ai";
import { examSchema } from "@/lib/ai/schemas";
import {
  LEVEL_GUIDE,
  describeError,
  errorJson,
  getModel,
  hasOpenAIKey,
  MISSING_KEY_MESSAGE,
} from "@/lib/ai/model";
import type { ExamQuestion, SkillLevel } from "@/types/mathpath";

export const maxDuration = 60;

interface ExamBody {
  level?: SkillLevel;
  errorStreaks?: Array<{ category: string; count: number }>;
}

export async function POST(req: Request) {
  if (!hasOpenAIKey()) return errorJson(MISSING_KEY_MESSAGE, 500);

  let body: ExamBody;
  try {
    body = (await req.json()) as ExamBody;
  } catch {
    return errorJson("Solicitud inválida.", 400);
  }
  const level: SkillLevel = body.level ?? "intermedio";
  const weak = (body.errorStreaks ?? [])
    .slice(0, 3)
    .map((e) => `${e.category} (${e.count} errores)`)
    .join(", ");

  try {
    const { object } = await generateObject({
      model: getModel(),
      schema: examSchema,
      system: `Eres MathPath. Genera un examen corto de EXACTAMENTE 3 preguntas de álgebra y geometría analítica para estudiantes de 15+ años, en español. ${LEVEL_GUIDE[level]}
Cada pregunta debe tener una única respuesta final verificable y resolverse a mano en menos de 4 minutos. Los puntos de las 3 preguntas deben sumar 100. LaTeX puro sin delimitadores $.
Mezcla temas (al menos una de álgebra y una de geometría analítica).`,
      prompt: weak
        ? `Adapta el examen a los puntos débiles del estudiante: ${weak}. Al menos 2 preguntas deben poner a prueba esos patrones.`
        : "El estudiante aún no tiene errores registrados: cubre temas variados del nivel.",
      temperature: 0.6,
    });

    const questions: ExamQuestion[] = object.questions.map((q, i) => ({
      id: `q${i + 1}-${Date.now()}`,
      prompt: q.prompt,
      latex: q.latex || undefined,
      topic: q.topic,
      expectedAnswer: q.expectedAnswer,
      expectedSteps: q.expectedSteps,
      points: q.points,
    }));
    return Response.json({ questions });
  } catch (e) {
    return errorJson(describeError(e));
  }
}
