import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const patchStaffSchema = z.object({
  name: z.string().min(2).optional(),
  specialty: z.string().min(2).optional(),
  phone: z.string().nullable().optional(),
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
  const existing = await prisma.staff.findFirst({
    where: { id, salonId: session.salon.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Profesional no encontrado" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const member = await prisma.staff.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ member });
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
  const existing = await prisma.staff.findFirst({
    where: { id, salonId: session.salon.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Profesional no encontrado" }, { status: 404 });
  }

  await prisma.staff.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
