import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const patchServiceSchema = z.object({
  name: z.string().min(2).optional(),
  category: z.string().min(2).optional(),
  description: z.string().max(300).nullable().optional(),
  durationMin: z.coerce.number().int().min(10).max(480).optional(),
  price: z.coerce.number().min(0).optional(),
  active: z.boolean().optional(),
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
  const existing = await prisma.service.findFirst({
    where: { id, salonId: session.salon.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const service = await prisma.service.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ service });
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
  const existing = await prisma.service.findFirst({
    where: { id, salonId: session.salon.id },
    include: { _count: { select: { appointments: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });
  }

  if (existing._count.appointments > 0) {
    // Soft-deactivate to preserve appointment history
    const service = await prisma.service.update({
      where: { id },
      data: { active: false },
    });
    return NextResponse.json({
      service,
      softDeleted: true,
      message: "El servicio tiene citas registradas, así que se desactivó para conservar el historial.",
    });
  }

  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
