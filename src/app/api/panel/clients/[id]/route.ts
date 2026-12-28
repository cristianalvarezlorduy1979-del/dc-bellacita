import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const client = await prisma.client.findFirst({
    where: { id, salonId: session.salon.id },
    include: {
      appointments: {
        include: {
          service: true,
          staff: true,
        },
        orderBy: { startTime: "desc" },
      },
    },
  });

  if (!client) {
    return NextResponse.json(
      { error: "Cliente no encontrado" },
      { status: 404 }
    );
  }

  const completed = client.appointments.filter((a) => a.status === "COMPLETED");
  const stats = {
    totalAppointments: client.appointments.length,
    completedCount: completed.length,
    cancelledCount: client.appointments.filter(
      (a) => a.status === "CANCELLED" || a.status === "NO_SHOW"
    ).length,
    upcomingCount: client.appointments.filter(
      (a) =>
        (a.status === "PENDING" || a.status === "CONFIRMED") &&
        a.startTime >= new Date()
    ).length,
    totalSpent: completed.reduce((sum, a) => sum + a.priceAtBooking, 0),
  };

  return NextResponse.json({ client, stats });
}

const patchClientSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(6).optional(),
  email: z.string().email().nullable().optional().or(z.literal("")),
  notes: z.string().max(800).nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.client.findFirst({
    where: { id, salonId: session.salon.id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Cliente no encontrado" },
      { status: 404 }
    );
  }

  const body = await req.json();
  const parsed = patchClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updated = await prisma.client.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.phone !== undefined ? { phone: normalizePhone(data.phone) } : {}),
      ...(data.email !== undefined ? { email: data.email ? data.email.trim() : null } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    },
  });

  return NextResponse.json({ client: updated });
}
