import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingFlow } from "@/components/BookingFlow";

export const dynamic = "force-dynamic";

export default async function ReservarSalonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const salon = await prisma.salon.findUnique({
    where: { slug },
    include: {
      services: {
        where: { active: true },
        orderBy: [{ category: "asc" }, { name: "asc" }],
      },
      staff: {
        where: { active: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!salon) {
    notFound();
  }

  return (
    <BookingFlow
      salon={{
        id: salon.id,
        name: salon.name,
        slug: salon.slug,
        category: salon.category,
        description: salon.description,
        phone: salon.phone,
        whatsapp: salon.whatsapp,
        address: salon.address,
        city: salon.city,
        accentColor: salon.accentColor,
        openTime: salon.openTime,
        closeTime: salon.closeTime,
        workingDays: salon.workingDays,
      }}
      services={salon.services.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
      }))}
      staff={salon.staff.map((st) => ({
        id: st.id,
        name: st.name,
        specialty: st.specialty,
      }))}
    />
  );
}
