import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  History,
  MapPin,
  Scissors,
  Smartphone,
  Sparkles,
  ArrowRight,
  Search,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const salons = await prisma.salon.findMany({
    include: {
      _count: {
        select: {
          services: { where: { active: true } },
          staff: { where: { active: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-700 to-rose-900 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-zinc-900 block leading-none">
                BellaCita
              </span>
              <span className="text-[11px] text-zinc-500 font-medium">
                Agenda para estéticas
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/mis-citas"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-lg hover:bg-stone-100 transition"
            >
              <Search className="w-4 h-4" />
              Mis citas
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-zinc-700 hover:text-zinc-900 px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 transition"
            >
              Panel salón
            </Link>
            <Link
              href="/registro"
              className="text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 px-3.5 py-2 rounded-lg shadow-sm transition"
            >
              Registrar salón
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-rose-50/70 via-[#faf8f7] to-[#faf8f7] border-b border-stone-200/70">
          <div className="max-w-6xl mx-auto px-4 py-12 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100/80 text-rose-800 text-xs font-semibold">
                <Smartphone className="w-3.5 h-3.5" />
                Funciona en celular como app (PWA) — Sin descargas
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 leading-[1.12]">
                Toma citas online y controla tu salón{" "}
                <span className="text-rose-700">desde el celular</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 max-w-xl leading-relaxed">
                Diseñada para salones de belleza, peluquerías, barberías y
                estéticas. Tus clientes reservan en segundos y tú gestionas
                citas pendientes, confirmaciones e historial de cada cliente en
                un solo lugar.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#salones"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-semibold shadow-sm transition"
                >
                  Reservar una cita
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  href="/registro"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-zinc-800 font-semibold border border-stone-300 transition"
                >
                  Crear agenda para mi salón
                </Link>
                <Link
                  href="/mis-citas"
                  className="sm:hidden inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-stone-100 text-zinc-700 font-medium"
                >
                  <Search className="w-4 h-4" />
                  Consultar mi cita
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-zinc-600 pt-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Enlace propio para WhatsApp e Instagram
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Control de citas pendientes
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Historial por cliente
                </span>
              </div>
            </div>

            {/* Mobile Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-stone-200 shadow-xl shadow-rose-900/5 p-5 max-w-sm mx-auto">
                <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                  <div>
                    <p className="text-xs font-medium text-rose-700">
                      Vista móvil del encargado
                    </p>
                    <h3 className="font-bold text-zinc-900">
                      Agenda de hoy
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                    2 pendientes
                  </span>
                </div>

                <div className="space-y-3 py-4">
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-700">
                        10:00 AM · Corte y Cepillado
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Confirmada
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 mt-1">
                      Juliana Herrera
                    </p>
                    <p className="text-xs text-zinc-500">
                      Con Valentina Gómez · 45 min
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800">
                        11:30 AM · Manicure Semipermanente
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        Pendiente
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 mt-1">
                      Paula Andrea Silva
                    </p>
                    <div className="flex gap-2 mt-2.5">
                      <span className="flex-1 text-center text-xs font-semibold py-1.5 rounded-lg bg-emerald-600 text-white">
                        Confirmar
                      </span>
                      <span className="flex-1 text-center text-xs font-semibold py-1.5 rounded-lg bg-white border border-stone-200 text-zinc-700">
                        WhatsApp
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/login"
                  className="block w-full text-center py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition"
                >
                  Probar panel demo ahora
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Directory of Salons */}
        <section id="salones" className="max-w-6xl mx-auto px-4 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                Reservas en línea
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 mt-1">
                Salones y estéticas disponibles
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Elige un salón para ver sus servicios, disponibilidad en tiempo
                real y agendar tu cita.
              </p>
            </div>
            <Link
              href="/mis-citas"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-800"
            >
              <Search className="w-4 h-4" />
              ¿Ya reservaste? Consulta tu cita
            </Link>
          </div>

          {salons.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center">
              <p className="text-zinc-600 mb-4">
                Aún no hay salones registrados en la plataforma.
              </p>
              <Link
                href="/registro"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 text-white font-semibold"
              >
                Registrar el primer salón
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {salons.map((salon) => (
                <div
                  key={salon.id}
                  className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  <div
                    className="h-3 w-full"
                    style={{ backgroundColor: salon.accentColor || "#be185d" }}
                  />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-zinc-600 mb-2">
                          {salon.category}
                        </span>
                        <h3 className="text-lg font-bold text-zinc-900 group-hover:text-rose-700 transition">
                          {salon.name}
                        </h3>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                        <Scissors className="w-5 h-5" />
                      </div>
                    </div>

                    {salon.description && (
                      <p className="text-sm text-zinc-600 mt-2 line-clamp-2">
                        {salon.description}
                      </p>
                    )}

                    <div className="space-y-1.5 text-xs text-zinc-500 mt-4 pt-4 border-t border-stone-100">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>
                          {salon.address}, {salon.city}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>
                          Horario: {salon.openTime} – {salon.closeTime} ·{" "}
                          {salon._count.services} servicios
                        </span>
                      </p>
                    </div>

                    <div className="mt-5 pt-2">
                      <Link
                        href={`/reservar/${salon.slug}`}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold transition"
                      >
                        Agendar cita ahora
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Features Grid */}
        <section className="bg-white border-t border-stone-200 py-14">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
                Todo lo que necesita tu negocio de belleza
              </h2>
              <p className="text-sm text-zinc-600 mt-2">
                Simplifica el día a día de encargados, recepcionistas y
                estilistas.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: CalendarCheck,
                  title: "Reservas online 24/7",
                  desc: "Comparte tu enlace propio en WhatsApp o Instagram. Los horarios se bloquean automáticamente para evitar cruces.",
                },
                {
                  icon: Clock,
                  title: "Control de pendientes",
                  desc: "Visualiza de inmediato las citas por confirmar, las de hoy y las próximas. Confirma, completa o cancela en un toque.",
                },
                {
                  icon: History,
                  title: "Historial de clientes",
                  desc: "Consulta qué servicios se ha realizado cada cliente, sus notas de preferencia, frecuencia y total acumulado.",
                },
                {
                  icon: Smartphone,
                  title: "Pensado para el celular",
                  desc: "Interfaz optimizada con barra inferior táctil y soporte PWA para instalarlo en la pantalla de inicio de tu teléfono.",
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="p-5 rounded-2xl bg-[#faf8f7] border border-stone-200/80"
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-3">
                    <feat.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-zinc-900 mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-stone-100 border-t border-stone-200 py-6 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} BellaCita — Plataforma de citas para salones y estéticas</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-zinc-800">
              Acceso encargados
            </Link>
            <Link href="/registro" className="hover:text-zinc-800">
              Registrar mi negocio
            </Link>
            <Link href="/mis-citas" className="hover:text-zinc-800">
              Consultar cita
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
