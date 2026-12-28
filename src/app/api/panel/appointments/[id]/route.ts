import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { buildLocalDate } from "@/lib/slots";

const patchSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"])
    .optional(),
  staffId: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  notes: z.string().max(400).nullable().optional(),
  internalNotes: z.string().max(500).nullable().optional(),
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
  const existing = await prisma.appointment.findFirst({
    where: { id, salonId: session.salon.id },
    include: { service: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updateData: Record<string, unknown> = {};

  if (data.status !== undefined) updateData.status = data.status;
  if (data.staffId !== undefined) updateData.staffId = data.staffId || null;
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.internalNotes !== undefined) updateData.internalNotes = data.internalNotes;

  if (data.date && data.time) {
    const [h, m] = data.time.split(":").map(Number);
    const startTime = buildLocalDate(data.date, h * 60 + m);
    const endTime = new Date(
      startTime.getTime() + existing.service.durationMin * 60000
    );
    updateData.startTime = startTime;
    updateData.endTime = endTime;
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: updateData,
    include: {
      client: true,
      service: true,
      staff: true,
    },
  });

  return NextResponse.json({ appointment: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.appointment.findFirst({
    where: { id, salonId: session.salon.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 });
  }

  await prisma.appointment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
