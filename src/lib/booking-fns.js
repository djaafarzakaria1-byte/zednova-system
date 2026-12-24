import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CLINIC_PASSWORD } from "@/lib/clinicAuth";
import { LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC } from "@/lib/levantaloAuth";
import { addDaysISO, isoDate, riyadhDate } from "@/lib/whatsappConfig";

const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"];
// Clinic-template bookings stay in the clinic dashboard and are hidden from the agency CRM.
const CLIENT_CLINICS = [LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC];

function requireClinic(password) {
  if (password !== CLINIC_PASSWORD) {
    const err = new Error("unauthorized");
    err.status = 401;
    throw err;
  }
}

function normalizeDate(value) {
  const v = String(value || "").trim();
  const masked = v.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (masked) return `${masked[3]}-${masked[2]}-${masked[1]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  return "";
}

function normalizeTime(value) {
  const v = String(value || "").trim();
  return /^\d{2}:\d{2}$/.test(v) ? v : "";
}

function digits(phone) {
  return String(phone || "").replace(/\D/g, "");
}

// Public booking forms (main site + Levantalo demo): records a web-sourced appointment.
export const createWebBooking = createServerFn({ method: "POST" })
  .validator(
    z.object({
      full_name: z.string().min(1).max(120),
      phone: z.string().min(5).max(30),
      service: z.string().max(120).optional(),
      date: z.string().max(20).optional(),
      time: z.string().max(10).optional(),
      clinic: z.string().max(120).optional(),
      notes: z.string().max(500).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole;
    const phone = digits(data.phone);
    const date = normalizeDate(data.date);
    const time = normalizeTime(data.time);
    const service = (data.service || "").trim();

    const found = await svc.entities.Patient.filter({ phone }, { limit: 1 });
    const existing = (Array.isArray(found) ? found : found.items || [])[0];
    const patient = existing
      ? await svc.entities.Patient.update(existing.id, {
          full_name: data.full_name.trim(),
          service: service || existing.service || "",
        })
      : await svc.entities.Patient.create({
          full_name: data.full_name.trim(),
          phone,
          service,
          notes: data.notes || "",
          source: "web",
        });

    const appointment = await svc.entities.Appointment.create({
      patient_id: patient?.id || "",
      patient_name: data.full_name.trim(),
      phone,
      service,
      date,
      time,
      status: "pending",
      source: "web",
      notes: data.notes || "",
      reminder_sent: false,
      followup_sent: false,
      clinic: data.clinic || "",
    });

    return { appointmentId: appointment?.id || "", patientId: patient?.id || "" };
  });

// Simulator: runs one inbound patient message through the chat engine.
export const simulateInbound = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string().max(80),
      phone: z.string().min(5).max(30),
      body: z.string().min(1).max(1000),
      name: z.string().max(80).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const { runEngine } = await import("@/lib/whatsapp-engine.server");
    const svc = context.getBase44().asServiceRole;
    const result = await runEngine(svc, {
      phone: data.phone,
      body: data.body,
      name: data.name || "",
    });
    return {
      replies: result.replies || [],
      intent: result.intent || "",
      needsHuman: Boolean(result.needsHuman),
      appointmentId: result.appointmentId || "",
    };
  });

export const resetConversation = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), phone: z.string().min(5).max(30) }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const phone = digits(data.phone);
    const page = await svc.entities.Conversation.filter({ phone }, { limit: 10 });
    const rows = Array.isArray(page) ? page : page.items || [];
    for (const row of rows) {
      await svc.entities.Conversation.update(row.id, {
        stage: "new",
        mode: "booking",
        service: "",
        offered_slots: [],
        intent: "",
      });
    }
    return { ok: true };
  });

export const listAppointments = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string().max(80),
      status: z.string().max(20).optional(),
      dateFrom: z.string().max(20).optional(),
      dateTo: z.string().max(20).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const query = { clinic: { $nin: CLIENT_CLINICS } };
    if (data.status && data.status !== "all") query.status = data.status;
    if (data.dateFrom || data.dateTo) {
      query.date = {};
      if (data.dateFrom) query.date.$gte = data.dateFrom;
      if (data.dateTo) query.date.$lte = data.dateTo;
    }
    const page = await svc.entities.Appointment.filter(query, { sort: "date", limit: 300 });
    const rows = Array.isArray(page) ? page : page.items || [];
    return rows.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  });

export const updateAppointmentStatus = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password: z.string().max(80),
      id: z.string().min(1).max(80),
      status: z.enum(STATUSES),
    }),
  )
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    return svc.entities.Appointment.update(data.id, { status: data.status });
  });

export const getBookingStats = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80) }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const today = isoDate(riyadhDate());
    const weekEnd = isoDate(addDaysISO(today, 6));
    const page = await svc.entities.Appointment.list({ sort: "-date", limit: 500 });
    const all = Array.isArray(page) ? page : page.items || [];
    const rows = all.filter((a) => !CLIENT_CLINICS.includes(a.clinic));
    const active = (a) => !["cancelled", "no_show"].includes(a.status || "pending");
    return {
      today: rows.filter((a) => a.date === today && active(a)).length,
      week: rows.filter((a) => a.date >= today && a.date <= weekEnd && active(a)).length,
      pending: rows.filter((a) => (a.status || "pending") === "pending").length,
      confirmed: rows.filter((a) => a.status === "confirmed").length,
      completed: rows.filter((a) => a.status === "completed").length,
      total: rows.length,
    };
  });

export const listMessageLog = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), phone: z.string().max(30).optional() }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const query = data.phone ? { phone: digits(data.phone) } : null;
    const page = query
      ? await svc.entities.MessageLog.filter(query, { sort: "-created_date", limit: 100 })
      : await svc.entities.MessageLog.list({ sort: "-created_date", limit: 100 });
    return Array.isArray(page) ? page : page.items || [];
  });