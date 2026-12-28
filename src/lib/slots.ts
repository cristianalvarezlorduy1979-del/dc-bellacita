import { prisma } from "./prisma";

export interface TimeSlot {
  time: string; // "HH:MM"
  iso: string;
  available: boolean;
  availableStaffIds: string[];
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutesToHHMM(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function buildLocalDate(dateStr: string, minutesFromMidnight: number): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const hours = Math.floor(minutesFromMidnight / 60);
  const minutes = minutesFromMidnight % 60;
  return new Date(year, (month || 1) - 1, day || 1, hours, minutes, 0, 0);
}

function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export async function getAvailableSlots(params: {
  salonId: string;
  dateStr: string; // "YYYY-MM-DD"
  durationMin: number;
  staffId?: string | null;
}): Promise<{ slots: TimeSlot[]; closed: boolean; reason?: string }> {
  const { salonId, dateStr, durationMin, staffId } = params;

  const salon = await prisma.salon.findUnique({
    where: { id: salonId },
    include: {
      staff: {
        where: { active: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!salon) {
    return { slots: [], closed: true, reason: "Salón no encontrado" };
  }

  const dayStart = buildLocalDate(dateStr, 0);
  const dayEnd = buildLocalDate(dateStr, 24 * 60);
  const dayOfWeek = dayStart.getDay(); // 0 = Sun .. 6 = Sat

  const workingDays = salon.workingDays
    .split(",")
    .map((d) => Number(d.trim()))
    .filter((d) => !Number.isNaN(d));

  if (!workingDays.includes(dayOfWeek)) {
    return {
      slots: [],
      closed: true,
      reason: "El salón no atiende este día.",
    };
  }

  const activeAppointments = await prisma.appointment.findMany({
    where: {
      salonId,
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { lt: dayEnd },
      endTime: { gt: dayStart },
    },
    select: {
      id: true,
      staffId: true,
      startTime: true,
      endTime: true,
    },
  });

  const openMin = parseTimeToMinutes(salon.openTime);
  const closeMin = parseTimeToMinutes(salon.closeTime);
  const interval = Math.max(15, salon.slotInterval || 30);

  const now = new Date();
  const minBookingTime = new Date(now.getTime() + 15 * 60000); // 15 min buffer

  const candidateStaff = staffId
    ? salon.staff.filter((s) => s.id === staffId)
    : salon.staff;

  const slots: TimeSlot[] = [];

  for (let min = openMin; min + durationMin <= closeMin; min += interval) {
    const slotStart = buildLocalDate(dateStr, min);
    const slotEnd = new Date(slotStart.getTime() + durationMin * 60000);

    if (slotStart < minBookingTime) {
      slots.push({
        time: formatMinutesToHHMM(min),
        iso: slotStart.toISOString(),
        available: false,
        availableStaffIds: [],
      });
      continue;
    }

    if (candidateStaff.length === 0) {
      // No staff configured: allow 1 booking per slot globally
      const conflict = activeAppointments.some((a) =>
        intervalsOverlap(slotStart, slotEnd, a.startTime, a.endTime)
      );
      slots.push({
        time: formatMinutesToHHMM(min),
        iso: slotStart.toISOString(),
        available: !conflict,
        availableStaffIds: [],
      });
    } else {
      const freeStaffIds: string[] = [];
      for (const st of candidateStaff) {
        const hasConflict = activeAppointments.some(
          (a) =>
            (a.staffId === st.id || a.staffId === null) &&
            intervalsOverlap(slotStart, slotEnd, a.startTime, a.endTime)
        );
        if (!hasConflict) {
          freeStaffIds.push(st.id);
        }
      }
      slots.push({
        time: formatMinutesToHHMM(min),
        iso: slotStart.toISOString(),
        available: freeStaffIds.length > 0,
        availableStaffIds: freeStaffIds,
      });
    }
  }

  return { slots, closed: false };
}

export async function generateBookingCode(): Promise<string> {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 10; attempt++) {
    let suffix = "";
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const code = `BC-${suffix}`;
    const existing = await prisma.appointment.findUnique({ where: { code } });
    if (!existing) return code;
  }
  return `BC-${Date.now().toString(36).toUpperCase().slice(-5)}`;
}
