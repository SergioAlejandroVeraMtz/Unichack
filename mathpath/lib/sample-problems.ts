import type { MathProblemSolution } from "@/types/mathpath";

export const SAMPLE_PROBLEMS: MathProblemSolution[] = [
  {
    id: "sample-recta",
    problemStatement:
      "Encuentra la ecuación de la recta que pasa por los puntos A(1, 3) y B(4, 9).",
    topic: "geometria-analitica",
    topicLabel: "Recta y pendiente",
    finalAnswerLatex: "y = 2x + 1",
    steps: [
      {
        id: "s1",
        title: "Ubicar los puntos",
        explanation:
          "Primero identificamos las coordenadas de los dos puntos por los que pasa la recta.",
        ruleApplied: "Lectura de coordenadas",
        latex: "A(1,3),\\quad B(4,9)",
        desmosExpressions: ["(1, 3)", "(4, 9)"],
      },
      {
        id: "s2",
        title: "Calcular la pendiente",
        explanation:
          "La pendiente es el cambio vertical entre el cambio horizontal de los dos puntos.",
        ruleApplied: "Fórmula de la pendiente",
        latex: "m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{9-3}{4-1} = \\frac{6}{3} = 2",
        desmosExpressions: ["(1, 3)", "(4, 9)", "y = 2x + 1"],
      },
      {
        id: "s3",
        title: "Usar la forma punto-pendiente",
        explanation:
          "Con la pendiente y un punto conocido, sustituimos en la forma punto-pendiente.",
        ruleApplied: "Forma punto-pendiente",
        latex: "y - y_1 = m(x - x_1) \\Rightarrow y - 3 = 2(x - 1)",
        desmosExpressions: ["(1, 3)", "y - 3 = 2(x - 1)"],
      },
      {
        id: "s4",
        title: "Despejar y",
        explanation:
          "Distribuimos el 2 y sumamos 3 en ambos lados para obtener la forma pendiente-ordenada.",
        ruleApplied: "Propiedad distributiva y despeje",
        latex: "y = 2x - 2 + 3 \\Rightarrow y = 2x + 1",
        desmosExpressions: ["(1, 3)", "(4, 9)", "y = 2x + 1", "(0, 1)"],
      },
    ],
  },
  {
    id: "sample-parabola",
    problemStatement:
      "Encuentra el vértice de la parábola y = x² − 4x + 3 y grafícala.",
    topic: "geometria-analitica",
    topicLabel: "Parábola y vértice",
    finalAnswerLatex: "V(2, -1)",
    steps: [
      {
        id: "s1",
        title: "Identificar coeficientes",
        explanation:
          "Comparamos con la forma general y = ax² + bx + c para leer a, b y c.",
        ruleApplied: "Forma general de la parábola",
        latex: "a = 1,\\quad b = -4,\\quad c = 3",
        desmosExpressions: ["y = x^2 - 4x + 3"],
      },
      {
        id: "s2",
        title: "Coordenada x del vértice",
        explanation:
          "La coordenada x del vértice está en el eje de simetría de la parábola.",
        ruleApplied: "x = -b / 2a",
        latex: "x_v = \\frac{-b}{2a} = \\frac{-(-4)}{2(1)} = 2",
        desmosExpressions: ["y = x^2 - 4x + 3", "x = 2"],
      },
      {
        id: "s3",
        title: "Coordenada y del vértice",
        explanation: "Sustituimos x = 2 en la función para obtener y.",
        ruleApplied: "Evaluación de la función",
        latex: "y_v = 2^2 - 4(2) + 3 = 4 - 8 + 3 = -1",
        desmosExpressions: ["y = x^2 - 4x + 3", "(2, -1)"],
      },
      {
        id: "s4",
        title: "Interceptos con el eje x",
        explanation:
          "Factorizamos para encontrar dónde la parábola corta al eje x y confirmar la gráfica.",
        ruleApplied: "Factorización de trinomios",
        latex: "x^2 - 4x + 3 = (x-1)(x-3) = 0 \\Rightarrow x = 1,\\ x = 3",
        desmosExpressions: ["y = x^2 - 4x + 3", "(2, -1)", "(1, 0)", "(3, 0)"],
      },
    ],
  },
  {
    id: "sample-cuadratica",
    problemStatement: "Resuelve la ecuación cuadrática x² − 5x + 6 = 0.",
    topic: "algebra",
    topicLabel: "Ecuación cuadrática",
    finalAnswerLatex: "x = 2,\\quad x = 3",
    steps: [
      {
        id: "s1",
        title: "Identificar la ecuación",
        explanation:
          "Es una ecuación cuadrática igualada a cero, lista para factorizar.",
        ruleApplied: "Forma estándar ax² + bx + c = 0",
        latex: "x^2 - 5x + 6 = 0",
        desmosExpressions: ["y = x^2 - 5x + 6"],
      },
      {
        id: "s2",
        title: "Buscar dos números",
        explanation:
          "Buscamos dos números que multiplicados den 6 y sumados den −5: son −2 y −3.",
        ruleApplied: "Factorización por suma y producto",
        latex: "(-2)(-3) = 6,\\quad (-2) + (-3) = -5",
        desmosExpressions: ["y = x^2 - 5x + 6"],
      },
      {
        id: "s3",
        title: "Factorizar",
        explanation: "Escribimos el trinomio como producto de dos binomios.",
        ruleApplied: "Trinomio de la forma x² + bx + c",
        latex: "(x - 2)(x - 3) = 0",
        desmosExpressions: ["y = (x - 2)(x - 3)"],
      },
      {
        id: "s4",
        title: "Igualar cada factor a cero",
        explanation:
          "Un producto es cero solo si alguno de sus factores es cero.",
        ruleApplied: "Propiedad del producto cero",
        latex: "x - 2 = 0 \\Rightarrow x = 2,\\qquad x - 3 = 0 \\Rightarrow x = 3",
        desmosExpressions: ["y = (x - 2)(x - 3)", "(2, 0)", "(3, 0)"],
      },
    ],
  },
];
