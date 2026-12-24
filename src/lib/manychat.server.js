// Shared helpers for the ManyChat public API routes (/api/public-routes/mc-*).
import { secrets } from "base44:runtime";
import {
  WA_CLINIC,
  addDaysISO,
  appointmentMs,
  formatDayLabel,
  formatTimeLabel,
  isoDate,
  openHours,
  parseISODate,
  riyadhDate,
} from "@/lib/whatsappConfig";

const pad2 = (n) => String(n).padStart(2, "0");
const SLOT_LEAD_MS = 60 * 60 * 1000;

function mcSecret() {
  try {
    return secrets.get("MC_SHARED_KEY") || "";
  } catch {
    return "";
  }
}

function keyMatches(given, expected) {
  if (!expected || !given || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export function fail(status, code, ar, en) {
  return Response.json({ ok: false, error: code, message_ar: ar, message_en: en }, { status });
}

// Returns a 401 Response when the x-mc-key header is missing or wrong, otherwise null.
export function checkMcKey(request) {
  if (keyMatches(request.headers.get("x-mc-key") || "", mcSecret())) return null;
  return fail(401, "unauthorized", "مفتاح الربط غير صحيح أو غير موجود", "Missing or invalid x-mc-key");
}

export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export function badJsonResponse() {
  return fail(400, "invalid_json", "صيغة الطلب غير صحيحة", "Invalid JSON body");
}

// ---------- phone ----------
export function normalizeSaudiPhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d.startsWith("966")) {
    if (d.startsWith("0")) d = `966${d.slice(1)}`;
    else if (d.length === 9 && d.startsWith("5")) d = `966${d}`;
  }
  return /^9665\d{8}$/.test(d) ? d : "";
}

function phoneKey(raw) {
  return normalizeSaudiPhone(raw) || String(raw || "").replace(/\D/g, "");
}

function invalidPhone() {
  return fail(400, "invalid_phone", "الرقم غير صحيح، أرسل رقم جوال سعودي مثل 9665XXXXXXXX", "Invalid phone number, send a Saudi mobile like 9665XXXXXXXX");
}

// Legacy web-form rows may be stored as 05XXXXXXXX while ManyChat sends 9665XXXXXXXX.
function phoneVariants(phone) {
  return [phone, `0${phone.slice(3)}`];
}

// ---------- slots ----------
function normalizeTime(value) {
  const match = String(value || "").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return "";
  return `${pad2(h)}:${pad2(m)}`;
}

export async function bookedSlots(svc, excludeId = "") {
  const todayIso = isoDate(riyadhDate());
  const page = await svc.entities.Appointment.filter(
    { status: { $in: ["pending", "confirmed"] }, date: { $gte: todayIso } },
    { sort: "date", limit: 500 },
  );
  const rows = Array.isArray(page) ? page : page.items || [];
  return rows
    .filter((a) => a.id !== excludeId && a.date)
    .map((a) => `${a.date} ${String(a.time || "00:00").slice(0, 5)}`);
}

export function upcomingSlots({ booked = [], count = 5, days = 7, nowMs = Date.now() }) {
  const todayIso = isoDate(riyadhDate(nowMs));
  const bookedSet = new Set(booked);
  const out = [];
  for (let offset = 0; offset < days && out.length < count; offset += 1) {
    const day = addDaysISO(todayIso, offset);
    if (!day) continue;
    const dayIso = isoDate(day);
    const hours = openHours(day.dow);
    if (!hours) continue;
    for (let h = hours[0]; h < hours[1] && out.length < count; h += 1) {
      const time = `${pad2(h)}:00`;
      const ts = appointmentMs(dayIso, time);
      if (ts === null || ts - nowMs < SLOT_LEAD_MS) continue;
      if (bookedSet.has(`${dayIso} ${time}`)) continue;
      out.push({ date: dayIso, time, day_label: formatDayLabel(dayIso), time_label: formatTimeLabel(time) });
    }
  }
  return out;
}

