import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAvailableSlots } from "@/lib/slots";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date");
  const serviceId = searchParams.get("serviceId");
  const staffId = searchParams.get("staffId") || undefined;

  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json(
      { error: "Fecha inválida (usa formato YYYY-MM-DD)" },
      { status: 400 }
    );
  }

  const salon = await prisma.salon.findUnique({ where: { slug } });
  if (!salon) {
    return NextResponse.json({ error: "Salón no encontrado" }, { status: 404 });
  }

  let durationMin = 30;
  if (serviceId) {
    const service = await prisma.service.findFirst({
      where: { id: serviceId, salonId: salon.id, active: true },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Servicio no encontrado" },
        { status: 404 }
      );
    }
    durationMin = service.durationMin;
  }

  const result = await getAvailableSlots({
    salonId: salon.id,
    dateStr,
    durationMin,
    staffId,
  });

  return NextResponse.json(result);
}
