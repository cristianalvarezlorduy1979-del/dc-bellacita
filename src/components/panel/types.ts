import { AppointmentStatus } from "@/lib/format";

export interface PanelUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface PanelSalon {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  phone: string;
  whatsapp: string | null;
  address: string;
  city: string;
  accentColor: string;
  openTime: string;
  closeTime: string;
  slotInterval: number;
  workingDays: string;
}

export interface PanelService {
  id: string;
  name: string;
  category: string;
  description: string | null;
  durationMin: number;
  price: number;
  active: boolean;
}

export interface PanelStaff {
  id: string;
  name: string;
  specialty: string;
  phone: string | null;
  active: boolean;
}

export interface PanelAppointment {
  id: string;
  code: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  source: string;
  priceAtBooking: number;
  notes: string | null;
  internalNotes: string | null;
  client: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    notes: string | null;
  };
  service: {
    id: string;
    name: string;
    durationMin: number;
    price: number;
    category: string;
  };
  staff: {
    id: string;
    name: string;
    specialty: string;
  } | null;
}

export interface PanelClientSummary {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  totalAppointments: number;
  completedCount: number;
  pendingCount: number;
  totalSpent: number;
  lastVisit: string | null;
  lastServiceName: string | null;
}

export interface PanelClientDetail {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  appointments: {
    id: string;
    code: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
    source: string;
    priceAtBooking: number;
    notes: string | null;
    internalNotes: string | null;
    service: { name: string; durationMin: number; category: string };
    staff: { name: string } | null;
  }[];
}
