import { createClient, isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Único cliente principal para autenticación y base de datos.
// Se reemplaza el lock por defecto (navigator.locks) porque en Safari/iOS,
// sobre todo con la app instalada en la pantalla de inicio, el lock puede
// quedar tomado al suspender/reanudar la app y getSession() nunca resuelve.
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    lock: async <R>(_name: string, _acquireTimeout: number, fn: () => Promise<R>) => fn(),
  },
});

export type SessionCheck = { session: Session | null; timedOut: boolean };

// Obtiene la sesión sin quedar colgado. Si tarda más de `timeoutMs` devuelve
// timedOut = true, para que la UI no expulse al usuario sólo por mala conexión.
export const getSessionSafe = async (timeoutMs = 8000): Promise<SessionCheck> => {
  try {
    const result = await Promise.race([
      supabase.auth.getSession(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
    if (!result) return { session: null, timedOut: true };
    if (result.error) {
      // Sin conexión: no se sabe si la sesión es válida, no expulsar al usuario.
      if (isAuthRetryableFetchError(result.error)) return { session: null, timedOut: true };
      console.error("Error al obtener la sesión:", result.error);
      return { session: null, timedOut: false };
    }
    return { session: result.data.session, timedOut: false };
  } catch (err) {
    console.error("Error al obtener la sesión:", err);
    return { session: null, timedOut: true };
  }
};

// Lectura instantánea (sin red) de si hay una sesión guardada en el dispositivo.
export const hasStoredSession = (): boolean => {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("sb-") && key.endsWith("-auth-token") && localStorage.getItem(key)) {
        return true;
      }
    }
  } catch {
    // localStorage no disponible
  }
  return false;
};

// Mantenemos la función por compatibilidad, pero siempre devuelve el mismo cliente
export const createClientForCompany = (empresaId: string) => {
  return supabase;
};