export async function checkSlot(svc, { date, time, excludeId = "" }) {
  const dateStr = String(date || "").trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? parseISODate(dateStr) : null;
  if (!parsed) {
    return { error: fail(400, "invalid_date", "التاريخ غير صحيح، استخدم الصيغة YYYY-MM-DD", "Invalid date, use YYYY-MM-DD") };
  }
  const day = addDaysISO(dateStr, 0);
  if (!day || isoDate(day) !== dateStr) {
    return { error: fail(400, "invalid_date", "التاريخ غير صحيح، استخدم الصيغة YYYY-MM-DD", "Invalid date, use YYYY-MM-DD") };
  }

  const timeStr = normalizeTime(time);
  if (!timeStr) {
    return { error: fail(400, "invalid_time", "الوقت غير صحيح، استخدم الصيغة HH:MM", "Invalid time, use HH:MM") };
  }

  const todayIso = isoDate(riyadhDate());
  if (dateStr < todayIso) {
    return { error: fail(400, "past_date", "هذا التاريخ قد مضى", "This date is in the past") };
  }

  const hours = openHours(day.dow);
  if (!hours) {
    return { error: fail(400, "closed_day", "العيادة مغلقة في هذا اليوم (الجمعة)", "The clinic is closed on this day (Friday)") };
  }

  const h = Number(timeStr.slice(0, 2));
  if (h < hours[0] || h >= hours[1]) {
    return {
      error: fail(
        400,
        "outside_hours",
        `الوقت خارج ساعات الدوام (${pad2(hours[0])}:00 - ${pad2(hours[1])}:00)`,
        `Time is outside clinic hours (${pad2(hours[0])}:00 - ${pad2(hours[1])}:00)`,
      ),
    };
  }

  const ts = appointmentMs(dateStr, timeStr);
  if (ts === null || ts < Date.now()) {
    return { error: fail(400, "past_slot", "هذا الموعد قد مضى", "This slot is in the past") };
  }

  const booked = await bookedSlots(svc, excludeId);
  if (booked.includes(`${dateStr} ${timeStr}`)) {
    return { error: fail(409, "slot_taken", "الموعد محجوز، اختر وقتاً آخر", "This slot is already booked, please choose another time") };
  }
  return { date: dateStr, time: timeStr };
}

// ---------- operations ----------
export async function listMcSlots(svc, body) {
  const service = String(body.service || "").trim().slice(0, 120);
  const requested = Number(body.days);
  const days = Number.isFinite(requested) ? Math.min(30, Math.max(1, Math.floor(requested))) : 7;
  const booked = await bookedSlots(svc);
  const slots = upcomingSlots({ booked, count: 5, days });
  return {
    ok: true,
    service,
    days,
    count: slots.length,
    slots,
    message_ar: slots.length ? "هذي أقرب المواعيد المتاحة" : "لا توجد مواعيد متاحة حالياً، جرب عدد أيام أكثر",
    message_en: slots.length ? "Here are the nearest available slots" : "No available slots right now, try more days",
  };
}

async function findPatient(svc, phone) {
  for (const key of phoneVariants(phone)) {
    const page = await svc.entities.Patient.filter({ phone: key }, { limit: 1 });
    const found = (Array.isArray(page) ? page : page.items || [])[0];
    if (found) return found;
  }
  return null;
}

async function upsertPatient(svc, { phone, name, service }) {
  const existing = await findPatient(svc, phone);
  if (existing) {
    return svc.entities.Patient.update(existing.id, {
      full_name: name || existing.full_name || "",
      service: service || existing.service || "",
    });
  }
  return svc.entities.Patient.create({
    phone,
    full_name: name || "عميل ManyChat",
    service: service || "",
    source: "manychat",
  });
}

export async function bookMc(svc, body) {
  const phone = normalizeSaudiPhone(body.phone);
  if (!phone) return invalidPhone();
  const service = String(body.service || "").trim().slice(0, 120);
  if (!service) return fail(400, "missing_service", "الخدمة غير محددة", "Service is required");
  const name = String(body.name || "").trim().slice(0, 120);

  const checked = await checkSlot(svc, { date: body.date, time: body.time });
  if (checked.error) return checked.error;

  const patient = await upsertPatient(svc, { phone, name, service });
  const patientName = name || patient?.full_name || "عميل ManyChat";

  const appointment = await svc.entities.Appointment.create({
    patient_id: patient?.id || "",
    patient_name: patientName,
    phone,
    service,
    date: checked.date,
    time: checked.time,
    status: "pending",
    source: "manychat",
    notes: "حجز عبر ManyChat",
    reminder_sent: false,
    followup_sent: false,
    clinic: WA_CLINIC.name,
  });

  await svc.entities.MessageLog.create({
    phone,
    direction: "in",
    body: `[ManyChat] طلب حجز موعد: ${service} — ${formatDayLabel(checked.date)} ${formatTimeLabel(checked.time)}`,
    intent: "manychat_booking",
    appointment_id: appointment?.id || "",
    status: "received",
  });

  return {
    ok: true,
    appointment_id: appointment?.id || "",
    date: checked.date,
    time: checked.time,
    service,
    status: "pending",
    day_label: formatDayLabel(checked.date),
    time_label: formatTimeLabel(checked.time),
    message_ar: `تم حجز موعدك ✅ ${formatDayLabel(checked.date)} — ${formatTimeLabel(checked.time)}، والحالة بانتظار تأكيد العيادة`,
    message_en: "Appointment booked successfully and pending clinic confirmation",
  };
}

