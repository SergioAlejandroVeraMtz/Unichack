import type { MathPathPersisted } from "@/types/mathpath";
import { getDeviceId, getSupabase } from "@/lib/supabase/client";

/** Descarga el estado remoto. Devuelve null si no hay Supabase, no hay datos o hay error. */
export async function pullRemote(): Promise<Partial<MathPathPersisted> | null> {
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const id = getDeviceId();
    const { data: profile, error: pErr } = await sb
      .from("profiles")
      .select("level, diagnostic_completed")
      .eq("id", id)
      .maybeSingle();
    if (pErr || !profile) return null;

    const { data: streaks } = await sb
      .from("error_streaks")
      .select("category, count, last_seen, last_example")
      .eq("profile_id", id)
      .order("count", { ascending: false });

    return {
      level: (profile.level as MathPathPersisted["level"]) ?? null,
      diagnosticCompleted: Boolean(profile.diagnostic_completed),
      errorStreaks: (streaks ?? []).map((s) => ({
        category: String(s.category),
        count: Number(s.count),
        lastSeen: String(s.last_seen),
        lastExample: s.last_example ? String(s.last_example) : undefined,
      })),
    };
  } catch {
    return null;
  }
}

/** Sube el estado local. No lanza errores: si falla, localStorage sigue siendo la fuente. */
export async function pushRemote(
  state: MathPathPersisted,
  alreadySynced: Set<string>,
): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  try {
    const id = getDeviceId();
    const { error: pErr } = await sb.from("profiles").upsert({
      id,
      level: state.level,
      diagnostic_completed: state.diagnosticCompleted,
      updated_at: new Date().toISOString(),
    });
    if (pErr) return;

    if (state.errorStreaks.length > 0) {
      await sb.from("error_streaks").upsert(
        state.errorStreaks.map((e) => ({
          profile_id: id,
          category: e.category,
          count: e.count,
          last_seen: e.lastSeen,
          last_example: e.lastExample ?? null,
        })),
        { onConflict: "profile_id,category" },
      );
    } else {
      await sb.from("error_streaks").delete().eq("profile_id", id);
    }

    const fresh = state.history.filter((h) => !alreadySynced.has(h.id));
    if (fresh.length > 0) {
      const { error } = await sb.from("practice_logs").upsert(
        fresh.map((h) => ({
          id: h.id,
          profile_id: id,
          mode: h.mode,
          problem_statement: h.problemStatement,
          topic_label: h.topicLabel,
          created_at: h.date,
        })),
      );
      if (!error) fresh.forEach((h) => alreadySynced.add(h.id));
    }
  } catch {
    /* sin conexión o tablas inexistentes: se ignora */
  }
}
