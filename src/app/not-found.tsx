import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#faf8f7] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900">
          Página o salón no encontrado
        </h1>
        <p className="text-sm text-zinc-600">
          Verifica el enlace de reservas o vuelve al directorio de salones
          disponibles.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
