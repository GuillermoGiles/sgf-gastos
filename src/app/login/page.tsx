"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase, getSessionSafe, hasStoredSession } from "@/lib/supabaseClient";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Sin sesión guardada se muestra el formulario al instante.
    if (!hasStoredSession()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsCheckingAuth(false);
      return;
    }
    getSessionSafe().then(({ session }) => {
      if (session) {
        router.replace("/");
      } else {
        setIsCheckingAuth(false);
      }
    });
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg("Credenciales incorrectas. Inténtalo de nuevo.");
        setLoading(false);
      } else if (data.user) {
        router.replace("/");
      }
    } catch (err: unknown) {
      console.error("Error en login:", err);
      setErrorMsg("Error de conexión al iniciar sesión.");
      setLoading(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4 w-full">
        <div className="text-gray-500 font-medium animate-pulse">Verificando acceso...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans w-full">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-200 p-8 shadow-xl relative overflow-hidden">
        
        {/* Adorno superior (azul corporativo) */}
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-900"></div>

        <div className="text-center mb-8 mt-2">
          <h1 className="text-2xl font-bold text-blue-950 tracking-wide">SGF</h1>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-widest mt-1">
            Gestión Multi-Empresa
          </h2>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg mb-6 text-sm text-center font-medium bg-red-50 text-red-700 border border-red-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ejemplo.com"
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 outline-none focus:border-blue-900 focus:ring-1 focus:ring-blue-900 transition-all text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-950 text-white p-3 rounded-lg font-bold border border-blue-900 hover:bg-blue-900 active:scale-[0.99] transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              "Ingresando..."
            ) : (
              "Ingresar al Sistema"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
