import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC, LEVANTALO_PASSWORD } from "@/lib/levantaloAuth";
import { formatDayLabel, formatTimeLabel } from "@/lib/whatsappConfig";

const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"];
const CLINIC_KEYS = [LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC];

function requireClinic(password) {
  if (password !== LEVANTALO_PASSWORD) {
    const err = new Error("unauthorized");
    err.status = 401;
    throw err;
  }
}

function notFound() {
  const err = new Error("not_found");
  err.status = 404;
  return err;
}

function digitsPhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d.startsWith("966")) {
    if (d.startsWith("0")) d = `966${d.slice(1)}`;
    else if (d.length === 9 && d.startsWith("5")) d = `966${d}`;
  }
  return d;
}

async function clinicAppointment(svc, id) {
  const appt = await svc.entities.Appointment.get(id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
  if (!appt || !CLINIC_KEYS.includes(appt.clinic)) throw notFound();
  return appt;
}

// Clinic dashboard bookings: only this clinic's appointments, never other clinics or agency data.
export const listClinicAppointments = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80) }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const page = await svc.entities.Appointment.filter(
      { clinic: { $in: CLINIC_KEYS } },
      { sort: "date", limit: 300 },
    );
    const rows = Array.isArray(page) ? page : page.items || [];
    return rows.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  });

export const updateClinicAppointmentStatus = createServerFn({ method: "POST" })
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
    const appt = await clinicAppointment(svc, data.id);
    const updated = await svc.entities.Appointment.update(data.id, { status: data.status });
    const { notifyAutomation } = await import("@/lib/automation.server");
    await notifyAutomation("clinic_appointment_status", {
      appointment_id: appt.id,
      phone: appt.phone,
      status: data.status,
    });
    return updated;
  });

function reminderBody(brand, appt) {
  const name = appt.patient_name ? ` ${appt.patient_name}` : "";
  return `تذكير بموعدك${name} في ${brand.nameAr}:\nالخدمة: ${appt.service || "—"}\nالموعد: ${formatDayLabel(appt.date)} — ${formatTimeLabel(appt.time)}\nالعنوان: ${brand.addressAr || ""}\nإذا تبغى تأجل أو تلغي، اكتب لنا هنا.`;
}

function followupBody(brand, appt) {
  const name = appt.patient_name ? ` ${appt.patient_name}` : "";
  return `هلا${name} 👋\nنتمنى زيارتك في ${brand.nameAr} كانت موفقة.\nإذا عندك أي استفسار أو تبغى تحجز موعد متابعة، اكتب لنا هنا.`;
}

export const sendClinicReminder = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const appt = await clinicAppointment(svc, data.id);
    const { loadClinicBrand } = await import("@/lib/clinic-agent.server");
    const { deliverMessage } = await import("@/lib/whatsapp-outbox.server");
    const { notifyAutomation } = await import("@/lib/automation.server");
    const brand = await loadClinicBrand(svc);
    const res = await deliverMessage(svc, {
      phone: digitsPhone(appt.phone),
      body: reminderBody(brand, appt),
      intent: "reminder",
      appointmentId: appt.id,
    });
    await svc.entities.Appointment.update(appt.id, { reminder_sent: true });
    await notifyAutomation("clinic_reminder_sent", { appointment_id: appt.id, phone: appt.phone });
    return { status: res.status };
  });

export const sendClinicFollowup = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const appt = await clinicAppointment(svc, data.id);
    const { loadClinicBrand } = await import("@/lib/clinic-agent.server");
    const { deliverMessage } = await import("@/lib/whatsapp-outbox.server");
    const { notifyAutomation } = await import("@/lib/automation.server");
    const brand = await loadClinicBrand(svc);
    const res = await deliverMessage(svc, {
      phone: digitsPhone(appt.phone),
      body: followupBody(brand, appt),
      intent: "followup",
      appointmentId: appt.id,
    });
    await svc.entities.Appointment.update(appt.id, { followup_sent: true });
    await notifyAutomation("clinic_followup_sent", { appointment_id: appt.id, phone: appt.phone });
    return { status: res.status };
  });

export const listClinicMessages = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), phone: z.string().max(30).optional() }))
  .handler(async ({ data, context }) => {
    requireClinic(data.password);
    const svc = context.getBase44().asServiceRole;
    const apptPage = await svc.entities.Appointment.filter(
      { clinic: { $in: CLINIC_KEYS } },
      { sort: "-date", limit: 300 },
    );
    const appts = Array.isArray(apptPage) ? apptPage : apptPage.items || [];
    const phones = new Set();
    const addVariants = (raw) => {
      const d = String(raw || "").replace(/\D/g, "");
      if (!d) return;
      phones.add(d);
      if (d.startsWith("0")) phones.add(`966${d.slice(1)}`);
      if (d.startsWith("966")) phones.add(`0${d.slice(3)}`);
    };
    for (const a of appts) addVariants(a.phone);

    let list = [...phones];
    if (data.phone) {
      const d = String(data.phone).replace(/\D/g, "");
      const only = new Set([d]);
      only.add(d.startsWith("0") ? `966${d.slice(1)}` : d);
      only.add(d.startsWith("966") ? `0${d.slice(3)}` : d);
      list = list.filter((p) => only.has(p));
    }
    if (!list.length) return [];

    const page = await svc.entities.MessageLog.filter(
      { phone: { $in: list.slice(0, 100) } },
      { sort: "-created_date", limit: 100 },
    );
    return Array.isArray(page) ? page : page.items || [];
  });

export const clinicAgentStatus = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80) }))
  .handler(async ({ data }) => {
    requireClinic(data.password);
    const { providerConfigured } = await import("@/lib/whatsapp-outbox.server");
    return { aiReady: true, provider: providerConfigured(), model: "Gemini" };
  });

export const simulateClinicAgent = createServerFn({ method: "POST" })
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
    const { runClinicAgent } = await import("@/lib/clinic-agent.server");
    return runClinicAgent(context.getBase44().asServiceRole, {
      phone: data.phone,
      body: data.body,
      name: data.name || "",
    });
  });