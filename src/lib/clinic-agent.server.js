// AI WhatsApp receptionist for the clinic template (Levantalo).
// Uses Gemini via the platform Core integration to understand Saudi Arabic,
// then applies booking actions deterministically against the clinic's own records.
import { CLINICS } from "@/lib/demoClinics";
import { LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC } from "@/lib/levantaloAuth";
import {
  appointmentMs,
  formatDayLabel,
  formatTimeLabel,
  isoDate,
  riyadhDate,
  slotCandidates,
} from "@/lib/whatsappConfig";
import { deliverMessage, logInbound } from "@/lib/whatsapp-outbox.server";
import { askLLM } from "@/lib/ai.server";
import { notifyAutomation } from "@/lib/automation.server";

const CLINIC_KEYS = [LEVANTALO_CLINIC_KEY, LEVANTALO_LEGACY_CLINIC];

const BRAND_FALLBACK = {
  ...CLINICS.levantalo,
  eyebrow: "LEVANTALO",
  badgeAr: "مجمع أوركيد سنتر · الصحافة",
  badgeEn: "Orchid Center · Al Sahafah",
};

export function normalizePhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d.startsWith("966")) {
    if (d.startsWith("0")) d = `966${d.slice(1)}`;
    else if (d.length === 9 && d.startsWith("5")) d = `966${d}`;
  }
  return d;
}

function phoneVariants(phone) {
  return phone.startsWith("9665") ? [phone, `0${phone.slice(3)}`] : [phone];
}

export async function loadClinicBrand(svc) {
  try {
    const page = await svc.entities.SiteContent.filter({ key: "levantalo_brand" }, { limit: 1 });
    const row = (Array.isArray(page) ? page : page.items || [])[0];
    return row?.value ? { ...BRAND_FALLBACK, ...row.value } : BRAND_FALLBACK;
  } catch {
    return BRAND_FALLBACK;
  }
}

async function clinicAppointments(svc, phone = "") {
  const query = { clinic: { $in: CLINIC_KEYS } };
  if (phone) query.phone = { $in: phoneVariants(phone) };
  const page = await svc.entities.Appointment.filter(query, { sort: "date", limit: 300 });
  return Array.isArray(page) ? page : page.items || [];
}

function upcomingFrom(rows) {
  const now = Date.now();
  return (
    rows
      .filter((a) => ["pending", "confirmed"].includes(a.status || "pending"))
      .filter((a) => {
        const ts = appointmentMs(a.date, a.time);
        return ts !== null && ts >= now - 3 * 3600 * 1000;
      })
      .sort((a, b) => (appointmentMs(a.date, a.time) || 0) - (appointmentMs(b.date, b.time) || 0))[0] || null
  );
}

async function availableSlots(svc, excludeId = "") {
  const todayIso = isoDate(riyadhDate());
  const rows = await clinicAppointments(svc);
  const booked = rows
    .filter(
      (a) =>
        a.id !== excludeId &&
        a.date &&
        a.date >= todayIso &&
        ["pending", "confirmed"].includes(a.status || "pending"),
    )
    .map((a) => `${a.date} ${String(a.time || "00:00").slice(0, 5)}`);
  return slotCandidates(booked, 5);
}

async function recentMessages(svc, phone) {
  const page = await svc.entities.MessageLog.filter(
    { phone: { $in: phoneVariants(phone) } },
    { sort: "-created_date", limit: 8 },
  );
  const rows = Array.isArray(page) ? page : page.items || [];
  return rows.reverse();
}

async function upsertPatient(svc, { phone, fullName, service }) {
  const page = await svc.entities.Patient.filter({ phone: { $in: phoneVariants(phone) } }, { limit: 1 });
  const existing = (Array.isArray(page) ? page : page.items || [])[0];
  if (existing) {
    return svc.entities.Patient.update(existing.id, {
      full_name: fullName || existing.full_name || "",
      service: service || existing.service || "",
    });
  }
  return svc.entities.Patient.create({
    phone,
    full_name: fullName || "مريض واتساب",
    service: service || "",
    source: "whatsapp",
  });
}

