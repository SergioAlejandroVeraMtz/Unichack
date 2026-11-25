import { generateObject } from "ai";
import { solutionSchema } from "@/lib/ai/schemas";
import {
  DESMOS_RULES,
  LEVEL_GUIDE,
  describeError,
  errorJson,
  getModel,
  hasOpenAIKey,
  MISSING_KEY_MESSAGE,
} from "@/lib/ai/model";
import type { MathProblemSolution, SkillLevel } from "@/types/mathpath";

export const maxDuration = 60;

interface SolveBody {
  promptText?: string;
  imageBase64?: string;
  level?: SkillLevel;
  /** Si no hay problema, genera uno nuevo enfocado en esta categoría de error. */
  focusCategory?: string;
}

function toDataUrl(img: string): string {
  return img.startsWith("data:") ? img : `data:image/jpeg;base64,${img}`;
}

export async function POST(req: Request) {
  if (!hasOpenAIKey()) return errorJson(MISSING_KEY_MESSAGE, 500);

  let body: SolveBody;
  try {
    body = (await req.json()) as SolveBody;
  } catch {
    return errorJson("Solicitud inválida.", 400);
  }

  const promptText = body.promptText?.trim();
  const imageBase64 = body.imageBase64?.trim();
  const focus = body.focusCategory?.trim();
  const level: SkillLevel = body.level ?? "intermedio";

  if (!promptText && !imageBase64 && !focus) {
    return errorJson("Escribe un problema o sube una foto.", 400);
  }

  const system = `Eres MathPath, un tutor adaptativo de matemáticas para estudiantes de 15+ años, especializado en álgebra y geometría analítica. Responde SIEMPRE en español.
${LEVEL_GUIDE[level]}
Resuelve el problema paso a paso (entre 3 y 7 pasos). Cada paso incluye título, explicación, regla aplicada, LaTeX puro del estado matemático (sin delimitadores $) y desmosExpressions.
${DESMOS_RULES}
Si la imagen contiene varios problemas, resuelve solo el primero. Si la entrada no es un problema matemático, genera igualmente un problema relacionado del tema más cercano de álgebra o geometría analítica.`;

  const userInstruction = focus && !promptText && !imageBase64
    ? `Inventa UN ejercicio nuevo y original (no copies ejemplos típicos) que practique específicamente este punto débil del estudiante: "${focus}". Luego resuélvelo paso a paso. El enunciado debe poder resolverse a mano en menos de 5 minutos.`
    : promptText
      ? `Problema del estudiante:\n${promptText}`
      : "Extrae el problema de la imagen adjunta y resuélvelo paso a paso. Transcribe el enunciado limpio en problemStatement.";

  try {
    const content: Array<
      { type: "text"; text: string } | { type: "image"; image: string }
    > = [{ type: "text", text: userInstruction }];
    if (imageBase64) {
      content.push({ type: "image", image: toDataUrl(imageBase64) });
    }

    const { object } = await generateObject({
      model: getModel(Boolean(imageBase64)),
      schema: solutionSchema,
      system,
      messages: [{ role: "user", content }],
      temperature: 0.3,
    });

    const solution: MathProblemSolution = {
      id: `sol-${Date.now()}`,
      problemStatement: object.problemStatement,
      topic: object.topic,
      topicLabel: object.topicLabel,
      finalAnswerLatex: object.finalAnswerLatex,
      steps: object.steps.map((s, i) => ({ ...s, id: `s${i + 1}` })),
    };
    return Response.json(solution);
  } catch (e) {
    return errorJson(describeError(e));
  }
}
