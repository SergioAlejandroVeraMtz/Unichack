"use client";

import MathRenderer from "@/components/MathRenderer";

/** Texto con fórmulas inline delimitadas por $...$ */
export default function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(/(\$[^$]+\$)/g).filter(Boolean);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith("$") && p.endsWith("$") && p.length > 2 ? (
          <MathRenderer key={i} latex={p.slice(1, -1)} />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}
