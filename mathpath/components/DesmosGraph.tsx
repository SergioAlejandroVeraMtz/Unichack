"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Llave de demostración pública de Desmos (solo desarrollo). Para producción
// define NEXT_PUBLIC_DESMOS_API_KEY con tu propia llave.
const DEMO_KEY = "dcb31709b452b1cf9dc26972add0fda6";
const DESMOS_SRC = (key: string) =>
  `https://www.desmos.com/api/v1.9/calculator.js?apiKey=${key}`;

let desmosPromise: Promise<any> | null = null;

/** Carga el script de Desmos una sola vez (idempotente). */
function loadDesmos(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  const w = window as any;
  if (w.Desmos) return Promise.resolve(w.Desmos);
  if (desmosPromise) return desmosPromise;

  desmosPromise = new Promise((resolve, reject) => {
    const key = process.env.NEXT_PUBLIC_DESMOS_API_KEY || DEMO_KEY;
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-desmos-api]",
    );
    const script = existing ?? document.createElement("script");
    const onLoad = () =>
      w.Desmos ? resolve(w.Desmos) : reject(new Error("Desmos no disponible"));
    const onError = () => {
      desmosPromise = null;
      script.remove();
      reject(new Error("No se pudo cargar Desmos"));
    };
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    if (!existing) {
      script.src = DESMOS_SRC(key);
      script.async = true;
      script.dataset.desmosApi = "true";
      document.head.appendChild(script);
    }
  });
  return desmosPromise;
}

/** Normaliza una expresión para Desmos y descarta las que no sean graficables. */
export function sanitizeDesmosExpression(raw: string): string | null {
  if (typeof raw !== "string") return null;
  let e = raw.trim();
  if (!e) return null;
  e = e
    .replace(/[−–—]/g, "-")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/[×·]/g, "\\cdot ")
    .replace(/\*/g, "\\cdot ")
    .replace(/\$/g, "")
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\s+/g, " ");
  // Rechaza texto con palabras (no es matemática graficable)
  if (/[a-zA-Z]{4,}/.test(e.replace(/\\[a-zA-Z]+/g, ""))) return null;
  // Paréntesis balanceados
  let depth = 0;
  for (const ch of e) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth < 0) return null;
  }
  if (depth !== 0) return null;
  // No más de un signo "=" (una ecuación) ni desigualdades mezcladas
  if ((e.match(/=/g) ?? []).length > 1) return null;
  return e;
}

interface DesmosGraphProps {
  expressions: string[];
  className?: string;
}

export default function DesmosGraph({
  expressions,
  className = "",
}: DesmosGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<any>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [calcReady, setCalcReady] = useState(false);

  // Inicializa la calculadora una sola vez
  useEffect(() => {
    let cancelled = false;
    loadDesmos()
      .then((Desmos) => {
        if (cancelled || !containerRef.current) return;
        if (!calcRef.current) {
          calcRef.current = Desmos.GraphingCalculator(containerRef.current, {
            expressions: false,
            settingsMenu: false,
            zoomButtons: true,
            keypad: false,
            lockViewport: false,
            border: false,
          });
        }
        setStatus("ready");
        setCalcReady(true);
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      if (calcRef.current) {
        try {
          calcRef.current.destroy();
        } catch {
          /* noop */
        }
        calcRef.current = null;
      }
    };
  }, []);

  // Actualiza las expresiones cuando cambia el paso activo
  const key = JSON.stringify(expressions);
  useEffect(() => {
    const calc = calcRef.current;
    if (!calc || !calcReady) return;
    try {
      calc.setBlank();
      const list: string[] = JSON.parse(key);
      let added = 0;
      list.forEach((raw, i) => {
        const latex = sanitizeDesmosExpression(raw);
        if (!latex) return;
        try {
          calc.setExpression({ id: `expr-${i}`, latex });
          added++;
        } catch {
          /* ignora expresiones individuales inválidas */
        }
      });
      if (added === 0) {
        calc.setMathBounds({ left: -10, right: 10, bottom: -10, top: 10 });
      }
    } catch {
      /* nunca romper el renderizado */
    }
  }, [key, calcReady]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-slate-300 bg-white ${className}`}
    >
      <div ref={containerRef} className="h-full min-h-[320px] w-full" />
      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 text-slate-700">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-sm font-medium">Cargando gráfica…</span>
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 p-6 text-center text-slate-700">
          <TriangleAlert className="h-7 w-7 text-amber-600" />
          <p className="text-sm font-semibold">No se pudo cargar Desmos</p>
          <p className="max-w-xs text-xs">
            Revisa tu conexión a internet. Las expresiones del paso actual:
          </p>
          <ul className="max-w-xs space-y-1 font-mono text-xs">
            {expressions.map((e, i) => (
              <li key={i} className="rounded bg-white px-2 py-1 shadow-sm">
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
