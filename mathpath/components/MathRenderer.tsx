"use client";

import "katex/dist/katex.min.css";
import { useMemo } from "react";
import katex from "katex";

interface MathRendererProps {
  latex: string;
  block?: boolean;
  className?: string;
}

/** Renderiza LaTeX con KaTeX; si falla el parseo muestra el texto plano. */
export default function MathRenderer({
  latex,
  block = false,
  className = "",
}: MathRendererProps) {
  const html = useMemo(() => {
    if (!latex) return null;
    try {
      return katex.renderToString(latex, {
        displayMode: block,
        throwOnError: true,
        strict: "ignore",
        output: "html",
      });
    } catch {
      return null;
    }
  }, [latex, block]);

  if (!latex) return null;

  if (html === null) {
    return (
      <code
        className={`rounded bg-amber-50 px-1.5 py-0.5 font-mono text-sm text-amber-900 ${className}`}
        title="No se pudo renderizar la fórmula"
      >
        {latex}
      </code>
    );
  }

  return (
    <span
      className={`${block ? "block overflow-x-auto py-1" : "inline"} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
