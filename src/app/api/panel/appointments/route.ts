import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { buildLocalDate, generateBookingCode } from "@/lib/slots";
import { normalizePhone } from "@/lib/format";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const salonId = session.salon.id;
  const { searchParams } = new URL(req.url);
  const view = searchParams.get("view") || "today"; // today | pending | upcoming | all | date
  const status = searchParams.get("status");
  const dateStr = searchParams.get("date");
  const search = searchParams.get("search")?.trim();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  // Build where clause
  const where: Record<string, unknown> = { salonId };

  if (view === "today") {
    where.startTime = { gte: todayStart, lt: todayEnd };
  } else if (view === "pending") {
    where.status = "PENDING";
  } else if (view === "upcoming") {
    where.startTime = { gte: todayStart };
    where.status = { in: ["PENDING", "CONFIRMED"] };
  } else if (view === "date" && dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const start = buildLocalDate(dateStr, 0);
    const end = buildLocalDate(dateStr, 24 * 60);
    where.startTime = { gte: start, lt: end };
  }

  if (status && status !== "ALL") {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { code: { contains: search.toUpperCase(), mode: "insensitive" } },
      { client: { name: { contains: search, mode: "insensitive" } } },
      { client: { phone: { contains: search } } },
      { service: { name: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [appointments, todayCount, pendingCount, confirmedTodayCount, completedMonthCount] =
    await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          client: true,
          service: true,
          staff: true,
        },
        orderBy:
          view === "all" ? { startTime: "desc" } : { startTime: "asc" },
        take: 150,
      }),
      prisma.appointment.count({
        where: {
          salonId,
          startTime: { gte: todayStart, lt: todayEnd },
          status: { in: ["PENDING", "CONFIRMED", "COMPLETED"] },
        },
      }),
      prisma.appointment.count({
        where: { salonId, status: "PENDING" },
      }),
      prisma.appointment.count({
        where: {
          salonId,
          startTime: { gte: todayStart, lt: todayEnd },
          status: "CONFIRMED",
        },
      }),
      prisma.appointment.count({
        where: {
          salonId,
          status: "COMPLETED",
          startTime: { gte: monthStart },
        },
      }),
    ]);

  return NextResponse.json({
    appointments,
    stats: {
      todayCount,
      pendingCount,
      confirmedTodayCount,
      completedMonthCount,
    },
  });
}

const createPanelAppointmentSchema = z.object({
  clientName: z.string().min(2, "Nombre del cliente requerido"),
  clientPhone: z.string().min(6, "Teléfono requerido"),
  clientEmail: z.string().email().optional().or(z.literal("")),
  serviceId: z.string().min(1, "Selecciona un servicio"),
  staffId: z.string().optional().nullable(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Hora inválida"),
  status: z.enum(["PENDING", "CONFIRMED"]).default("CONFIRMED"),
  notes: z.string().max(400).optional(),
  internalNotes: z.string().max(400).optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createPanelAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const salonId = session.salon.id;

    const service = await prisma.service.findFirst({
      where: { id: data.serviceId, salonId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Servicio no encontrado" },
        { status: 404 }
      );
    }

    const [h, m] = data.time.split(":").map(Number);
    const startTime = buildLocalDate(data.date, h * 60 + m);
    const endTime = new Date(startTime.getTime() + service.durationMin * 60000);

    const normalizedPhone = normalizePhone(data.clientPhone);

    const client = await prisma.client.upsert({
      where: {
        salonId_phone: { salonId, phone: normalizedPhone },
      },
      update: {
        name: data.clientName.trim(),
        email: data.clientEmail?.trim() || undefined,
      },
      create: {
        salonId,
        name: data.clientName.trim(),
        phone: normalizedPhone,
        email: data.clientEmail?.trim() || null,
      },
    });

    const code = await generateBookingCode();

    const appointment = await prisma.appointment.create({
      data: {
        code,
        salonId,
        clientId: client.id,
        serviceId: service.id,
        staffId: data.staffId || null,
        startTime,
        endTime,
        status: data.status,
        source: "PANEL",
        priceAtBooking: service.price,
        notes: data.notes?.trim() || null,
        internalNotes: data.internalNotes?.trim() || null,
      },
      include: {
        client: true,
        service: true,
        staff: true,
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (err) {
    console.error("Create panel appointment error:", err);
    return NextResponse.json(
      { error: "No se pudo crear la cita." },
      { status: 500 }
    );
  }
}
