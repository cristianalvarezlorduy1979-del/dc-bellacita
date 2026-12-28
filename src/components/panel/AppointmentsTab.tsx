"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  History,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Search,
  StickyNote,
  User,
  X,
  XCircle,
} from "lucide-react";
import {
  AppointmentStatus,
  STATUS_META,
  buildWhatsAppLink,
  formatCurrency,
  formatDateShort,
  formatTime,
  toDateInputValue,
} from "@/lib/format";
import {
  PanelAppointment,
  PanelSalon,
  PanelService,
  PanelStaff,
} from "./types";

interface Stats {
  todayCount: number;
  pendingCount: number;
  confirmedTodayCount: number;
  completedMonthCount: number;
}

export function AppointmentsTab({
  salon,
  services,
  staff,
  onOpenClientHistory,
  onPendingCountChange,
}: {
  salon: PanelSalon;
  services: PanelService[];
  staff: PanelStaff[];
  onOpenClientHistory: (clientId: string) => void;
  onPendingCountChange?: (count: number) => void;
}) {
  const [view, setView] = useState<"today" | "pending" | "upcoming" | "date" | "all">("today");
  const [dateFilter, setDateFilter] = useState<string>(() => toDateInputValue(new Date()));
  const [search, setSearch] = useState("");
  const [appointments, setAppointments] = useState<PanelAppointment[]>([]);
  const [stats, setStats] = useState<Stats>({
    todayCount: 0,
    pendingCount: 0,
    confirmedTodayCount: 0,
    completedMonthCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Notes modal
  const [editingNoteAppt, setEditingNoteAppt] = useState<PanelAppointment | null>(null);
  const [internalNotesDraft, setInternalNotesDraft] = useState("");

  // New appointment modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newForm, setNewForm] = useState({
    clientName: "",
    clientPhone: "",
    clientEmail: "",
    serviceId: "",
    staffId: "",
    date: toDateInputValue(new Date()),
    time: "10:00",
    status: "CONFIRMED" as "CONFIRMED" | "PENDING",
    notes: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ view });
      if (view === "date") params.set("date", dateFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/panel/appointments?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
        if (data.stats) {
          setStats(data.stats);
          onPendingCountChange?.(data.stats.pendingCount);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [view, dateFilter, search, onPendingCountChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAppointments();
    }, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchAppointments, search]);

  async function updateStatus(id: string, status: AppointmentStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/panel/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchAppointments();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function saveInternalNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!editingNoteAppt) return;
    setUpdatingId(editingNoteAppt.id);
    try {
      const res = await fetch(`/api/panel/appointments/${editingNoteAppt.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internalNotes: internalNotesDraft }),
      });
      if (res.ok) {
        setEditingNoteAppt(null);
        await fetchAppointments();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/panel/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newForm,
          staffId: newForm.staffId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "No se pudo agendar la cita");
      } else {
        setShowNewModal(false);
        setNewForm({
          clientName: "",
          clientPhone: "",
          clientEmail: "",
          serviceId: services.find((s) => s.active)?.id || "",
          staffId: "",
          date: toDateInputValue(new Date()),
          time: "10:00",
          status: "CONFIRMED",
          notes: "",
        });
        await fetchAppointments();
      }
    } catch {
      setCreateError("Error de red");
    } finally {
      setCreating(false);
    }
  }

  const activeServices = services.filter((s) => s.active);
  const activeStaff = staff.filter((s) => s.active);

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setView("today")}
          className={`text-left p-3.5 rounded-2xl border transition ${
            view === "today"
              ? "bg-rose-700 text-white border-rose-700 shadow-sm"
              : "bg-white border-stone-200 hover:border-rose-300"
          }`}
        >
          <p className={`text-xs font-medium ${view === "today" ? "text-rose-100" : "text-zinc-500"}`}>
            Citas hoy
          </p>
          <p className="text-2xl font-extrabold mt-0.5">{stats.todayCount}</p>
        </button>

        <button
          type="button"
          onClick={() => setView("pending")}
          className={`text-left p-3.5 rounded-2xl border transition ${
            view === "pending"
              ? "bg-amber-600 text-white border-amber-600 shadow-sm"
              : stats.pendingCount > 0
              ? "bg-amber-50/80 border-amber-300 hover:border-amber-400"
              : "bg-white border-stone-200"
          }`}
        >
          <p
            className={`text-xs font-medium ${
              view === "pending"
                ? "text-amber-100"
                : stats.pendingCount > 0
                ? "text-amber-800"
                : "text-zinc-500"
            }`}
          >
            Pendientes
          </p>
          <p
            className={`text-2xl font-extrabold mt-0.5 ${
              view === "pending"
                ? "text-white"
                : stats.pendingCount > 0
                ? "text-amber-900"
                : "text-zinc-900"
            }`}
          >
            {stats.pendingCount}
          </p>
        </button>

        <div className="p-3.5 rounded-2xl bg-white border border-stone-200">
          <p className="text-xs font-medium text-zinc-500">Confirmadas hoy</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-0.5">
            {stats.confirmedTodayCount}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-stone-200">
          <p className="text-xs font-medium text-zinc-500">Completadas mes</p>
          <p className="text-2xl font-extrabold text-sky-700 mt-0.5">
            {stats.completedMonthCount}
          </p>
        </div>
      </div>

      {/* Filters & Action Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "today", label: "Hoy" },
              { id: "pending", label: `Pendientes (${stats.pendingCount})` },
              { id: "upcoming", label: "Próximas" },
              { id: "date", label: "Por fecha" },
              { id: "all", label: "Historial" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id as typeof view)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  view === tab.id
                    ? "bg-zinc-900 text-white"
                    : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAppointments}
              className="p-2 rounded-xl border border-stone-200 text-zinc-600 hover:bg-stone-50"
              title="Actualizar"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                setNewForm((f) => ({
                  ...f,
                  serviceId: f.serviceId || activeServices[0]?.id || "",
                }));
                setShowNewModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Nueva cita
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          {view === "date" && (
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            />
          )}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por cliente, teléfono, servicio o código..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>
      </div>

      {/* Appointments List */}
      {loading && appointments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-zinc-500">
          Cargando citas...
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
          <Calendar className="w-8 h-8 text-zinc-300 mx-auto" />
          <p className="font-semibold text-zinc-700">
            No hay citas en esta vista
          </p>
          <p className="text-xs text-zinc-500">
            Cambia de filtro o crea una nueva cita manualmente.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => {
            const statusInfo = STATUS_META[appt.status] || STATUS_META.PENDING;
            const isBusy = updatingId === appt.id;
            const waMessage = `Hola ${appt.client.name}, te escribimos de ${salon.name} sobre tu cita (${appt.code}) de ${appt.service.name} el ${formatDateShort(appt.startTime)} a las ${formatTime(appt.startTime)}.`;

            return (
              <div
                key={appt.id}
                className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg">
                        <Clock className="w-3.5 h-3.5" />
                        {formatTime(appt.startTime)}
                      </span>
                      <span className="text-xs font-medium text-zinc-500 capitalize">
                        {formatDateShort(appt.startTime)}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400">
                        {appt.code}
                      </span>
                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-stone-100 text-zinc-500">
                        {appt.source === "ONLINE" ? "Web" : "Panel"}
                      </span>
                    </div>
                    <h3 className="font-bold text-zinc-900 text-base pt-1">
                      {appt.service.name}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {appt.service.durationMin} min ·{" "}
                      <span className="font-semibold text-zinc-700">
                        {formatCurrency(appt.priceAtBooking)}
                      </span>
                      {appt.staff && (
                        <span> · Con {appt.staff.name}</span>
                      )}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${statusInfo.bg} ${statusInfo.text}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                    {statusInfo.label}
                  </span>
                </div>

                {/* Client box */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-50 rounded-xl px-3 py-2.5 border border-stone-100">
                  <button
                    type="button"
                    onClick={() => onOpenClientHistory(appt.client.id)}
                    className="text-left group"
                  >
                    <p className="text-sm font-bold text-zinc-900 group-hover:text-rose-700 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      {appt.client.name}
                      <span className="text-[11px] font-medium text-rose-700 underline">
                        Ver historial
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500">{appt.client.phone}</p>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${appt.client.phone}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-zinc-700 hover:bg-stone-100 text-xs font-semibold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Llamar
                    </a>
                    <a
                      href={buildWhatsAppLink(appt.client.phone, waMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Notes */}
                {(appt.notes || appt.internalNotes) && (
                  <div className="space-y-1 text-xs">
                    {appt.notes && (
                      <p className="text-zinc-600 bg-stone-50 px-3 py-1.5 rounded-lg">
                        <strong>Cliente:</strong> {appt.notes}
                      </p>
                    )}
                    {appt.internalNotes && (
                      <p className="text-amber-900 bg-amber-50/70 px-3 py-1.5 rounded-lg border border-amber-100">
                        <strong>Nota interna:</strong> {appt.internalNotes}
                      </p>
                    )}
                  </div>
                )}

                {/* Quick mobile-friendly status action bar */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100">
                  {appt.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateStatus(appt.id, "CONFIRMED")}
                      className="flex-1 min-w-[115px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 transition"
                    >
                      <Check className="w-4 h-4" />
                      Confirmar
                    </button>
                  )}

                  {(appt.status === "CONFIRMED" || appt.status === "PENDING") && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => updateStatus(appt.id, "COMPLETED")}
                      className="flex-1 min-w-[115px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-50 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Completar
                    </button>
                  )}

                  {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateStatus(appt.id, "NO_SHOW")}
                        className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-zinc-700 text-xs font-semibold disabled:opacity-50 transition"
                      >
                        No asistió
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateStatus(appt.id, "CANCELLED")}
                        className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold disabled:opacity-50 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancelar
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteAppt(appt);
                      setInternalNotesDraft(appt.internalNotes || "");
                    }}
                    className="inline-flex items-center gap-1 py-2 px-3 rounded-xl border border-stone-200 text-zinc-600 hover:bg-stone-50 text-xs font-semibold ml-auto"
                  >
                    <StickyNote className="w-3.5 h-3.5" />
                    Nota
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenClientHistory(appt.client.id)}
                    className="inline-flex items-center gap-1 py-2 px-3 rounded-xl border border-stone-200 text-zinc-600 hover:bg-stone-50 text-xs font-semibold"
                  >
                    <History className="w-3.5 h-3.5" />
                    Historial
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Internal Note Modal */}
      {editingNoteAppt && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-zinc-900">
                Nota interna · {editingNoteAppt.client.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingNoteAppt(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveInternalNotes} className="space-y-3">
              <textarea
                rows={4}
                value={internalNotesDraft}
                onChange={(e) => setInternalNotesDraft(e.target.value)}
                placeholder="Ej. Fórmula de tinte usada, preferencias del cliente, observaciones..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingNoteAppt(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-zinc-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-700 text-white text-sm font-bold"
                >
                  Guardar nota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Manual Appointment Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-lg text-zinc-900">
                Agendar cita manual
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-3.5 mt-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Nombre del cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={newForm.clientName}
                    onChange={(e) =>
                      setNewForm({ ...newForm, clientName: e.target.value })
                    }
                    placeholder="Nombre y apellido"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Celular / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newForm.clientPhone}
                    onChange={(e) =>
                      setNewForm({ ...newForm, clientPhone: e.target.value })
                    }
                    placeholder="Ej. 3105559988"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Servicio *
                </label>
                <select
                  required
                  value={newForm.serviceId}
                  onChange={(e) =>
                    setNewForm({ ...newForm, serviceId: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="">Selecciona un servicio</option>
                  {activeServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.durationMin} min · {formatCurrency(s.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Especialista
                  </label>
                  <select
                    value={newForm.staffId}
                    onChange={(e) =>
                      setNewForm({ ...newForm, staffId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="">Sin asignar / Cualquiera</option>
                    {activeStaff.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Estado inicial
                  </label>
                  <select
                    value={newForm.status}
                    onChange={(e) =>
                      setNewForm({
                        ...newForm,
                        status: e.target.value as "CONFIRMED" | "PENDING",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="CONFIRMED">Confirmada</option>
                    <option value="PENDING">Pendiente</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    required
                    value={newForm.date}
                    onChange={(e) =>
                      setNewForm({ ...newForm, date: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    Hora *
                  </label>
                  <input
                    type="time"
                    required
                    value={newForm.time}
                    onChange={(e) =>
                      setNewForm({ ...newForm, time: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Notas
                </label>
                <textarea
                  rows={2}
                  value={newForm.notes}
                  onChange={(e) =>
                    setNewForm({ ...newForm, notes: e.target.value })
                  }
                  placeholder="Observaciones de la cita..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              {createError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                  {createError}
                </p>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm disabled:opacity-50"
              >
                {creating ? "Guardando..." : "Guardar cita"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
