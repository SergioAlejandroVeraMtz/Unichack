import type { ReviewSession } from "@/types/mathpath";

const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha local "flotante" YYYYMMDDTHHMMSS (sin zona, se interpreta en la zona del usuario). */
function toFloating(d: Date): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

/** Fecha UTC YYYYMMDDTHHMMSSZ para DTSTAMP. */
function toUtc(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

/** Escapa texto según RFC 5545 §3.3.11. */
function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Pliega líneas a 75 octetos máximo (RFC 5545 §3.1). */
function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let currentBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = encoder.encode(ch).length;
    if (currentBytes + b > limit) {
      parts.push(current);
      current = "";
      currentBytes = 0;
      limit = 74; // la línea de continuación empieza con un espacio
    }
    current += ch;
    currentBytes += b;
  }
  if (current) parts.push(current);
  return parts.join("\r\n ");
}

export function sessionEnd(s: ReviewSession): Date {
  return new Date(new Date(s.start).getTime() + s.durationMinutes * 60000);
}

/** Genera el contenido de un archivo .ics válido (RFC 5545). */
export function generateIcs(sessions: ReviewSession[]): string {
  const now = new Date();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MathPath//Calendario de Repaso//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:MathPath - Repaso",
  ];
  for (const s of sessions) {
    const start = new Date(s.start);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${s.id}@mathpath.app`,
      `DTSTAMP:${toUtc(now)}`,
      `DTSTART:${toFloating(start)}`,
      `DTEND:${toFloating(sessionEnd(s))}`,
      `SUMMARY:${escapeText(s.title)}`,
      `DESCRIPTION:${escapeText(s.description)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(s.title)}`,
      "TRIGGER:-PT10M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Descarga el .ics en el navegador. */
export function downloadIcs(
  sessions: ReviewSession[],
  filename = "mathpath-repaso.ics",
): void {
  const blob = new Blob([generateIcs(sessions)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Enlace rápido para crear el evento en Google Calendar. */
export function googleCalendarLink(s: ReviewSession): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: s.title,
    dates: `${toFloating(new Date(s.start))}/${toFloating(sessionEnd(s))}`,
    details: s.description,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
