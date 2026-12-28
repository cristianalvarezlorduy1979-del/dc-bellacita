import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const staff = await prisma.staff.findMany({
    where: { salonId: session.salon.id },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return NextResponse.json({ staff });
}

const staffSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  specialty: z.string().min(2, "Especialidad requerida"),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = staffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const member = await prisma.staff.create({
    data: {
      salonId: session.salon.id,
      name: parsed.data.name.trim(),
      specialty: parsed.data.specialty.trim(),
      phone: parsed.data.phone?.trim() || null,
    },
  });

  return NextResponse.json({ member }, { status: 201 });
}
