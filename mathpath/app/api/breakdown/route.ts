import { generateObject } from "ai";
import { breakdownSchema } from "@/lib/ai/schemas";
import {
  describeError,
  errorJson,
  getModel,
  hasOpenAIKey,
  MISSING_KEY_MESSAGE,
} from "@/lib/ai/model";
import type { MathStep, StepBreakdown } from "@/types/mathpath";

export const maxDuration = 60;

interface BreakdownBody {
  problemStatement?: string;
  step?: MathStep;
}

export async function POST(req: Request) {
  if (!hasOpenAIKey()) return errorJson(MISSING_KEY_MESSAGE, 500);

  let body: BreakdownBody;
  try {
    body = (await req.json()) as BreakdownBody;
  } catch {
    return errorJson("Solicitud inválida.", 400);
  }
  if (!body.problemStatement || !body.step) {
    return errorJson("Faltan problemStatement o step.", 400);
  }

  try {
    const { object } = await generateObject({
      model: getModel(),
      schema: breakdownSchema,
      system:
        "Eres MathPath, un tutor de matemáticas paciente para estudiantes de 15+ años. Responde en español. El estudiante no entendió un paso: explica con más detalle POR QUÉ funciona, señala el error común y da un mini-ejemplo numérico distinto al del problema. LaTeX puro sin delimitadores $.",
      prompt: `Problema: ${body.problemStatement}

Paso que no entiendo:
Título: ${body.step.title}
Explicación: ${body.step.explanation}
Regla: ${body.step.ruleApplied}
Matemática: ${body.step.latex}`,
      temperature: 0.4,
    });
    const result: StepBreakdown = object;
    return Response.json(result);
  } catch (e) {
    return errorJson(describeError(e));
  }
}
