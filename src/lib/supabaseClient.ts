import { createClient, type Session } from "@supabase/supabase-js";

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

// Obtiene la sesión sin quedar colgado: si tarda más de `timeoutMs` o falla,
// devuelve null para que la UI pueda redirigir al login en lugar de quedar cargando.
export const getSessionSafe = async (timeoutMs = 8000): Promise<Session | null> => {
  try {
    const result = await Promise.race([
      supabase.auth.getSession(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
    if (!result) {
      console.warn("getSession superó el tiempo de espera");
      return null;
    }
    if (result.error) {
      console.error("Error al obtener la sesión:", result.error);
      return null;
    }
    return result.data.session;
  } catch (err) {
    console.error("Error al obtener la sesión:", err);
    return null;
  }
};

// Mantenemos la función por compatibilidad, pero siempre devuelve el mismo cliente
export const createClientForCompany = (empresaId: string) => {
  return supabase;
};
