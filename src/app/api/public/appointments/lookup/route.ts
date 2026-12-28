import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/format";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 4) {
    return NextResponse.json(
      { error: "Ingresa tu código de reserva (ej. BC-2001) o tu número de teléfono." },
      { status: 400 }
    );
  }

  const upper = query.toUpperCase();
  const phone = normalizePhone(query);

  const appointments = await prisma.appointment.findMany({
    where: {
      OR: [
        { code: upper },
        ...(phone.length >= 6
          ? [{ client: { phone: { contains: phone } } }]
          : []),
      ],
    },
    include: {
      salon: {
        select: {
          name: true,
          slug: true,
          address: true,
          phone: true,
          whatsapp: true,
        },
      },
      service: true,
      staff: true,
      client: {
        select: { name: true, phone: true },
      },
    },
    orderBy: { startTime: "desc" },
    take: 20,
  });

  return NextResponse.json({ appointments });
}
