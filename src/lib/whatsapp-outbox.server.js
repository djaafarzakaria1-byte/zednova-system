import { secrets } from "base44:runtime";
import { WA_CLINIC, appointmentMs, formatDayLabel, formatTimeLabel } from "@/lib/whatsappConfig";

function readSecret(name) {
  try {
    return secrets.get(name) || "";
  } catch {
    return "";
  }
}

export function providerConfigured() {
  return Boolean(readSecret("WHATSAPP_TOKEN") && readSecret("WHATSAPP_PHONE_NUMBER_ID"));
}

export async function sendWhatsapp(phone, body) {
  const token = readSecret("WHATSAPP_TOKEN");
  const phoneNumberId = readSecret("WHATSAPP_PHONE_NUMBER_ID");
  if (!token || !phoneNumberId) {
    return { status: "queued", provider_response: "no_provider" };
  }
  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phone,
        type: "text",
        text: { preview_url: true, body },
      }),
    });
    const raw = await res.text();
    return { status: res.ok ? "sent" : "failed", provider_response: raw.slice(0, 500) };
  } catch (error) {
    return { status: "failed", provider_response: String(error?.message || error).slice(0, 500) };
  }
}

export async function logInbound(svc, { phone, body, intent = "", status = "received", appointmentId = "" }) {
  return svc.entities.MessageLog.create({
    phone,
    direction: "in",
    body,
    intent,
    appointment_id: appointmentId || "",
    status,
    provider_response: "",
  });
}

export async function deliverMessage(svc, { phone, body, intent = "", appointmentId = "" }) {
  const result = await sendWhatsapp(phone, body);
  const log = await svc.entities.MessageLog.create({
    phone,
    direction: "out",
    body,
    intent,
    appointment_id: appointmentId || "",
    status: result.status,
    provider_response: result.provider_response,
  });
  return { ...result, log };
}

// Sends every queued message once a WhatsApp provider is connected.
export async function flushQueuedMessages(svc) {
  if (!providerConfigured()) return { flushed: 0, skipped: true };
  const page = await svc.entities.MessageLog.filter(
    { direction: "out", status: "queued" },
    { sort: "created_date", limit: 50 },
  );
  const rows = Array.isArray(page) ? page : page.items || [];
  let flushed = 0;
  for (const row of rows) {
    const result = await sendWhatsapp(row.phone, row.body);
    if (result.status === "queued") break;
    await svc.entities.MessageLog.update(row.id, {
      status: result.status,
      provider_response: result.provider_response,
    });
    flushed += 1;
  }
  return { flushed, skipped: false };
}

function appointmentLine(appt) {
  return `${formatDayLabel(appt.date)} — ${formatTimeLabel(appt.time)}`;
}

function reminderText(appt) {
  const name = appt.patient_name ? ` ${appt.patient_name}` : "";
  return `تذكير بموعدك${name} في ${WA_CLINIC.name}:\nالخدمة: ${appt.service || "—"}\nالموعد: ${appointmentLine(appt)}\nالعنوان: ${WA_CLINIC.address}\nإذا تبغى تأجل أو تلغي، اكتب لنا هنا.`;
}

function followupText(appt) {
  const name = appt.patient_name ? ` ${appt.patient_name}` : "";
  return `هلا${name} 👋\nنتمنى زيارتك في ${WA_CLINIC.name} كانت موفقة.\nإذا عندك أي استفسار أو تبغى تحجز موعد متابعة، اكتب لنا هنا.`;
}

// Reminders 24h before the appointment and follow-ups after the visit.
export async function processReminders(svc) {
  const now = Date.now();
  const result = { reminders: 0, followups: 0, flushed: 0 };

  const flushed = await flushQueuedMessages(svc);
  result.flushed = flushed.flushed || 0;

  const page = await svc.entities.Appointment.filter(
    { status: { $in: ["pending", "confirmed", "completed"] } },
    { sort: "date", limit: 200 },
  );
  const rows = Array.isArray(page) ? page : page.items || [];

  for (const appt of rows) {
    const ts = appointmentMs(appt.date, appt.time || "00:00");
    if (ts === null) continue;
    const hoursTo = (ts - now) / 3600000;
    const hoursSince = (now - ts) / 3600000;

    if (!appt.reminder_sent && hoursTo > 0 && hoursTo <= 24 && ["pending", "confirmed"].includes(appt.status)) {
      await deliverMessage(svc, {
        phone: appt.phone,
        body: reminderText(appt),
        intent: "reminder",
        appointmentId: appt.id,
      });
      await svc.entities.Appointment.update(appt.id, { reminder_sent: true });
      result.reminders += 1;
      continue;
    }

    const followupDue =
      !appt.followup_sent && (appt.status === "completed" || (appt.status === "confirmed" && hoursSince >= 2));
    if (followupDue) {
      await deliverMessage(svc, {
        phone: appt.phone,
        body: followupText(appt),
        intent: "followup",
        appointmentId: appt.id,
      });
      await svc.entities.Appointment.update(appt.id, { followup_sent: true });
      result.followups += 1;
    }
  }

  return result;
}