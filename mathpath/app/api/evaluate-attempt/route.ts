import { generateObject } from "ai";
import { evaluationSchema } from "@/lib/ai/schemas";
import {
  describeError,
  errorJson,
  getModel,
  hasOpenAIKey,
  MISSING_KEY_MESSAGE,
} from "@/lib/ai/model";
import type { AttemptEvaluation } from "@/types/mathpath";

export const maxDuration = 60;

interface EvaluateBody {
  problemStatement?: string;
  expectedSteps?: Array<{ title: string; latex: string; explanation?: string }>;
  studentAttempt?: string;
  imageBase64?: string;
}

function toDataUrl(img: string): string {
  return img.startsWith("data:") ? img : `data:image/jpeg;base64,${img}`;
}

export async function POST(req: Request) {
  if (!hasOpenAIKey()) return errorJson(MISSING_KEY_MESSAGE, 500);

  let body: EvaluateBody;
  try {
    body = (await req.json()) as EvaluateBody;
  } catch {
    return errorJson("Solicitud inválida.", 400);
  }
  const attempt = body.studentAttempt?.trim();
  const image = body.imageBase64?.trim();
  if (!body.problemStatement || (!attempt && !image)) {
    return errorJson("Escribe tu procedimiento o sube una foto.", 400);
  }

  const steps = (body.expectedSteps ?? [])
    .map((s, i) => `Paso ${i} (índice ${i}): ${s.title} → ${s.latex}`)
    .join("\n");

  const system = `Eres MathPath, un tutor de matemáticas estricto pero amable para estudiantes de 15+ años. Responde en español.
Compara el procedimiento/respuesta del estudiante con los pasos esperados. Detecta el PRIMER paso donde falla (failedAtStep, índice base 0 según la lista de pasos esperados). Si el resultado final es correcto aunque el método difiera, marca isCorrect=true.
Clasifica el patrón de error con una categoría corta y consistente (2-4 palabras) para el Streak de Errores. LaTeX puro sin delimitadores $.`;

  const textPart = `Problema: ${body.problemStatement}

Pasos esperados:
${steps || "(no se proporcionaron)"}

Intento del estudiante:
${attempt || "(ver imagen adjunta)"}`;

  try {
    const content: Array<
      { type: "text"; text: string } | { type: "image"; image: string }
    > = [{ type: "text", text: textPart }];
    if (image) content.push({ type: "image", image: toDataUrl(image) });

    const { object } = await generateObject({
      model: getModel(Boolean(image)),
      schema: evaluationSchema,
      system,
      messages: [{ role: "user", content }],
      temperature: 0.1,
    });

    const result: AttemptEvaluation = {
      ...object,
      failedAtStep: object.isCorrect ? null : object.failedAtStep,
    };
    return Response.json(result);
  } catch (e) {
    return errorJson(describeError(e));
  }
}
