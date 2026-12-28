"use client";

import { useState } from "react";
import { Clock, Plus, Scissors, Trash2, UserCheck, Users } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { PanelService, PanelStaff } from "./types";

export function CatalogTab({
  services,
  staff,
  onReload,
}: {
  services: PanelService[];
  staff: PanelStaff[];
  onReload: () => Promise<void>;
}) {
  const [serviceForm, setServiceForm] = useState({
    name: "",
    category: "Cabello",
    durationMin: "45",
    price: "",
    description: "",
  });
  const [staffForm, setStaffForm] = useState({
    name: "",
    specialty: "",
    phone: "",
  });
  const [savingService, setSavingService] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    setSavingService(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/panel/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...serviceForm,
          durationMin: Number(serviceForm.durationMin),
          price: Number(serviceForm.price),
        }),
      });
      if (res.ok) {
        setServiceForm({
          name: "",
          category: "Cabello",
          durationMin: "45",
          price: "",
          description: "",
        });
        await onReload();
        setFeedback("Servicio agregado correctamente.");
      }
    } finally {
      setSavingService(false);
    }
  }

  async function toggleServiceActive(service: PanelService) {
    await fetch(`/api/panel/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !service.active }),
    });
    await onReload();
  }

  async function deleteService(id: string) {
    const res = await fetch(`/api/panel/services/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.message) setFeedback(data.message);
    await onReload();
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    setSavingStaff(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/panel/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staffForm),
      });
      if (res.ok) {
        setStaffForm({ name: "", specialty: "", phone: "" });
        await onReload();
        setFeedback("Especialista agregado al equipo.");
      }
    } finally {
      setSavingStaff(false);
    }
  }

  async function toggleStaffActive(member: PanelStaff) {
    await fetch(`/api/panel/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !member.active }),
    });
    await onReload();
  }

  async function deleteStaff(id: string) {
    await fetch(`/api/panel/staff/${id}`, { method: "DELETE" });
    await onReload();
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-2.5 rounded-xl">
          {feedback}
        </div>
      )}

      {/* Services Section */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Scissors className="w-5 h-5 text-rose-700" />
          <h2 className="font-bold text-zinc-900">
            Servicios ({services.length})
          </h2>
        </div>

        <form
          onSubmit={handleAddService}
          className="bg-stone-50 rounded-2xl border border-stone-200/80 p-3.5 space-y-3"
        >
          <p className="text-xs font-bold text-zinc-700">
            Agregar nuevo servicio
          </p>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Nombre (ej. Keratina orgánica)"
              value={serviceForm.name}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, name: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
            <input
              type="text"
              required
              placeholder="Categoría (Cabello, Uñas, Facial...)"
              value={serviceForm.category}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, category: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              required
              min={10}
              max={480}
              placeholder="Duración (min)"
              value={serviceForm.durationMin}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, durationMin: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Precio (ej. 55000)"
              value={serviceForm.price}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, price: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Descripción breve (opcional)"
            value={serviceForm.description}
            onChange={(e) =>
              setServiceForm({ ...serviceForm, description: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
          />
          <button
            type="submit"
            disabled={savingService}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            {savingService ? "Agregando..." : "Agregar servicio"}
          </button>
        </form>

        <div className="divide-y divide-stone-100">
          {services.map((s) => (
            <div
              key={s.id}
              className={`py-3 flex items-center justify-between gap-3 ${
                s.active ? "" : "opacity-55"
              }`}
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-zinc-900">
                  {s.name}{" "}
                  <span className="text-[11px] font-medium text-zinc-500">
                    ({s.category})
                  </span>
                </p>
                <p className="text-xs text-zinc-500 flex items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {s.durationMin} min
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-zinc-800">
                    {formatCurrency(s.price)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleServiceActive(s)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    s.active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-stone-100 text-zinc-600"
                  }`}
                >
                  {s.active ? "Activo" : "Pausado"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteService(s.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-700 hover:bg-rose-50"
                  title="Eliminar servicio"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Staff Section */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-rose-700" />
          <h2 className="font-bold text-zinc-900">
            Equipo y especialistas ({staff.length})
          </h2>
        </div>

        <form
          onSubmit={handleAddStaff}
          className="bg-stone-50 rounded-2xl border border-stone-200/80 p-3.5 space-y-3"
        >
          <p className="text-xs font-bold text-zinc-700">
            Agregar estilista o especialista
          </p>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              placeholder="Nombre completo"
              value={staffForm.name}
              onChange={(e) =>
                setStaffForm({ ...staffForm, name: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
            <input
              type="text"
              required
              placeholder="Especialidad (ej. Colorista)"
              value={staffForm.specialty}
              onChange={(e) =>
                setStaffForm({ ...staffForm, specialty: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
            <input
              type="tel"
              placeholder="Teléfono (opcional)"
              value={staffForm.phone}
              onChange={(e) =>
                setStaffForm({ ...staffForm, phone: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingStaff}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold"
          >
            <UserCheck className="w-4 h-4" />
            {savingStaff ? "Agregando..." : "Agregar al equipo"}
          </button>
        </form>

        <div className="divide-y divide-stone-100">
          {staff.map((st) => (
            <div
              key={st.id}
              className={`py-3 flex items-center justify-between gap-3 ${
                st.active ? "" : "opacity-55"
              }`}
            >
              <div>
                <p className="font-bold text-sm text-zinc-900">{st.name}</p>
                <p className="text-xs text-zinc-500">
                  {st.specialty}
                  {st.phone ? ` · ${st.phone}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleStaffActive(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    st.active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-stone-100 text-zinc-600"
                  }`}
                >
                  {st.active ? "Disponible" : "Inactivo"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteStaff(st.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
