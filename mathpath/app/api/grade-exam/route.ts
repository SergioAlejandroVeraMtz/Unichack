import { generateObject } from "ai";
import { examGradeSchema } from "@/lib/ai/schemas";
import {
  describeError,
  errorJson,
  getModel,
  hasOpenAIKey,
  MISSING_KEY_MESSAGE,
} from "@/lib/ai/model";
import type { ExamQuestion } from "@/types/mathpath";

export const maxDuration = 60;

interface GradeBody {
  questions?: ExamQuestion[];
  answers?: string[];
}

export async function POST(req: Request) {
  if (!hasOpenAIKey()) return errorJson(MISSING_KEY_MESSAGE, 500);

  let body: GradeBody;
  try {
    body = (await req.json()) as GradeBody;
  } catch {
    return errorJson("Solicitud inválida.", 400);
  }
  const { questions, answers } = body;
  if (!questions?.length || !answers || answers.length !== questions.length) {
    return errorJson("Faltan preguntas o respuestas.", 400);
  }

  const block = questions
    .map(
      (q, i) => `Pregunta ${i} (${q.points} pts): ${q.prompt}${q.latex ? ` [${q.latex}]` : ""}
Respuesta esperada: ${q.expectedAnswer}
Pasos esperados: ${q.expectedSteps.join(" | ")}
Respuesta del estudiante: ${answers[i]?.trim() || "(en blanco)"}`,
    )
    .join("\n\n");

  try {
    const { object } = await generateObject({
      model: getModel(),
      schema: examGradeSchema,
      system:
        "Eres un profesor de matemáticas justo y estricto. Califica cada respuesta del estudiante en español. Otorga crédito parcial si el procedimiento es razonable pero hay un error. Una respuesta en blanco vale 0. Para cada error da una categoría corta y consistente (2-4 palabras) como 'Error de signos', 'Distribución incorrecta', 'Despeje incorrecto', 'Error en pendiente', 'Error de factorización', 'Error aritmético'. Devuelve exactamente un resultado por pregunta.",
      prompt: block,
      temperature: 0.1,
    });
    return Response.json(object);
  } catch (e) {
    return errorJson(describeError(e));
  }
}
