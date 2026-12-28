import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PanelShell } from "@/components/panel/PanelShell";

export const dynamic = "force-dynamic";

export default async function PanelPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [services, staff] = await Promise.all([
    prisma.service.findMany({
      where: { salonId: session.salon.id },
      orderBy: [{ active: "desc" }, { category: "asc" }, { name: "asc" }],
    }),
    prisma.staff.findMany({
      where: { salonId: session.salon.id },
      orderBy: [{ active: "desc" }, { name: "asc" }],
    }),
  ]);

  return (
    <PanelShell
      initialUser={session.user}
      initialSalon={{
        id: session.salon.id,
        name: session.salon.name,
        slug: session.salon.slug,
        category: session.salon.category,
        description: session.salon.description,
        phone: session.salon.phone,
        whatsapp: session.salon.whatsapp,
        address: session.salon.address,
        city: session.salon.city,
        accentColor: session.salon.accentColor,
        openTime: session.salon.openTime,
        closeTime: session.salon.closeTime,
        slotInterval: session.salon.slotInterval,
        workingDays: session.salon.workingDays,
      }}
      initialServices={services.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
        active: s.active,
      }))}
      initialStaff={staff.map((st) => ({
        id: st.id,
        name: st.name,
        specialty: st.specialty,
        phone: st.phone,
        active: st.active,
      }))}
    />
  );
}
