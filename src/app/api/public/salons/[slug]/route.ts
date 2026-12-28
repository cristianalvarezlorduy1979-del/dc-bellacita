import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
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
    return NextResponse.json(
      { error: "Salón no encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ salon });
}