export async function lookupMc(svc, body) {
  const phone = normalizeSaudiPhone(body.phone);
  if (!phone) return invalidPhone();

  const rows = [];
  for (const key of phoneVariants(phone)) {
    const page = await svc.entities.Appointment.filter({ phone: key }, { sort: "date", limit: 100 });
    rows.push(...(Array.isArray(page) ? page : page.items || []));
  }

  const now = Date.now();
  const next =
    rows
      .filter((a) => ["pending", "confirmed"].includes(a.status || "pending"))
      .filter((a) => {
        const ts = appointmentMs(a.date, a.time);
        return ts !== null && ts >= now;
      })
      .sort((a, b) => (appointmentMs(a.date, a.time) || 0) - (appointmentMs(b.date, b.time) || 0))[0] || null;

  return {
    ok: true,
    appointment: next
      ? {
          id: next.id,
          service: next.service || "",
          date: next.date || "",
          time: next.time || "",
          status: next.status || "pending",
        }
      : null,
    message_ar: next ? "هذا أقرب موعد قادم" : "ما يوجد موعد قادم لهذا الرقم",
    message_en: next ? "This is the nearest upcoming appointment" : "No upcoming appointment for this phone",
  };
}

async function getAppointment(svc, id) {
  try {
    const appt = await svc.entities.Appointment.get(id);
    return appt || null;
  } catch (error) {
    if (error?.status === 404) return null;
    throw error;
  }
}

function appointmentForPhone(appt, phone) {
  if (!appt) return fail(404, "not_found", "الموعد غير موجود", "Appointment not found");
  if (phoneKey(appt.phone) !== phone) {
    return fail(403, "forbidden", "هذا الموعد لا يتبع لهذا الرقم", "This appointment does not belong to this phone");
  }
  return null;
}

export async function cancelMc(svc, body) {
  const phone = normalizeSaudiPhone(body.phone);
  if (!phone) return invalidPhone();
  const id = String(body.appointment_id || "").trim();
  if (!id) return fail(400, "missing_appointment", "رقم الموعد مطلوب", "appointment_id is required");

  const appt = await getAppointment(svc, id);
  const denied = appointmentForPhone(appt, phone);
  if (denied) return denied;
  if (appt.status === "completed") {
    return fail(409, "already_completed", "لا يمكن إلغاء موعد مكتمل", "A completed appointment cannot be cancelled");
  }
  if (appt.status === "cancelled") {
    return {
      ok: true,
      appointment_id: appt.id,
      status: "cancelled",
      message_ar: "الموعد ملغي مسبقاً",
      message_en: "Appointment was already cancelled",
    };
  }

  await svc.entities.Appointment.update(appt.id, { status: "cancelled" });
  return {
    ok: true,
    appointment_id: appt.id,
    status: "cancelled",
    message_ar: "تم إلغاء الموعد ✅",
    message_en: "Appointment cancelled",
  };
}

export async function rescheduleMc(svc, body) {
  const phone = normalizeSaudiPhone(body.phone);
  if (!phone) return invalidPhone();
  const id = String(body.appointment_id || "").trim();
  if (!id) return fail(400, "missing_appointment", "رقم الموعد مطلوب", "appointment_id is required");

  const appt = await getAppointment(svc, id);
  const denied = appointmentForPhone(appt, phone);
  if (denied) return denied;
  if (["cancelled", "completed", "no_show"].includes(appt.status)) {
    return fail(409, "not_active", "الموعد غير نشط، احجز موعداً جديداً", "Appointment is not active, please book a new one");
  }

  const checked = await checkSlot(svc, { date: body.date, time: body.time, excludeId: appt.id });
  if (checked.error) return checked.error;

  await svc.entities.Appointment.update(appt.id, {
    date: checked.date,
    time: checked.time,
    status: "pending",
    reminder_sent: false,
    followup_sent: false,
    notes: `${appt.notes ? `${appt.notes} — ` : ""}تم التأجيل عبر ManyChat`,
  });

  return {
    ok: true,
    appointment_id: appt.id,
    service: appt.service || "",
    date: checked.date,
    time: checked.time,
    status: "pending",
    day_label: formatDayLabel(checked.date),
    time_label: formatTimeLabel(checked.time),
    message_ar: `تم تأجيل موعدك ✅ الموعد الجديد: ${formatDayLabel(checked.date)} — ${formatTimeLabel(checked.time)}، والحالة بانتظار تأكيد العيادة`,
    message_en: "Appointment rescheduled and pending clinic confirmation",
  };
}

export function mcHealth() {
  return {
    ok: true,
    service: "manychat-booking-api",
    clinic: WA_CLINIC.name,
    time: new Date().toISOString(),
  };
}