"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, getSessionSafe, hasStoredSession } from "@/lib/supabaseClient";

// Protege una pantalla: si hay sesión guardada la muestra al instante y la
// valida en segundo plano; si no hay sesión, manda al login.
export function useRequireAuth() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!hasStoredSession()) {
      router.replace("/login");
      return;
    }
    // Lectura de localStorage: sólo disponible en el cliente, tras montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);

    getSessionSafe().then(({ session, timedOut }) => {
      if (!cancelled && !session && !timedOut) router.replace("/login");
    });

    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") router.replace("/login");
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [router]);

  return ready;
}
