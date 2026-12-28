"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitLogin(loginEmail: string, loginPassword: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo iniciar sesión");
      } else {
        router.push("/panel");
        router.refresh();
      }
    } catch {
      setError("Error de conexión.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  return (
    <div className="min-h-screen bg-[#faf8f7] flex flex-col justify-center py-8 px-4">
      <div className="max-w-md w-full mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">
                Acceso para salones
              </h1>
              <p className="text-xs text-zinc-500">
                Gestiona tu agenda e historial desde el celular
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@tusalon.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm transition disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Ingresar al panel"}
            </button>
          </form>

          {/* Demo Accounts Helper */}
          <div className="mt-6 pt-5 border-t border-stone-100">
            <p className="text-xs font-semibold text-zinc-500 mb-2.5">
              Acceso rápido con cuentas demo (clave: demo1234):
            </p>
            <div className="grid gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => submitLogin("admin@auraestetica.com", "demo1234")}
                className="w-full text-left px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 transition"
              >
                <p className="text-xs font-bold text-rose-900">
                  Aura Estética & Salón (Bogotá)
                </p>
                <p className="text-[11px] text-rose-700">
                  admin@auraestetica.com · 10 citas y 4 clientes de ejemplo
                </p>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => submitLogin("admin@urbanobarber.com", "demo1234")}
                className="w-full text-left px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 transition"
              >
                <p className="text-xs font-bold text-teal-900">
                  Urbano Barber & Peluquería (Medellín)
                </p>
                <p className="text-[11px] text-teal-700">
                  admin@urbanobarber.com · Barbería y peluquería
                </p>
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-zinc-600 mt-5">
            ¿Aún no registras tu salón?{" "}
            <Link
              href="/registro"
              className="font-semibold text-rose-700 hover:underline"
            >
              Crear cuenta gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
