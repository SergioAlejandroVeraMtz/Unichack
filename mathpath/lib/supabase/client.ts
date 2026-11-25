import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/** Devuelve el cliente de Supabase o null si no hay variables de entorno configuradas. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    client = null;
    return client;
  }
  try {
    client = createClient(url, key, { auth: { persistSession: false } });
  } catch {
    client = null;
  }
  return client;
}

export function isSupabaseConfigured(): boolean {
  return getSupabase() !== null;
}

const DEVICE_KEY = "mathpath:device-id";

/** UUID anónimo por navegador que identifica el perfil en Supabase. */
export function getDeviceId(): string {
  try {
    let id = window.localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
