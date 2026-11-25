"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { imageFileToDataUrl } from "@/lib/client-api";

interface ImageInputProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
}

export default function ImageInput({
  value,
  onChange,
  label = "Subir foto",
}: ImageInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined | null) {
    if (!file) return;
    setError(null);
    try {
      onChange(await imageFileToDataUrl(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cargar la imagen.");
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Foto del problema"
            className="max-h-40 rounded-xl border-2 border-slate-300"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Quitar imagen"
            className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-xl border-2 border-dashed border-slate-400 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
        >
          <ImagePlus className="h-4 w-4" />
          {label}
        </button>
      )}
      {error && <p className="mt-1 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}

/** Extrae una imagen pegada (Ctrl+V) de un evento de portapapeles. */
export function getPastedImage(e: React.ClipboardEvent): File | null {
  for (const item of Array.from(e.clipboardData.items)) {
    if (item.type.startsWith("image/")) return item.getAsFile();
  }
  return null;
}
