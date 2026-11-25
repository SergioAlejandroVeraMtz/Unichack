export type SkillLevel = "basico" | "intermedio" | "avanzado";

export type AppMode = "tutor" | "practica" | "examen" | "calendario";

export type MathTopic = "algebra" | "geometria-analitica" | "otro";

/** Un paso de la solución, sincronizable con Desmos. */
export interface MathStep {
  id: string;
  title: string;
  explanation: string;
  ruleApplied: string;
  latex: string;
  /** Expresiones válidas para Desmos: ecuaciones, puntos, etc. */
  desmosExpressions: string[];
}

/** Desglose detallado de un paso (botón "Desglozar duda"). */
export interface StepBreakdown {
  whyItWorks: string;
  commonMistake: string;
  miniExampleLatex: string;
  miniExampleExplanation: string;
}

export interface MathProblemSolution {
  id: string;
  problemStatement: string;
  topic: MathTopic;
  topicLabel: string;
  finalAnswerLatex: string;
  steps: MathStep[];
}

export interface AttemptEvaluation {
  isCorrect: boolean;
  /** Índice base 0 del paso donde falló; null si es correcto. */
  failedAtStep: number | null;
  userErrorLatex: string;
  expectedStepLatex: string;
  rootCauseExplanation: string;
  /** Categoría corta y consistente para el Streak de Errores. */
  errorCategory: string;
}

export interface ErrorStreakItem {
  category: string;
  count: number;
  lastSeen: string;
  lastExample?: string;
}

export interface DiagnosticQuestion {
  id: string;
  prompt: string;
  latex?: string;
  options: string[];
  correctIndex: number;
  difficulty: SkillLevel;
  topic: string;
  explanation: string;
}

export interface ExamQuestion {
  id: string;
  prompt: string;
  latex?: string;
  topic: string;
  expectedAnswer: string;
  expectedSteps: string[];
  points: number;
}

export interface ExamQuestionResult {
  questionId: string;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  studentAnswer: string;
  feedback: string;
  errorCategory: string | null;
  expectedAnswer: string;
}

export interface ExamResult {
  id: string;
  date: string;
  level: SkillLevel;
  /** Calificación sobre 100. */
  score: number;
  /** Calificación sobre 10. */
  gradeOutOf10: number;
  questions: ExamQuestionResult[];
}

export interface ReviewSession {
  id: string;
  title: string;
  focusCategory: string;
  description: string;
  /** ISO 8601 */
  start: string;
  durationMinutes: number;
}

export interface ProblemHistoryItem {
  id: string;
  problemStatement: string;
  topicLabel: string;
  date: string;
  mode: "tutor" | "practica" | "examen";
}

export interface MathPathPersisted {
  level: SkillLevel | null;
  diagnosticCompleted: boolean;
  errorStreaks: ErrorStreakItem[];
  history: ProblemHistoryItem[];
  reviewSessions: ReviewSession[];
  examResults: ExamResult[];
}

export const LEVEL_LABELS: Record<SkillLevel, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};
