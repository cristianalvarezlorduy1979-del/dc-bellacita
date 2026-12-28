"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Save, Share2, Smartphone } from "lucide-react";
import { WEEKDAYS } from "@/lib/format";
import { PanelSalon } from "./types";

const ACCENT_PRESETS = [
  "#be185d",
  "#9f1239",
  "#0f766e",
  "#1d4ed8",
  "#6d28d9",
  "#b45309",
  "#18181b",
];

export function SettingsTab({
  salon,
  onSalonUpdated,
}: {
  salon: PanelSalon;
  onSalonUpdated: (updated: PanelSalon) => void;
}) {
  const [form, setForm] = useState({
    name: salon.name,
    category: salon.category,
    description: salon.description || "",
    phone: salon.phone,
    whatsapp: salon.whatsapp || "",
    address: salon.address,
    city: salon.city,
    accentColor: salon.accentColor || "#be185d",
    openTime: salon.openTime,
    closeTime: salon.closeTime,
    slotInterval: String(salon.slotInterval),
    workingDays: salon.workingDays
      .split(",")
      .map((d) => Number(d.trim()))
      .filter((d) => !Number.isNaN(d)),
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const publicPath = `/reservar/${salon.slug}`;

  function toggleDay(dayId: number) {
    setForm((prev) => {
      const exists = prev.workingDays.includes(dayId);
      const next = exists
        ? prev.workingDays.filter((d) => d !== dayId)
        : [...prev.workingDays, dayId];
      return { ...prev, workingDays: next };
    });
  }

  async function handleCopyLink() {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${publicPath}`
        : publicPath;
    await navigator.clipboard?.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/panel/salon", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          description: form.description || null,
          phone: form.phone,
          whatsapp: form.whatsapp || null,
          address: form.address,
          city: form.city,
          accentColor: form.accentColor,
          openTime: form.openTime,
          closeTime: form.closeTime,
          slotInterval: Number(form.slotInterval),
          workingDays: form.workingDays.join(",") || "1,2,3,4,5,6",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onSalonUpdated(data.salon);
        setSaved(true);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Shareable Booking Link Card */}
      <div className="bg-gradient-to-br from-rose-700 to-rose-900 text-white rounded-2xl p-5 space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          <h2 className="font-bold text-base">
            Enlace público de reservas de tu salón
          </h2>
        </div>
        <p className="text-xs text-rose-100">
          Compártelo en tu biografía de Instagram, estados o mensajes de WhatsApp para que tus clientes reserven solos 24/7.
        </p>
        <div className="bg-black/25 rounded-xl px-3.5 py-2.5 text-xs font-mono truncate">
          {publicPath}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-rose-900 text-xs font-bold hover:bg-rose-50 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                ¡Enlace copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copiar enlace
              </>
            )}
          </button>
          <Link
            href={publicPath}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
          >
            <ExternalLink className="w-4 h-4" />
            Abrir página de reservas
          </Link>
        </div>
      </div>

      {/* PWA Mobile Tip */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-zinc-900">
            Instala este panel en tu celular
          </h3>
          <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
            Abre esta página en Chrome (Android) o Safari (iPhone) y toca{" "}
            <strong>&ldquo;Agregar a pantalla de inicio&rdquo;</strong> para abrir
            tu agenda como una app móvil nativa en un toque.
          </p>
        </div>
      </div>

      {/* Salon Settings Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4"
      >
        <h2 className="font-bold text-zinc-900">
          Información y horarios del salón
        </h2>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Nombre del salón
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Categoría
            </label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1">
            Descripción corta
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Teléfono visible
            </label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              WhatsApp (con código de país, ej. 573001234567)
            </label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Dirección
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Ciudad
            </label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Apertura
            </label>
            <input
              type="time"
              value={form.openTime}
              onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Cierre
            </label>
            <input
              type="time"
              value={form.closeTime}
              onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Intervalo (min)
            </label>
            <select
              value={form.slotInterval}
              onChange={(e) =>
                setForm({ ...form, slotInterval: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="15">15 min</option>
              <option value="30">30 min</option>
              <option value="45">45 min</option>
              <option value="60">60 min</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-2">
            Días laborales
          </label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((d) => {
              const active = form.workingDays.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    active
                      ? "bg-rose-700 border-rose-700 text-white"
                      : "bg-stone-50 border-stone-200 text-zinc-600"
                  }`}
                >
                  {d.short}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-2">
            Color de marca
          </label>
          <div className="flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm({ ...form, accentColor: color })}
                className={`w-8 h-8 rounded-full border-2 transition ${
                  form.accentColor === color
                    ? "border-zinc-900 scale-110"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Color ${color}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-semibold text-emerald-700">
            {saved ? "✓ Cambios guardados" : ""}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