const slotLine = (s) => `${formatDayLabel(s.date)} — ${formatTimeLabel(s.time)}`;
const slotsBlock = (slots) => slots.map((s, i) => `${i + 1}) ${slotLine(s)}`).join("\n");
const slotsBlockForAI = (slots) =>
  slots.map((s, i) => `${i + 1}) ${slotLine(s)} (date=${s.date} time=${s.time})`).join("\n");

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
function latinDigits(value) {
  return String(value || "").replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

function parseTime24(raw) {
  const s = latinDigits(raw).trim();
  if (!s) return "";
  const isPm = /مساء|عصر|ليل|م\b/.test(s);
  const isAm = /صباح/.test(s);
  const full = s.match(/(\d{1,2})\s*[:.]\s*(\d{2})/);
  let h;
  let mi = 0;
  if (full) {
    h = Number(full[1]);
    mi = Number(full[2]);
  } else {
    const bare = s.match(/^(\d{1,2})$/);
    if (!bare) return "";
    h = Number(bare[1]);
  }
  if (isPm && h < 12) h += 12;
  if (isAm && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}

// Matches the AI's chosen slot against the real available list (tolerant to date/time formats).
function matchSlot(slots, rawDate, rawTime) {
  const time = parseTime24(rawTime);
  if (!time) return null;
  const byTime = slots.filter((s) => s.time === time);
  if (!byTime.length) return null;
  if (byTime.length === 1) return byTime[0];
  const dRaw = latinDigits(rawDate);
  const iso = dRaw.match(/\d{4}-\d{2}-\d{2}/);
  if (iso) {
    const hit = byTime.find((s) => s.date === iso[0]);
    if (hit) return hit;
  }
  const dayNum = dRaw.match(/\b(\d{1,2})\b/);
  if (dayNum) {
    const hit = byTime.find((s) => formatDayLabel(s.date).includes(` ${dayNum[1]} `));
    if (hit) return hit;
  }
  return byTime[0];
}

const AGENT_SCHEMA = {
  type: "object",
  properties: {
    intent: { type: "string", enum: ["book", "reschedule", "cancel", "confirm", "info", "human", "other"] },
    reply: { type: "string" },
    service: { type: "string" },
    date: { type: "string" },
    time: { type: "string" },
  },
  required: ["intent", "reply"],
};

function buildSystem(brand, services, slots, upcoming, today) {
  return `أنت موظف الاستقبال الرقمي لعيادة ${brand.nameAr} في الرياض، وتعمل 24 ساعة عبر واتساب.
هوية العيادة:
- الاسم: ${brand.nameAr}
- العنوان: ${brand.addressAr || ""}
- ساعات العمل: ${(brand.hoursAr || []).join(" | ")}
- الخدمات: ${services.join("، ")}
- المزايا: ${(brand.amenitiesAr || []).join(" | ")}
- رابط الخريطة: ${brand.mapUrl || ""}

قواعد الرد:
- اكتب بالعربي السعودي المهني والمهذب، وباختصار (2-4 أسطر).
- لا تذكر أنك ذكاء اصطناعي ولا أي أسماء تقنية أو أدوات.
- لا تخترع أسعاراً: إذا سأل عن السعر قل إن فريق العيادة يوضح السعر قبل الموعد.
- لا تخترع خدمات أو مواعيد غير الموجودة في القوائم أدناه.
- المواعيد المتاحة الآن (عند الحجز أو التأجيل اختر موعداً من هذه القائمة فقط، واكتب date و time بنفس القيم الموجودة بين القوسين):
${slots.length ? slotsBlockForAI(slots) : "لا توجد مواعيد متاحة حالياً، اعتذر بلطف وقل إن الفريق سيتواصل معك."}
- موعد المريض القادم: ${upcoming ? `${upcoming.service || ""} — ${slotLine(upcoming)} (${upcoming.status})` : "لا يوجد"}
- اليوم في الرياض: ${today}

حدد النية المطلوبة:
- book: حجز موعد جديد (اختر من المواعيد المتاحة فقط وضع date و time كما في القائمة).
- reschedule: تأجيل الموعد القادم (date و time من القائمة).
- cancel: إلغاء الموعد القادم.
- confirm: تأكيد الموعد القادم.
- info: سؤال عام أو استفسار عن العيادة.
- human: طلب التحدث مع موظف بشري أو شكوى.
- other: أي شيء آخر.
reply: نص الرد للمريض.`;
}

export async function runClinicAgent(svc, { phone: rawPhone, body: rawBody, name = "" }) {
  const phone = normalizePhone(rawPhone);
  const text = String(rawBody || "").trim();
  if (!phone || !text) return { replies: [], intent: "empty", appointmentId: "" };

  const brand = await loadClinicBrand(svc);
  const all = await clinicAppointments(svc);
  const mine = all.filter((a) => phoneVariants(phone).includes(String(a.phone || "")));
  const upcoming = upcomingFrom(mine);
  const slots = await availableSlots(svc, upcoming?.id || "");
  const history = await recentMessages(svc, phone);

  const today = isoDate(riyadhDate());
  const services = brand.specialtiesAr?.length ? brand.specialtiesAr : CLINICS.levantalo.specialtiesAr;

  const transcript = history.length
    ? history.map((m) => `${m.direction === "in" ? "المريض" : "العيادة"}: ${m.body}`).join("\n")
    : "لا توجد رسائل سابقة.";

  const system = buildSystem(brand, services, slots, upcoming, today);
  const prompt = `محادثة واتساب سابقة:\n${transcript}\n\nرسالة المريض الجديدة: ${text}`;

  let parsed = {};
  try {
    const result = await askLLM(svc, { system, prompt, schema: AGENT_SCHEMA, model: "gemini_3_flash" });
    parsed = result && typeof result === "object" ? result : {};
    if (typeof result === "string") {
      try {
        parsed = JSON.parse(result);
      } catch {
        parsed = { intent: "other", reply: result };
      }
    }
  } catch {
    const fallback = "أبشر، وصلتنا رسالتك وفريق العيادة بيرد عليك في أقرب وقت.";
    await logInbound(svc, { phone, body: text, intent: "needs_human", status: "needs_human" });
    await deliverMessage(svc, { phone, body: fallback, intent: "needs_human" });
    return { replies: [fallback], intent: "needs_human", appointmentId: upcoming?.id || "" };
  }

  const intent = String(parsed.intent || "other");
  let replyText = String(parsed.reply || "").trim();
  const slot = matchSlot(slots, parsed.date, parsed.time);
  const service = String(parsed.service || "").trim().slice(0, 100) || upcoming?.service || "";

  const finish = async (finalIntent, logStatus, appointmentId = "") => {
    if (!replyText) replyText = "أبشر، كيف أقدر أخدمك؟";
    await logInbound(svc, { phone, body: text, intent: finalIntent, status: logStatus, appointmentId });
    await deliverMessage(svc, { phone, body: replyText, intent: finalIntent, appointmentId });
    return { replies: [replyText], intent: finalIntent, appointmentId };
  };

  if (intent === "book") {
    if (!slot) {
      replyText = slots.length
        ? `أبشر، هذي أقرب المواعيد المتاحة، اختر اللي يناسبك:\n${slotsBlock(slots)}`
        : "ما توجد مواعيد متاحة حالياً، وفريق العيادة يتواصل معك قريباً.";
      return finish("book", "received");
    }
    const patient = await upsertPatient(svc, { phone, fullName: name, service });
    const created = await svc.entities.Appointment.create({
      patient_id: patient?.id || "",
      patient_name: name || patient?.full_name || "مريض واتساب",
      phone,
      service: service || "غير محدد",
      date: slot.date,
      time: slot.time,
      status: "pending",
      source: "whatsapp",
      notes: "حجز عبر وكيل واتساب الذكي",
      reminder_sent: false,
      followup_sent: false,
      clinic: LEVANTALO_CLINIC_KEY,
    });
    replyText = `${replyText}\n\nالموعد: ${slotLine(slot)}\nالحالة: بانتظار تأكيد العيادة`;
    await notifyAutomation("clinic_booking_created", {
      appointment_id: created.id,
      phone,
      service: service || "غير محدد",
      date: slot.date,
      time: slot.time,
    });
    return finish("booking", "received", created.id);
  }

  if (intent === "reschedule") {
    if (upcoming && slot) {
      await svc.entities.Appointment.update(upcoming.id, {
        date: slot.date,
        time: slot.time,
        service: service || upcoming.service || "",
        status: "pending",
        reminder_sent: false,
        followup_sent: false,
        notes: `${upcoming.notes ? `${upcoming.notes} — ` : ""}تم التأجيل عبر وكيل واتساب`,
      });
      replyText = `${replyText}\n\nالموعد الجديد: ${slotLine(slot)}\nالحالة: بانتظار تأكيد العيادة`;
      await notifyAutomation("clinic_booking_rescheduled", {
        appointment_id: upcoming.id,
        phone,
        date: slot.date,
        time: slot.time,
      });
      return finish("reschedule", "received", upcoming.id);
    }
    if (upcoming && !slot) {
      replyText = slots.length
        ? `أبشر، هذي أقرب المواعيد المتاحة لتأجيل موعدك، اختر اللي يناسبك:\n${slotsBlock(slots)}`
        : "ما توجد مواعيد متاحة حالياً، وفريق العيادة يتواصل معك قريباً.";
    }
    return finish("reschedule", "received", upcoming?.id || "");
  }

  if (intent === "cancel") {
    if (upcoming) {
      await svc.entities.Appointment.update(upcoming.id, { status: "cancelled" });
      replyText = `${replyText}\n\nتم إلغاء موعدك (${slotLine(upcoming)}) ✅`;
      await notifyAutomation("clinic_booking_cancelled", { appointment_id: upcoming.id, phone });
      return finish("cancel", "received", upcoming.id);
    }
    replyText = "ما عندك موعد نشط حالياً، تحب أحجز لك موعد جديد؟";
    return finish("cancel", "received");
  }

  if (intent === "confirm") {
    if (upcoming) {
      if (upcoming.status !== "confirmed") {
        await svc.entities.Appointment.update(upcoming.id, { status: "confirmed" });
      }
      replyText = `${replyText}\n\nتم تأكيد موعدك (${slotLine(upcoming)}) ✅`;
      await notifyAutomation("clinic_booking_confirmed", { appointment_id: upcoming.id, phone });
      return finish("confirm", "received", upcoming.id);
    }
    replyText = "ما عندك موعد للتأكيد حالياً، تحب أحجز لك موعد؟";
    return finish("confirm", "received");
  }

  if (intent === "human") {
    replyText = replyText || "أبشر، حوّلت طلبك لفريق العيادة وبيردون عليك في أقرب وقت.";
    return finish("needs_human", "needs_human", upcoming?.id || "");
  }

  return finish(intent || "info", "received", upcoming?.id || "");
}