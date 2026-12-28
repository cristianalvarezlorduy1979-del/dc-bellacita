"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  Sparkles,
  User,
} from "lucide-react";
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDateFull,
  formatTime,
  toDateInputValue,
} from "@/lib/format";

interface SalonInfo {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  phone: string;
  whatsapp: string | null;
  address: string;
  city: string;
  accentColor: string;
  openTime: string;
  closeTime: string;
  workingDays: string;
}

interface ServiceItem {
  id: string;
  name: string;
  category: string;
  description: string | null;
  durationMin: number;
  price: number;
}

interface StaffItem {
  id: string;
  name: string;
  specialty: string;
}

interface SlotItem {
  time: string;
  iso: string;
  available: boolean;
}

interface ConfirmedBooking {
  code: string;
  startTime: string;
  priceAtBooking: number;
  service: { name: string; durationMin: number };
  staff: { name: string } | null;
  client: { name: string; phone: string };
}

export function BookingFlow({
  salon,
  services,
  staff,
}: {
  salon: SalonInfo;
  services: ServiceItem[];
  staff: StaffItem[];
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedStaffId, setSelectedStaffId] = useState<string>(""); // "" = cualquiera
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateInputValue(new Date()));
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotsClosed, setSlotsClosed] = useState(false);
  const [slotsReason, setSlotsReason] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const selectedStaff = useMemo(
    () => staff.find((s) => s.id === selectedStaffId) || null,
    [staff, selectedStaffId]
  );

  // Quick next 10 days selector
  const quickDates = useMemo(() => {
    const arr: { value: string; weekday: string; day: number; month: string }[] = [];
    const today = new Date();
    for (let i = 0; i < 10; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      arr.push({
        value: toDateInputValue(d),
        weekday:
          i === 0
            ? "Hoy"
            : i === 1
            ? "Mañ"
            : new Intl.DateTimeFormat("es-ES", { weekday: "short" })
                .format(d)
                .replace(".", ""),
        day: d.getDate(),
        month: new Intl.DateTimeFormat("es-ES", { month: "short" })
          .format(d)
          .replace(".", ""),
      });
    }
    return arr;
  }, []);

  // Load slots whenever date, service or staff changes on step 3
  useEffect(() => {
    if (!selectedServiceId || !selectedDate) return;
    let active = true;
    setLoadingSlots(true);
    setSelectedTime("");

    const params = new URLSearchParams({
      date: selectedDate,
      serviceId: selectedServiceId,
    });
    if (selectedStaffId) params.set("staffId", selectedStaffId);

    fetch(`/api/public/salons/${salon.slug}/availability?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSlots(data.slots || []);
        setSlotsClosed(Boolean(data.closed));
        setSlotsReason(data.reason || null);
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [salon.slug, selectedDate, selectedServiceId, selectedStaffId]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedServiceId || !selectedDate || !selectedTime) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/salons/${salon.slug}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          staffId: selectedStaffId || null,
          date: selectedDate,
          time: selectedTime,
          clientName,
          clientPhone,
          clientEmail,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No se pudo confirmar tu cita.");
      } else {
        setConfirmed(data.appointment);
      }
    } catch {
      setError("Error de red. Por favor intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  const availableSlots = slots.filter((s) => s.available);

  if (confirmed) {
    const waNumber = salon.whatsapp || salon.phone;
    const waMsg = `Hola ${salon.name}, acabo de agendar una cita en BellaCita.\nCódigo: ${confirmed.code}\nServicio: ${confirmed.service.name}\nFecha: ${formatDateFull(confirmed.startTime)} a las ${formatTime(confirmed.startTime)}\nNombre: ${confirmed.client.name}`;

    return (
      <div className="min-h-screen bg-[#faf8f7] py-8 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
          <div
            className="p-6 text-white text-center"
            style={{ backgroundColor: salon.accentColor || "#be185d" }}
          >
            <div className="w-14 h-14 rounded-full bg-white/20 mx-auto flex items-center justify-center mb-3">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold">¡Cita solicitada!</h1>
            <p className="text-sm text-white/90 mt-1">
              El encargado de {salon.name} ya la ve en su celular.
            </p>
          </div>

          <div className="p-6 space-y-5">
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-zinc-500 font-semibold">
                Código de reserva
              </p>
              <p className="text-2xl font-mono font-extrabold text-zinc-900 mt-1">
                {confirmed.code}
              </p>
              <span className="inline-block mt-2 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Estado: Pendiente de confirmación
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-stone-100">
                <span className="text-zinc-500">Servicio</span>
                <span className="font-semibold text-zinc-900 text-right">
                  {confirmed.service.name} ({confirmed.service.durationMin} min)
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-stone-100">
                <span className="text-zinc-500">Fecha y hora</span>
                <span className="font-semibold text-zinc-900 text-right capitalize">
                  {formatDateFull(confirmed.startTime)} ·{" "}
                  {formatTime(confirmed.startTime)}
                </span>
              </div>
              {confirmed.staff && (
                <div className="flex justify-between py-2 border-b border-stone-100">
                  <span className="text-zinc-500">Especialista</span>
                  <span className="font-semibold text-zinc-900">
                    {confirmed.staff.name}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-stone-100">
                <span className="text-zinc-500">Valor estimado</span>
                <span className="font-bold text-rose-700">
                  {formatCurrency(confirmed.priceAtBooking)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-zinc-500">Dirección</span>
                <span className="font-medium text-zinc-800 text-right">
                  {salon.address}, {salon.city}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={buildWhatsAppLink(waNumber, waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar comprobante por WhatsApp
              </a>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/mis-citas"
                  className="text-center py-2.5 px-3 rounded-xl border border-stone-300 text-zinc-700 hover:bg-stone-50 text-xs font-semibold transition"
                >
                  Ver estado de cita
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmed(null);
                    setStep(1);
                    setSelectedServiceId("");
                    setSelectedTime("");
                  }}
                  className="text-center py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-zinc-800 text-xs font-semibold transition"
                >
                  Agendar otra cita
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f7] pb-16">
      {/* Salon Banner */}
      <header
        className="text-white"
        style={{ backgroundColor: salon.accentColor || "#be185d" }}
      >
        <div className="max-w-3xl mx-auto px-4 pt-4 pb-7">
          <div className="flex items-center justify-between mb-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Salones
            </Link>
            <Link
              href="/mis-citas"
              className="text-xs font-medium bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition"
            >
              Consultar mi cita
            </Link>
          </div>

          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider bg-black/20 px-2.5 py-0.5 rounded-full">
            {salon.category}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            {salon.name}
          </h1>
          {salon.description && (
            <p className="text-sm text-white/90 mt-1.5 max-w-2xl">
              {salon.description}
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/90 mt-4">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {salon.address}, {salon.city}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {salon.openTime} – {salon.closeTime}
            </span>
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {salon.phone}
            </span>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="max-w-3xl mx-auto px-4 -mt-4">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-3 grid grid-cols-4 gap-2 text-center">
          {[
            { num: 1, label: "Servicio" },
            { num: 2, label: "Especialista" },
            { num: 3, label: "Fecha y hora" },
            { num: 4, label: "Tus datos" },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                disabled={s.num > step}
                onClick={() => s.num < step && setStep(s.num as 1 | 2 | 3 | 4)}
                className={`py-2 px-1 rounded-xl text-xs font-semibold transition ${
                  active
                    ? "bg-rose-700 text-white shadow-sm"
                    : done
                    ? "bg-rose-50 text-rose-800 hover:bg-rose-100"
                    : "text-zinc-400 cursor-default"
                }`}
              >
                <span className="block sm:inline sm:mr-1">{s.num}.</span>
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 mt-5">
        {/* Step 1: Select Service */}
        {step === 1 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-zinc-900">
              1. Elige el servicio que deseas
            </h2>
            {services.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-zinc-600">
                Este salón aún no tiene servicios publicados.
              </div>
            ) : (
              <div className="space-y-2.5">
                {services.map((service) => {
                  const isSelected = service.id === selectedServiceId;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(service.id);
                        setStep(2);
                      }}
                      className={`w-full text-left bg-white rounded-2xl border p-4 transition flex items-center justify-between gap-4 ${
                        isSelected
                          ? "border-rose-600 ring-2 ring-rose-100"
                          : "border-stone-200 hover:border-rose-300"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wide">
                          {service.category}
                        </span>
                        <h3 className="font-bold text-zinc-900 text-base">
                          {service.name}
                        </h3>
                        {service.description && (
                          <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">
                            {service.description}
                          </p>
                        )}
                        <p className="text-xs text-zinc-500 mt-1.5 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {service.durationMin} minutos
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-extrabold text-zinc-900">
                          {formatCurrency(service.price)}
                        </p>
                        <span className="inline-block mt-1.5 text-xs font-semibold text-rose-700">
                          Elegir →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Step 2: Select Staff */}
        {step === 2 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900">
                2. ¿Con quién prefieres atenderte?
              </h2>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
              >
                ← Cambiar servicio
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedStaffId("");
                  setStep(3);
                }}
                className={`text-left bg-white rounded-2xl border p-4 transition flex items-center gap-3.5 ${
                  selectedStaffId === ""
                    ? "border-rose-600 ring-2 ring-rose-100"
                    : "border-stone-200 hover:border-rose-300"
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-zinc-900">
                    Cualquier especialista disponible
                  </p>
                  <p className="text-xs text-zinc-500">
                    Muestra la mayor cantidad de horarios libres
                  </p>
                </div>
              </button>

              {staff.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSelectedStaffId(st.id);
                    setStep(3);
                  }}
                  className={`text-left bg-white rounded-2xl border p-4 transition flex items-center gap-3.5 ${
                    selectedStaffId === st.id
                      ? "border-rose-600 ring-2 ring-rose-100"
                      : "border-stone-200 hover:border-rose-300"
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-stone-100 text-zinc-700 flex items-center justify-center shrink-0 font-bold">
                    {st.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900">{st.name}</p>
                    <p className="text-xs text-zinc-500">{st.specialty}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Step 3: Select Date & Time */}
        {step === 3 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900">
                3. Elige fecha y horario
              </h2>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
              >
                ← Cambiar especialista
              </button>
            </div>

            {/* Quick Date Strip */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-zinc-600 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-rose-700" />
                  Selecciona un día
                </label>
                <input
                  type="date"
                  min={toDateInputValue(new Date())}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="text-xs border border-stone-300 rounded-lg px-2.5 py-1.5 bg-white font-medium text-zinc-700"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {quickDates.map((d) => {
                  const active = d.value === selectedDate;
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setSelectedDate(d.value)}
                      className={`shrink-0 w-16 py-2.5 rounded-xl border text-center transition ${
                        active
                          ? "bg-rose-700 border-rose-700 text-white shadow-sm"
                          : "bg-stone-50 border-stone-200 text-zinc-700 hover:border-rose-300"
                      }`}
                    >
                      <span className="block text-[11px] capitalize opacity-80">
                        {d.weekday}
                      </span>
                      <span className="block text-lg font-extrabold leading-tight">
                        {d.day}
                      </span>
                      <span className="block text-[10px] uppercase opacity-75">
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Available Times */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4">
              <p className="text-xs font-semibold text-zinc-600 mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-700" />
                Horarios disponibles
              </p>

              {loadingSlots ? (
                <div className="py-8 text-center text-sm text-zinc-500">
                  Consultando disponibilidad...
                </div>
              ) : slotsClosed ? (
                <div className="py-8 text-center text-sm text-zinc-600 bg-stone-50 rounded-xl">
                  {slotsReason || "El salón está cerrado en esta fecha."}
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="py-8 text-center text-sm text-zinc-600 bg-stone-50 rounded-xl">
                  No quedan horarios libres para esta fecha. Prueba seleccionando otro día.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => {
                        setSelectedTime(slot.time);
                        setStep(4);
                      }}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition ${
                        !slot.available
                          ? "bg-stone-100 border-stone-200 text-zinc-400 line-through cursor-not-allowed"
                          : selectedTime === slot.time
                          ? "bg-rose-700 border-rose-700 text-white"
                          : "bg-white border-stone-300 text-zinc-800 hover:border-rose-600 hover:text-rose-700"
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Step 4: Client Details */}
        {step === 4 && selectedService && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900">
                4. Confirma tus datos
              </h2>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
              >
                ← Cambiar horario
              </button>
            </div>

            {/* Summary Card */}
            <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 text-sm">
                <p className="font-bold text-zinc-900 flex items-center gap-1.5">
                  <Scissors className="w-4 h-4 text-rose-700" />
                  {selectedService.name} ({selectedService.durationMin} min)
                </p>
                <p className="text-xs text-zinc-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-rose-700" />
                  {selectedDate} a las <strong>{selectedTime}</strong>
                  {selectedStaff && (
                    <span className="ml-1 inline-flex items-center gap-1">
                      · <User className="w-3.5 h-3.5" /> {selectedStaff.name}
                    </span>
                  )}
                </p>
              </div>
              <p className="text-lg font-extrabold text-rose-800">
                {formatCurrency(selectedService.price)}
              </p>
            </div>

            <form
              onSubmit={handleConfirm}
              className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm"
            >
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. María Fernanda López"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Celular / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Ej. 310 555 1234"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Correo electrónico (opcional)
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Notas o preferencias (opcional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Retiro de esmalte previo, referencia de color, alergias..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {error && (
                <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm shadow-sm disabled:opacity-60 transition"
              >
                {submitting ? "Agendando cita..." : "Confirmar reserva"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
