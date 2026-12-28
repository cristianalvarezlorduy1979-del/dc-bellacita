import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { slugify } from "@/lib/format";

const registerSchema = z.object({
  ownerName: z.string().min(2, "Ingresa tu nombre"),
  email: z.string().email("Correo inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  salonName: z.string().min(2, "Ingresa el nombre del salón"),
  category: z.string().min(2).default("Salón de belleza"),
  phone: z.string().min(6, "Ingresa un teléfono de contacto"),
  address: z.string().min(3, "Ingresa la dirección"),
  city: z.string().min(2).default("Ciudad"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      return NextResponse.json(
        { error: "Ya existe una cuenta registrada con este correo." },
        { status: 409 }
      );
    }

    let baseSlug = slugify(data.salonName) || "mi-salon";
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.salon.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const passwordHash = await hashPassword(data.password);
    const whatsappDigits = data.phone.replace(/\D/g, "");

    const created = await prisma.$transaction(async (tx) => {
      const salon = await tx.salon.create({
        data: {
          name: data.salonName.trim(),
          slug,
          category: data.category.trim(),
          phone: data.phone.trim(),
          whatsapp: whatsappDigits || null,
          address: data.address.trim(),
          city: data.city.trim(),
          description: `${data.category} con reserva de citas en línea.`,
        },
      });

      const user = await tx.user.create({
        data: {
          salonId: salon.id,
          name: data.ownerName.trim(),
          email: normalizedEmail,
          passwordHash,
          role: "OWNER",
        },
      });

      // Starter services & staff so the new salon can take bookings right away
      await tx.service.createMany({
        data: [
          {
            salonId: salon.id,
            name: "Corte y Estilizado",
            category: "Cabello",
            description: "Servicio personalizado según tu estilo.",
            durationMin: 45,
            price: 45000,
          },
          {
            salonId: salon.id,
            name: "Manicure Completo",
            category: "Uñas",
            description: "Limpieza, hidratación y esmaltado.",
            durationMin: 45,
            price: 35000,
          },
        ],
      });

      await tx.staff.create({
        data: {
          salonId: salon.id,
          name: data.ownerName.trim(),
          specialty: "Especialista Principal",
          phone: data.phone.trim(),
        },
      });

      return { salon, user };
    });

    await setSessionCookie(created.user.id, created.salon.id);

    return NextResponse.json(
      {
        user: {
          id: created.user.id,
          name: created.user.name,
          email: created.user.email,
        },
        salon: created.salon,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "No se pudo completar el registro." },
      { status: 500 }
    );
  }
}
