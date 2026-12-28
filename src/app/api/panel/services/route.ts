import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const services = await prisma.service.findMany({
    where: { salonId: session.salon.id },
    orderBy: [{ active: "desc" }, { category: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ services });
}

const serviceSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  category: z.string().min(2).default("Cabello"),
  description: z.string().max(300).optional(),
  durationMin: z.coerce.number().int().min(10).max(480),
  price: z.coerce.number().min(0),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos" },
      { status: 400 }
    );
  }

  const service = await prisma.service.create({
    data: {
      salonId: session.salon.id,
      name: parsed.data.name.trim(),
      category: parsed.data.category.trim(),
      description: parsed.data.description?.trim() || null,
      durationMin: parsed.data.durationMin,
      price: parsed.data.price,
    },
  });

  return NextResponse.json({ service }, { status: 201 });
}
