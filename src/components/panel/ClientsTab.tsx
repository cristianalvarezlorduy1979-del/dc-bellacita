"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  ChevronRight,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import {
  STATUS_META,
  buildWhatsAppLink,
  formatCurrency,
  formatDateFull,
  formatDateShort,
  formatTime,
} from "@/lib/format";
import { PanelClientDetail, PanelClientSummary, PanelSalon } from "./types";

interface ClientStats {
  totalAppointments: number;
  completedCount: number;
  cancelledCount: number;
  upcomingCount: number;
  totalSpent: number;
}

export function ClientsTab({
  salon,
  selectedClientId,
  onClearSelectedClient,
}: {
  salon: PanelSalon;
  selectedClientId: string | null;
  onClearSelectedClient: () => void;
}) {
  const [clients, setClients] = useState<PanelClientSummary[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [detail, setDetail] = useState<PanelClientDetail | null>(null);
  const [detailStats, setDetailStats] = useState<ClientStats | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/panel/clients?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setClients(data.clients || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchClients, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [fetchClients, search]);

  const openClient = useCallback(async (clientId: string) => {
    setLoadingDetail(true);
    setNotesSaved(false);
    try {
      const res = await fetch(`/api/panel/clients/${clientId}`);
      if (res.ok) {
        const data = await res.json();
        setDetail(data.client);
        setDetailStats(data.stats);
        setNotesDraft(data.client.notes || "");
      }
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      openClient(selectedClientId);
    }
  }, [selectedClientId, openClient]);

  async function handleSaveClientNotes() {
    if (!detail) return;
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      const res = await fetch(`/api/panel/clients/${detail.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notesDraft }),
      });
      if (res.ok) {
        setNotesSaved(true);
        setDetail((d) => (d ? { ...d, notes: notesDraft } : d));
        fetchClients();
      }
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/panel/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "No se pudo registrar el cliente");
      } else {
        setShowNewModal(false);
        setNewClient({ name: "", phone: "", email: "", notes: "" });
        fetchClients();
      }
    } catch {
      setCreateError("Error de red");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header & Search */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-zinc-900">
              Clientes e historial ({clients.length})
            </h2>
            <p className="text-xs text-zinc-500">
              Toca un cliente para ver todas sus citas, notas y gasto acumulado.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nuevo
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente por nombre, celular o correo..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      {/* Clients List */}
      {loading && clients.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-zinc-500">
          Cargando clientes...
        </div>
      ) : clients.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
          <Users className="w-8 h-8 text-zinc-300 mx-auto" />
          <p className="font-semibold text-zinc-700">Sin clientes registrados</p>
          <p className="text-xs text-zinc-500">
            Los clientes que reserven por la plataforma aparecerán aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {clients.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openClient(c.id)}
              className="text-left bg-white rounded-2xl border border-stone-200 hover:border-rose-300 p-4 shadow-sm transition flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-800 font-bold text-xs flex items-center justify-center shrink-0">
                    {c.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-zinc-900 truncate">{c.name}</p>
                    <p className="text-xs text-zinc-500">{c.phone}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-zinc-700">
                    {c.totalAppointments} citas
                  </span>
                  {c.pendingCount > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {c.pendingCount} activa(s)
                    </span>
                  )}
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                    {formatCurrency(c.totalSpent)}
                  </span>
                </div>

                {c.lastVisit && (
                  <p className="text-[11px] text-zinc-500 pt-0.5">
                    Última cita: {formatDateShort(c.lastVisit)}
                    {c.lastServiceName ? ` · ${c.lastServiceName}` : ""}
                  </p>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-400 shrink-0 mt-1" />
            </button>
          ))}
        </div>
      )}

      {/* Client History Detail Drawer / Modal */}
      {(detail || loadingDetail) && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-800 font-bold flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900">
                    {detail ? detail.name : "Cargando cliente..."}
                  </h3>
                  {detail && (
                    <p className="text-xs text-zinc-500">
                      {detail.phone}
                      {detail.email ? ` · ${detail.email}` : ""}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetail(null);
                  setDetailStats(null);
                  onClearSelectedClient();
                }}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail || !detail || !detailStats ? (
              <div className="p-10 text-center text-sm text-zinc-500">
                Cargando historial del cliente...
              </div>
            ) : (
              <div className="p-5 overflow-y-auto space-y-5">
                {/* Quick contact */}
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${detail.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-zinc-800 text-xs font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Llamar
                  </a>
                  <a
                    href={buildWhatsAppLink(
                      detail.phone,
                      `Hola ${detail.name}, te saludamos desde ${salon.name}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  {detail.email && (
                    <a
                      href={`mailto:${detail.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 text-zinc-700 text-xs font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Correo
                    </a>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
                    <p className="text-[11px] text-zinc-500">Total citas</p>
                    <p className="text-xl font-extrabold text-zinc-900">
                      {detailStats.totalAppointments}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200/80">
                    <p className="text-[11px] text-sky-700">Completadas</p>
                    <p className="text-xl font-extrabold text-sky-900">
                      {detailStats.completedCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80">
                    <p className="text-[11px] text-amber-800">Próximas</p>
                    <p className="text-xl font-extrabold text-amber-900">
                      {detailStats.upcomingCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                    <p className="text-[11px] text-emerald-700">Inversión</p>
                    <p className="text-base font-extrabold text-emerald-900 mt-0.5">
                      {formatCurrency(detailStats.totalSpent)}
                    </p>
                  </div>
                </div>

                {/* Client Notes / Preferences */}
                <div className="bg-stone-50 rounded-2xl border border-stone-200 p-3.5 space-y-2">
                  <label className="block text-xs font-bold text-zinc-700">
                    Ficha y preferencias del cliente (tintes, alergias, gustos)
                  </label>
                  <textarea
                    rows={2}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Agrega notas útiles para futuras visitas..."
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-700 font-medium">
                      {notesSaved ? "✓ Notas guardadas" : ""}
                    </span>
                    <button
                      type="button"
                      disabled={savingNotes}
                      onClick={handleSaveClientNotes}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingNotes ? "Guardando..." : "Guardar ficha"}
                    </button>
                  </div>
                </div>

                {/* Chronological Appointment History */}
                <div className="space-y-2.5">
                  <h4 className="font-bold text-sm text-zinc-900">
                    Historial completo de citas ({detail.appointments.length})
                  </h4>
                  {detail.appointments.length === 0 ? (
                    <p className="text-xs text-zinc-500 bg-stone-50 rounded-xl p-4">
                      Este cliente aún no tiene citas registradas.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {detail.appointments.map((appt) => {
                        const meta = STATUS_META[appt.status] || STATUS_META.PENDING;
                        return (
                          <div
                            key={appt.id}
                            className="p-3.5 rounded-2xl border border-stone-200 bg-white space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="font-bold text-sm text-zinc-900">
                                  {appt.service.name}
                                </p>
                                <p className="text-xs text-zinc-500 capitalize flex items-center gap-1.5 mt-0.5">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {formatDateFull(appt.startTime)} ·{" "}
                                  <Clock className="w-3.5 h-3.5" />
                                  {formatTime(appt.startTime)}
                                </p>
                              </div>
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${meta.bg} ${meta.text}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 pt-1">
                              <span>
                                {appt.staff ? `Atendido por: ${appt.staff.name}` : "Sin especialista asignado"} ·{" "}
                                <span className="font-mono text-zinc-400">{appt.code}</span>
                              </span>
                              <span className="font-bold text-zinc-900">
                                {formatCurrency(appt.priceAtBooking)}
                              </span>
                            </div>

                            {appt.notes && (
                              <p className="text-xs text-zinc-600 bg-stone-50 px-2.5 py-1.5 rounded-lg">
                                <strong>Cliente:</strong> {appt.notes}
                              </p>
                            )}
                            {appt.internalNotes && (
                              <p className="text-xs text-amber-900 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                                <strong>Nota salón:</strong> {appt.internalNotes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Client Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-zinc-900">Registrar cliente</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateClient} className="space-y-3 mt-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={newClient.name}
                  onChange={(e) =>
                    setNewClient({ ...newClient, name: e.target.value })
                  }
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
                  value={newClient.phone}
                  onChange={(e) =>
                    setNewClient({ ...newClient, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Correo (opcional)
                </label>
                <input
                  type="email"
                  value={newClient.email}
                  onChange={(e) =>
                    setNewClient({ ...newClient, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Notas / Preferencias
                </label>
                <textarea
                  rows={2}
                  value={newClient.notes}
                  onChange={(e) =>
                    setNewClient({ ...newClient, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              {createError && (
                <p className="text-xs text-rose-700 bg-rose-50 px-3 py-2 rounded-xl">
                  {createError}
                </p>
              )}
              <button
                type="submit"
                disabled={creating}
                className="w-full py-2.5 rounded-xl bg-rose-700 text-white font-bold text-sm"
              >
                {creating ? "Guardando..." : "Guardar cliente"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
