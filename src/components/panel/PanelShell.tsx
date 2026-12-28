"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Scissors,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { AppointmentsTab } from "./AppointmentsTab";
import { ClientsTab } from "./ClientsTab";
import { CatalogTab } from "./CatalogTab";
import { SettingsTab } from "./SettingsTab";
import { PanelSalon, PanelService, PanelStaff, PanelUser } from "./types";

type TabId = "agenda" | "clientes" | "catalogo" | "salon";

export function PanelShell({
  initialUser,
  initialSalon,
  initialServices,
  initialStaff,
}: {
  initialUser: PanelUser;
  initialSalon: PanelSalon;
  initialServices: PanelService[];
  initialStaff: PanelStaff[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("agenda");
  const [salon, setSalon] = useState<PanelSalon>(initialSalon);
  const [services, setServices] = useState<PanelService[]>(initialServices);
  const [staff, setStaff] = useState<PanelStaff[]>(initialStaff);
  const [pendingBadge, setPendingBadge] = useState<number>(0);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const reloadCatalog = useCallback(async () => {
    const [svcRes, stfRes] = await Promise.all([
      fetch("/api/panel/services"),
      fetch("/api/panel/staff"),
    ]);
    if (svcRes.ok) {
      const data = await svcRes.json();
      setServices(data.services || []);
    }
    if (stfRes.ok) {
      const data = await stfRes.json();
      setStaff(data.staff || []);
    }
  }, []);

  useEffect(() => {
    // Keep catalog fresh if switching tabs
    if (activeTab === "catalogo") {
      reloadCatalog();
    }
  }, [activeTab, reloadCatalog]);

  async function handleCopyBookingLink() {
    const url = `${window.location.origin}/reservar/${salon.slug}`;
    await navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function openClientHistory(clientId: string) {
    setSelectedClientId(clientId);
    setActiveTab("clientes");
  }

  const navItems: {
    id: TabId;
    label: string;
    icon: typeof CalendarDays;
    badge?: number;
  }[] = [
    {
      id: "agenda",
      label: "Agenda",
      icon: CalendarDays,
      badge: pendingBadge > 0 ? pendingBadge : undefined,
    },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "catalogo", label: "Servicios", icon: Scissors },
    { id: "salon", label: "Mi Salón", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f7] pb-24 md:pb-10">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-sm"
              style={{ backgroundColor: salon.accentColor || "#be185d" }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-base text-zinc-900 truncate leading-tight">
                {salon.name}
              </h1>
              <p className="text-[11px] text-zinc-500 truncate">
                Encargado: {initialUser.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyBookingLink}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold transition"
              title="Copiar enlace de reservas"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Enlace citas</span>
                </>
              )}
            </button>
            <Link
              href={`/reservar/${salon.slug}`}
              target="_blank"
              className="p-2 rounded-xl border border-stone-200 text-zinc-600 hover:bg-stone-50"
              title="Ver página pública de reservas"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl border border-stone-200 text-zinc-600 hover:bg-rose-50 hover:text-rose-700"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Tabs */}
        <div className="hidden md:block border-t border-stone-100 bg-white">
          <div className="max-w-5xl mx-auto px-4 flex gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                    active
                      ? "border-rose-700 text-rose-700"
                      : "border-transparent text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge !== undefined && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[11px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-5">
        {activeTab === "agenda" && (
          <AppointmentsTab
            salon={salon}
            services={services}
            staff={staff}
            onOpenClientHistory={openClientHistory}
            onPendingCountChange={setPendingBadge}
          />
        )}
        {activeTab === "clientes" && (
          <ClientsTab
            salon={salon}
            selectedClientId={selectedClientId}
            onClearSelectedClient={() => setSelectedClientId(null)}
          />
        )}
        {activeTab === "catalogo" && (
          <CatalogTab
            services={services}
            staff={staff}
            onReload={reloadCatalog}
          />
        )}
        {activeTab === "salon" && (
          <SettingsTab salon={salon} onSalonUpdated={setSalon} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-safe">
        <div className="grid grid-cols-4 px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
                  active ? "text-rose-700" : "text-zinc-500"
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold mt-1">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
