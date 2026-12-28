"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import {
  AppointmentStatus,
  STATUS_META,
  buildWhatsAppLink,
  formatCurrency,
  formatDateFull,
  formatTime,
} from "@/lib/format";

interface LookupAppointment {
  id: string;
  code: string;
  startTime: string;
  status: AppointmentStatus;
  priceAtBooking: number;
  notes: string | null;
  salon: {
    name: string;
    slug: string;
    address: string;
    phone: string;
    whatsapp: string | null;
  };
  service: { name: string; durationMin: number };
  staff: { name: string } | null;
  client: { name: string; phone: string };
}

export default function MisCitasPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [appointments, setAppointments] = useState<LookupAppointment[]>([]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const res = await fetch(
        `/api/public/appointments/lookup?q=${encodeURIComponent(query.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo consultar");
        setAppointments([]);
      } else {
        setAppointments(data.appointments || []);
      }
    } catch {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f7]">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 h-15 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
          <span className="flex items-center gap-1.5 font-bold text-rose-700 text-sm">
            <Sparkles className="w-4 h-4" />
            BellaCita
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-zinc-900">
            Consultar mis citas
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Ingresa tu código de reserva (ej. <code className="bg-stone-100 px-1.5 py-0.5 rounded font-semibold">BC-2001</code>) o el número de celular con el que agendaste (ej. <code className="bg-stone-100 px-1.5 py-0.5 rounded font-semibold">3105551001</code>).
          </p>

          <form onSubmit={handleSearch} className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Código de reserva o celular..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold disabled:opacity-60 transition"
            >
              {loading ? "Buscando..." : "Buscar"}
            </button>
          </form>

          {error && (
            <p className="mt-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}
        </div>

        {searched && !loading && !error && (
          <div className="mt-6 space-y-4">
            {appointments.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
                <p className="text-zinc-700 font-medium">
                  No encontramos citas con ese dato.
                </p>
                <p className="text-sm text-zinc-500 mt-1">
                  Verifica que tu código o teléfono esté bien escrito.
                </p>
              </div>
            ) : (
              appointments.map((appt) => {
                const statusInfo = STATUS_META[appt.status] || STATUS_META.PENDING;
                const waNumber = appt.salon.whatsapp || appt.salon.phone;
                const waHref = buildWhatsAppLink(
                  waNumber,
                  `Hola ${appt.salon.name}, consulto por mi cita ${appt.code} de ${appt.service.name}.`
                );

                return (
                  <div
                    key={appt.id}
                    className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                      <div>
                        <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                          {appt.code}
                        </span>
                        <h2 className="font-bold text-zinc-900 mt-1">
                          {appt.salon.name}
                        </h2>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${statusInfo.bg} ${statusInfo.text}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                        {statusInfo.label}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 py-3 text-sm text-zinc-700">
                      <div>
                        <p className="font-semibold text-zinc-900">
                          {appt.service.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {appt.service.durationMin} min ·{" "}
                          {formatCurrency(appt.priceAtBooking)}
                        </p>
                      </div>
                      <div className="space-y-1 text-xs sm:text-sm">
                        <p className="flex items-center gap-1.5 capitalize">
                          <Calendar className="w-4 h-4 text-rose-700 shrink-0" />
                          {formatDateFull(appt.startTime)}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-rose-700 shrink-0" />
                          {formatTime(appt.startTime)}
                        </p>
                        {appt.staff && (
                          <p className="flex items-center gap-1.5">
                            <User className="w-4 h-4 text-zinc-400 shrink-0" />
                            Especialista: {appt.staff.name}
                          </p>
                        )}
                        <p className="flex items-center gap-1.5 text-zinc-500">
                          <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                          {appt.salon.address}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex flex-wrap gap-2">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Escribir al salón por WhatsApp
                      </a>
                      <Link
                        href={`/reservar/${appt.salon.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-zinc-700 transition"
                      >
                        Reservar otra cita
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </div>
  );
}
