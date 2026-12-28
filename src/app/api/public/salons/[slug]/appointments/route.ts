import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  buildLocalDate,
  generateBookingCode,
  getAvailableSlots,
} from "@/lib/slots";
import { normalizePhone } from "@/lib/format";

const bookingSchema = z.object({
  serviceId: z.string().min(1, "Selecciona un servicio"),
  staffId: z.string().optional().nullable(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Hora inválida"),
  clientName: z.string().min(2, "Ingresa tu nombre completo"),
  clientPhone: z.string().min(7, "Ingresa tu número de celular"),
  clientEmail: z.string().email("Correo inválido").optional().or(z.literal("")),
  notes: z.string().max(400).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const salon = await prisma.salon.findUnique({ where: { slug } });
    if (!salon) {
      return NextResponse.json(
        { error: "Salón no encontrado" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const service = await prisma.service.findFirst({
      where: { id: data.serviceId, salonId: salon.id, active: true },
    });
    if (!service) {
      return NextResponse.json(
        { error: "El servicio seleccionado no está disponible." },
        { status: 404 }
      );
    }

    // Re-check availability right before creating
    const { slots, closed, reason } = await getAvailableSlots({
      salonId: salon.id,
      dateStr: data.date,
      durationMin: service.durationMin,
      staffId: data.staffId || undefined,
    });

    if (closed) {
      return NextResponse.json(
        { error: reason || "El salón está cerrado ese día." },
        { status: 409 }
      );
    }

    const matchedSlot = slots.find((s) => s.time === data.time);
    if (!matchedSlot || !matchedSlot.available) {
      return NextResponse.json(
        {
          error:
            "El horario seleccionado ya no está disponible. Por favor elige otro.",
        },
        { status: 409 }
      );
    }

    const assignedStaffId =
      data.staffId || matchedSlot.availableStaffIds[0] || null;

    const [h, m] = data.time.split(":").map(Number);
    const startTime = buildLocalDate(data.date, h * 60 + m);
    const endTime = new Date(startTime.getTime() + service.durationMin * 60000);

    const normalizedPhone = normalizePhone(data.clientPhone);

    const client = await prisma.client.upsert({
      where: {
        salonId_phone: {
          salonId: salon.id,
          phone: normalizedPhone,
        },
      },
      update: {
        name: data.clientName.trim(),
        email: data.clientEmail?.trim() || undefined,
      },
      create: {
        salonId: salon.id,
        name: data.clientName.trim(),
        phone: normalizedPhone,
        email: data.clientEmail?.trim() || null,
      },
    });

    const code = await generateBookingCode();

    const appointment = await prisma.appointment.create({
      data: {
        code,
        salonId: salon.id,
        clientId: client.id,
        serviceId: service.id,
        staffId: assignedStaffId,
        startTime,
        endTime,
        status: "PENDING",
        source: "ONLINE",
        priceAtBooking: service.price,
        notes: data.notes?.trim() || null,
      },
      include: {
        salon: {
          select: {
            name: true,
            slug: true,
            phone: true,
            whatsapp: true,
            address: true,
            city: true,
          },
        },
        service: true,
        staff: true,
        client: true,
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("Create public booking error:", err);
    return NextResponse.json(
      { error: "No se pudo agendar tu cita. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
