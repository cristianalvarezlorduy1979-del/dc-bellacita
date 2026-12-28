import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function makeDate(dayOffset: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  console.log("Sembrando datos iniciales de BellaCita...");

  const passwordHash = await bcrypt.hash("demo1234", 10);

  // Salon 1: Aura Estética & Salón
  const aura = await prisma.salon.upsert({
    where: { slug: "aura-estetica" },
    update: {},
    create: {
      name: "Aura Estética & Salón",
      slug: "aura-estetica",
      category: "Salón de belleza y estética",
      description:
        "Especialistas en colorimetría, tratamientos capilares, manicure ruso y cuidado facial personalizado.",
      phone: "+57 300 456 7890",
      whatsapp: "573004567890",
      address: "Calle 85 #14-32, Local 2",
      city: "Bogotá",
      accentColor: "#be185d",
      openTime: "09:00",
      closeTime: "19:00",
      slotInterval: 30,
      workingDays: "1,2,3,4,5,6",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@auraestetica.com" },
    update: {},
    create: {
      salonId: aura.id,
      name: "Camila Restrepo",
      email: "admin@auraestetica.com",
      passwordHash,
      role: "OWNER",
    },
  });

  // Services for Aura
  const auraServiceDefs = [
    {
      name: "Corte y Cepillado",
      category: "Cabello",
      description: "Diagnóstico capilar, lavado hidratante, corte estilizado y cepillado.",
      durationMin: 45,
      price: 55000,
    },
    {
      name: "Balayage & Matización",
      category: "Color",
      description: "Técnica personalizada de iluminación con protección capilar.",
      durationMin: 120,
      price: 220000,
    },
    {
      name: "Manicure Semipermanente",
      category: "Uñas",
      description: "Limpieza de cutícula, nivelación y esmaltado de larga duración.",
      durationMin: 60,
      price: 48000,
    },
    {
      name: "Limpieza Facial Profunda",
      category: "Estética Facial",
      description: "Exfoliación, extracción suave, alta frecuencia y mascarilla calmante.",
      durationMin: 60,
      price: 95000,
    },
    {
      name: "Diseño y Laminado de Cejas",
      category: "Mirada",
      description: "Perfilado con visagismo, laminado y nutrición con keratina.",
      durationMin: 45,
      price: 65000,
    },
  ];

  const existingAuraServices = await prisma.service.findMany({ where: { salonId: aura.id } });
  const auraServices =
    existingAuraServices.length > 0
      ? existingAuraServices
      : await Promise.all(
          auraServiceDefs.map((s) =>
            prisma.service.create({ data: { salonId: aura.id, ...s } })
          )
        );

  const auraStaffDefs = [
    { name: "Valentina Gómez", specialty: "Estilista & Colorista", phone: "+57 301 111 2233" },
    { name: "Sofía Morales", specialty: "Cosmetóloga Facial", phone: "+57 301 222 3344" },
    { name: "Daniela Ríos", specialty: "Especialista en Uñas y Cejas", phone: "+57 301 333 4455" },
  ];

  const existingAuraStaff = await prisma.staff.findMany({ where: { salonId: aura.id } });
  const auraStaff =
    existingAuraStaff.length > 0
      ? existingAuraStaff
      : await Promise.all(
          auraStaffDefs.map((st) =>
            prisma.staff.create({ data: { salonId: aura.id, ...st } })
          )
        );

  const auraClientDefs = [
    {
      name: "Laura Martínez",
      phone: "3105551001",
      email: "laura.martinez@correo.com",
      notes: "Prefiere tonos fríos en el cabello. Alergia leve a fragancias cítricas.",
    },
    {
      name: "Paula Andrea Silva",
      phone: "3105551002",
      email: "paula.silva@correo.com",
      notes: "Cliente frecuente cada 3 semanas para manicure.",
    },
    {
      name: "Mariana Ospina",
      phone: "3105551003",
      email: "mariana.ospina@correo.com",
      notes: "Piel sensible, usar mascarilla de manzanilla.",
    },
    {
      name: "Juliana Herrera",
      phone: "3105551004",
      email: "juliana.h@correo.com",
      notes: "Suele reservar en horarios de la mañana.",
    },
  ];

  const auraClients = await Promise.all(
    auraClientDefs.map((c) =>
      prisma.client.upsert({
        where: { salonId_phone: { salonId: aura.id, phone: c.phone } },
        update: {},
        create: { salonId: aura.id, ...c },
      })
    )
  );

  const existingAuraAppts = await prisma.appointment.count({ where: { salonId: aura.id } });
  if (existingAuraAppts === 0) {
    const appts = [
      // Past completed appointments (for rich client history)
      {
        code: "BC-1001",
        client: auraClients[0],
        service: auraServices[0],
        staff: auraStaff[0],
        start: makeDate(-21, 10, 0),
        status: "COMPLETED",
        source: "ONLINE",
        notes: "Corte en capas suaves.",
        internalNotes: "Quedó muy satisfecha, recomendó tratamiento hidratante.",
      },
      {
        code: "BC-1002",
        client: auraClients[0],
        service: auraServices[1],
        staff: auraStaff[0],
        start: makeDate(-8, 14, 0),
        status: "COMPLETED",
        source: "PANEL",
        notes: "Retoque de mechas.",
        internalNotes: "Se usó tono 9.1 con oxidante 20 vol.",
      },
      {
        code: "BC-1003",
        client: auraClients[1],
        service: auraServices[2],
        staff: auraStaff[2],
        start: makeDate(-14, 16, 0),
        status: "COMPLETED",
        source: "ONLINE",
        notes: "Color nude rosado.",
        internalNotes: "Uñas naturales cortas.",
      },
      {
        code: "BC-1004",
        client: auraClients[2],
        service: auraServices[3],
        staff: auraStaff[1],
        start: makeDate(-5, 11, 0),
        status: "CANCELLED",
        source: "ONLINE",
        notes: "Tuvo un imprevisto laboral y reagendó.",
        internalNotes: "Canceló con 6 horas de anticipación.",
      },
      // Today's appointments
      {
        code: "BC-2001",
        client: auraClients[3],
        service: auraServices[0],
        staff: auraStaff[0],
        start: makeDate(0, 10, 0),
        status: "CONFIRMED",
        source: "ONLINE",
        notes: "Quiere despunte y ondas suaves.",
      },
      {
        code: "BC-2002",
        client: auraClients[1],
        service: auraServices[2],
        staff: auraStaff[2],
        start: makeDate(0, 11, 30),
        status: "PENDING",
        source: "ONLINE",
        notes: "Retiro de semipermanente anterior + nuevo color.",
      },
      {
        code: "BC-2003",
        client: auraClients[2],
        service: auraServices[3],
        staff: auraStaff[1],
        start: makeDate(0, 15, 0),
        status: "PENDING",
        source: "ONLINE",
        notes: "Primera limpieza facial del mes.",
      },
      {
        code: "BC-2004",
        client: auraClients[0],
        service: auraServices[4],
        staff: auraStaff[2],
        start: makeDate(0, 17, 0),
        status: "CONFIRMED",
        source: "PANEL",
        notes: "Diseño antes de evento el fin de semana.",
      },
      // Tomorrow & upcoming
      {
        code: "BC-3001",
        client: auraClients[0],
        service: auraServices[2],
        staff: auraStaff[2],
        start: makeDate(1, 10, 30),
        status: "PENDING",
        source: "ONLINE",
        notes: "Estilo francés clásico.",
      },
      {
        code: "BC-3002",
        client: auraClients[3],
        service: auraServices[1],
        staff: auraStaff[0],
        start: makeDate(2, 14, 0),
        status: "CONFIRMED",
        source: "ONLINE",
        notes: "Evaluar hidratación profunda.",
      },
    ];

    for (const a of appts) {
      const end = new Date(a.start.getTime() + a.service.durationMin * 60000);
      await prisma.appointment.create({
        data: {
          code: a.code,
          salonId: aura.id,
          clientId: a.client.id,
          serviceId: a.service.id,
          staffId: a.staff.id,
          startTime: a.start,
          endTime: end,
          status: a.status,
          source: a.source,
          priceAtBooking: a.service.price,
          notes: a.notes,
          internalNotes: a.internalNotes,
        },
      });
    }
  }

  // Salon 2: Urbano Barber & Peluquería
  const urbano = await prisma.salon.upsert({
    where: { slug: "urbano-barberia" },
    update: {},
    create: {
      name: "Urbano Barber & Peluquería",
      slug: "urbano-barberia",
      category: "Peluquería y Barbería",
      description:
        "Cortes modernos, perfilado de barba con toalla caliente y tratamientos capilares masculinos y unisex.",
      phone: "+57 315 789 4561",
      whatsapp: "573157894561",
      address: "Av. El Poblado #10-45",
      city: "Medellín",
      accentColor: "#0f766e",
      openTime: "09:00",
      closeTime: "20:00",
      slotInterval: 30,
      workingDays: "1,2,3,4,5,6",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@urbanobarber.com" },
    update: {},
    create: {
      salonId: urbano.id,
      name: "Andrés Cárdenas",
      email: "admin@urbanobarber.com",
      passwordHash,
      role: "OWNER",
    },
  });

  const existingUrbanoServices = await prisma.service.findMany({ where: { salonId: urbano.id } });
  const urbanoServices =
    existingUrbanoServices.length > 0
      ? existingUrbanoServices
      : await Promise.all(
          [
            {
              name: "Corte Fade & Peinado",
              category: "Cabello",
              description: "Degradado de precisión con lavado y acabado mate.",
              durationMin: 30,
              price: 38000,
            },
            {
              name: "Combo Corte + Barba Premium",
              category: "Combos",
              description: "Corte personalizado, perfilado con navaja y toalla caliente.",
              durationMin: 60,
              price: 62000,
            },
            {
              name: "Limpieza Facial Detox",
              category: "Estética",
              description: "Mascarilla de carbón activo e hidratación refrescante.",
              durationMin: 45,
              price: 55000,
            },
          ].map((s) => prisma.service.create({ data: { salonId: urbano.id, ...s } }))
        );

  const existingUrbanoStaff = await prisma.staff.findMany({ where: { salonId: urbano.id } });
  const urbanoStaff =
    existingUrbanoStaff.length > 0
      ? existingUrbanoStaff
      : await Promise.all(
          [
            { name: "Mateo Vargas", specialty: "Master Barber", phone: "+57 316 100 2000" },
            { name: "Sebastián Gil", specialty: "Estilista Unisex", phone: "+57 316 200 3000" },
          ].map((st) => prisma.staff.create({ data: { salonId: urbano.id, ...st } }))
        );

  const urbanoClient = await prisma.client.upsert({
    where: { salonId_phone: { salonId: urbano.id, phone: "3204445566" } },
    update: {},
    create: {
      salonId: urbano.id,
      name: "Carlos Mendoza",
      phone: "3204445566",
      email: "carlos.mendoza@correo.com",
      notes: "Le gusta fade medio con tijera arriba.",
    },
  });

  const existingUrbanoAppts = await prisma.appointment.count({ where: { salonId: urbano.id } });
  if (existingUrbanoAppts === 0) {
    const start = makeDate(0, 16, 0);
    await prisma.appointment.create({
      data: {
        code: "BC-4001",
        salonId: urbano.id,
        clientId: urbanoClient.id,
        serviceId: urbanoServices[1].id,
        staffId: urbanoStaff[0].id,
        startTime: start,
        endTime: new Date(start.getTime() + urbanoServices[1].durationMin * 60000),
        status: "PENDING",
        source: "ONLINE",
        priceAtBooking: urbanoServices[1].price,
        notes: "Barba perfilada corta.",
      },
    });
  }

  console.log("Seed completado con éxito.");
  console.log("Cuenta demo 1: admin@auraestetica.com / demo1234 (slug: aura-estetica)");
  console.log("Cuenta demo 2: admin@urbanobarber.com / demo1234 (slug: urbano-barberia)");
}

main()
  .catch((e) => {
    console.error("Error al sembrar datos:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
