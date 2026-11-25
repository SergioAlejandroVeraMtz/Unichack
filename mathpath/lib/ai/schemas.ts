import { z } from "zod";

export const skillLevelSchema = z.enum(["basico", "intermedio", "avanzado"]);

export const stepSchema = z.object({
  title: z.string().describe("Título corto del paso (máx. 6 palabras)"),
  explanation: z
    .string()
    .describe("Explicación clara en español de qué se hace en este paso y por qué"),
  ruleApplied: z
    .string()
    .describe("Nombre de la regla, propiedad o fórmula aplicada"),
  latex: z
    .string()
    .describe(
      "LaTeX puro del estado matemático de este paso, sin delimitadores $ ni \\( \\)",
    ),
  desmosExpressions: z
    .array(z.string())
    .describe(
      "Expresiones graficables en Desmos para este paso: ecuaciones como 'y = 2x + 1' o 'x^2 + y^2 = 25', y puntos como '(2, 3)'. Solo variables x e y. Sin texto, sin unidades, sin \\text. Puede ser [] si el paso no es graficable.",
    ),
});

export const solutionSchema = z.object({
  problemStatement: z
    .string()
    .describe("Enunciado limpio del problema, en español, usando LaTeX con $...$ solo si es necesario"),
  topic: z.enum(["algebra", "geometria-analitica", "otro"]),
  topicLabel: z
    .string()
    .describe("Etiqueta corta del tema, p. ej. 'Recta y pendiente'"),
  finalAnswerLatex: z.string().describe("Respuesta final en LaTeX puro"),
  steps: z.array(stepSchema).min(2).max(8),
});

export const breakdownSchema = z.object({
  whyItWorks: z
    .string()
    .describe("Explicación detallada y didáctica de por qué funciona este paso"),
  commonMistake: z
    .string()
    .describe("Error común que cometen los estudiantes en este paso"),
  miniExampleLatex: z
    .string()
    .describe("Mini-ejemplo numérico distinto, en LaTeX puro sin delimitadores"),
  miniExampleExplanation: z
    .string()
    .describe("Breve explicación en español del mini-ejemplo"),
});

export const evaluationSchema = z.object({
  isCorrect: z.boolean(),
  failedAtStep: z
    .number()
    .int()
    .nullable()
    .describe(
      "Índice base 0 del paso esperado donde el alumno falló por primera vez; null si es correcto",
    ),
  userErrorLatex: z
    .string()
    .describe("LaTeX puro de lo que escribió el alumno en el punto del error; '' si es correcto"),
  expectedStepLatex: z
    .string()
    .describe("LaTeX puro de lo que se esperaba en ese paso; '' si es correcto"),
  rootCauseExplanation: z
    .string()
    .describe("Explicación en español de la causa raíz del error y cómo corregirlo, o felicitación breve si es correcto"),
  errorCategory: z
    .string()
    .describe(
      "Categoría corta y consistente (2-4 palabras) del patrón de error. Reutiliza nombres estándar como 'Error de signos', 'Distribución incorrecta', 'Despeje incorrecto', 'Error en pendiente', 'Error en fórmula del vértice', 'Error de factorización', 'Error aritmético'. Usa 'Sin error' si es correcto.",
    ),
});

export const examQuestionSchema = z.object({
  prompt: z.string().describe("Enunciado de la pregunta en español"),
  latex: z
    .string()
    .describe("LaTeX puro opcional con la expresión principal; '' si no aplica"),
  topic: z.string().describe("Tema corto, p. ej. 'Ecuación de la recta'"),
  expectedAnswer: z.string().describe("Respuesta final esperada en texto/LaTeX"),
  expectedSteps: z
    .array(z.string())
    .min(2)
    .max(6)
    .describe("Pasos esperados de la solución, uno por elemento"),
  points: z.number().int().min(1).max(100),
});

export const examSchema = z.object({
  questions: z.array(examQuestionSchema).length(3),
});

export const examGradeSchema = z.object({
  results: z.array(
    z.object({
      questionIndex: z.number().int().describe("Índice base 0 de la pregunta"),
      scoreFraction: z
        .number()
        .min(0)
        .max(1)
        .describe("Fracción del puntaje obtenida (0 a 1); permite crédito parcial"),
      isCorrect: z.boolean(),
      feedback: z
        .string()
        .describe("Retroalimentación en español: qué estuvo bien y en qué falló"),
      errorCategory: z
        .string()
        .nullable()
        .describe("Categoría corta y consistente del error; null si no hubo error"),
    }),
  ),
});
