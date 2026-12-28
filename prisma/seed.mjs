import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function makeDate(dayOffset, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  const existingSalons = await prisma.salon.count();
  if (existingSalons > 0) {
    console.log("La base de datos ya tiene salones registrados. Omitiendo seed.");
    return;
  }

  console.log("Sembrando datos iniciales de BellaCita en PostgreSQL...");

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const aura = await prisma.salon.create({
    data: {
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

  await prisma.user.create({
    data: {
      salonId: aura.id,
      name: "Camila Restrepo",
      email: "admin@auraestetica.com",
      passwordHash,
      role: "OWNER",
    },
  });

  const auraServices = await Promise.all(
    [
      {
        name: "Corte y Cepillado",
        category: "Cabello",
        description:
          "Diagnóstico capilar, lavado hidratante, corte estilizado y cepillado.",
        durationMin: 45,
        price: 55000,
      },
      {
        name: "Balayage & Matización",
        category: "Color",
        description:
          "Técnica personalizada de iluminación con protección capilar.",
        durationMin: 120,
        price: 220000,
      },
      {
        name: "Manicure Semipermanente",
        category: "Uñas",
        description:
          "Limpieza de cutícula, nivelación y esmaltado de larga duración.",
        durationMin: 60,
        price: 48000,
      },
      {
        name: "Limpieza Facial Profunda",
        category: "Estética Facial",
        description:
          "Exfoliación, extracción suave, alta frecuencia y mascarilla calmante.",
        durationMin: 60,
        price: 95000,
      },
      {
        name: "Diseño y Laminado de Cejas",
        category: "Mirada",
        description:
          "Perfilado con visagismo, laminado y nutrición con keratina.",
        durationMin: 45,
        price: 65000,
      },
    ].map((s) => prisma.service.create({ data: { salonId: aura.id, ...s } }))
  );

  const auraStaff = await Promise.all(
    [
      {
        name: "Valentina Gómez",
        specialty: "Estilista & Colorista",
        phone: "+57 301 111 2233",
      },
      {
        name: "Sofía Morales",
        specialty: "Cosmetóloga Facial",
        phone: "+57 301 222 3344",
      },
      {
        name: "Daniela Ríos",
        specialty: "Especialista en Uñas y Cejas",
        phone: "+57 301 333 4455",
      },
    ].map((st) => prisma.staff.create({ data: { salonId: aura.id, ...st } }))
  );

  const auraClients = await Promise.all(
    [
      {
        name: "Laura Martínez",
        phone: "3105551001",
        email: "laura.martinez@correo.com",
        notes:
          "Prefiere tonos fríos en el cabello. Alergia leve a fragancias cítricas.",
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
    ].map((c) => prisma.client.create({ data: { salonId: aura.id, ...c } }))
  );

  const appts = [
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
      code: "BC-3001",
      client: auraClients[0],
      service: auraServices[2],
      staff: auraStaff[2],
      start: makeDate(1, 10, 30),
      status: "PENDING",
      source: "ONLINE",
      notes: "Estilo francés clásico.",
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
        internalNotes: a.internalNotes || null,
      },
    });
  }

  const urbano = await prisma.salon.create({
    data: {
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

  await prisma.user.create({
    data: {
      salonId: urbano.id,
      name: "Andrés Cárdenas",
      email: "admin@urbanobarber.com",
      passwordHash,
      role: "OWNER",
    },
  });

  const urbanoServices = await Promise.all(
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
        description:
          "Corte personalizado, perfilado con navaja y toalla caliente.",
        durationMin: 60,
        price: 62000,
      },
    ].map((s) => prisma.service.create({ data: { salonId: urbano.id, ...s } }))
  );

  const urbanoStaff = await prisma.staff.create({
    data: {
      salonId: urbano.id,
      name: "Mateo Vargas",
      specialty: "Master Barber",
      phone: "+57 316 100 2000",
    },
  });

  const urbanoClient = await prisma.client.create({
    data: {
      salonId: urbano.id,
      name: "Carlos Mendoza",
      phone: "3204445566",
      email: "carlos.mendoza@correo.com",
      notes: "Le gusta fade medio con tijera arriba.",
    },
  });

  const start = makeDate(0, 16, 0);
  await prisma.appointment.create({
    data: {
      code: "BC-4001",
      salonId: urbano.id,
      clientId: urbanoClient.id,
      serviceId: urbanoServices[1].id,
      staffId: urbanoStaff.id,
      startTime: start,
      endTime: new Date(
        start.getTime() + urbanoServices[1].durationMin * 60000
      ),
      status: "PENDING",
      source: "ONLINE",
      priceAtBooking: urbanoServices[1].price,
      notes: "Barba perfilada corta.",
    },
  });

  console.log("Seed inicial de PostgreSQL completado con éxito.");
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
