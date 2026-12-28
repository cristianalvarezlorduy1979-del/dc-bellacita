import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  const clients = await prisma.client.findMany({
    where: {
      salonId: session.salon.id,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      appointments: {
        orderBy: { startTime: "desc" },
        select: {
          id: true,
          status: true,
          startTime: true,
          priceAtBooking: true,
          service: { select: { name: true } },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const enriched = clients.map((c) => {
    const totalAppointments = c.appointments.length;
    const completedCount = c.appointments.filter((a) => a.status === "COMPLETED").length;
    const pendingCount = c.appointments.filter(
      (a) => a.status === "PENDING" || a.status === "CONFIRMED"
    ).length;
    const totalSpent = c.appointments
      .filter((a) => a.status === "COMPLETED")
      .reduce((sum, a) => sum + a.priceAtBooking, 0);
    const lastAppointment = c.appointments[0] || null;

    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      notes: c.notes,
      createdAt: c.createdAt,
      totalAppointments,
      completedCount,
      pendingCount,
      totalSpent,
      lastVisit: lastAppointment?.startTime || null,
      lastServiceName: lastAppointment?.service.name || null,
    };
  });

  return NextResponse.json({ clients: enriched });
}

const createClientSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  phone: z.string().min(6, "Teléfono requerido"),
  email: z.string().email("Correo inválido").optional().or(z.literal("")),
  notes: z.string().max(600).optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const phone = normalizePhone(parsed.data.phone);
  const existing = await prisma.client.findUnique({
    where: {
      salonId_phone: { salonId: session.salon.id, phone },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Ya existe un cliente registrado con ese número de teléfono." },
      { status: 409 }
    );
  }

  const client = await prisma.client.create({
    data: {
      salonId: session.salon.id,
      name: parsed.data.name.trim(),
      phone,
      email: parsed.data.email?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  return NextResponse.json({ client }, { status: 201 });
}
