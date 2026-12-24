import {
  WA_CLINIC,
  appointmentMs,
  formatDayLabel,
  formatTimeLabel,
  isoDate,
  riyadhDate,
  slotCandidates,
} from "@/lib/whatsappConfig";
import { deliverMessage, logInbound } from "@/lib/whatsapp-outbox.server";

export function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

export function normalizeText(text) {
  return String(text || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const INTENT_KEYWORDS = {
  human: ["موظف", "موظفة", "بشري", "إنسان", "أحد يرد", "احد يرد", "تحويل", "operator", "agent", "human"],
  cancel: ["إلغاء", "الغاء", "ألغي", "الغي", "الغيه", "إلغاء الموعد", "الغاء الموعد", "cancel", "أبغى ألغي", "ابغى الغي"],
  reschedule: [
    "تأجيل",
    "تاجيل",
    "تأجيل الموعد",
    "اجل الموعد",
    "أجل الموعد",
    "أجل موعدي",
    "اجل موعدي",
    "أجل موعد",
    "اجل موعد",
    "أأجل",
    "ااجل",
    "أغير الموعد",
    "اغير الموعد",
    "أغير موعدي",
    "اغير موعدي",
    "تغيير الموعد",
    "تغيير موعدي",
    "موعد ثاني",
    "reschedule",
    "postpone",
  ],
  confirm: ["تأكيد", "تاكيد", "أكد", "اكد", "confirm", "موافق", "أوافق", "ايوه", "إيوه", "نعم", "أوكي", "اوكي", "okay", "ok", "yes", "تم"],
  price: ["سعر", "السعر", "بكم", "كم يكلف", "كم السعر", "تكلفة", "التكلفة", "price", "cost", "كم حق", "أسعار", "اسعار"],
  location: ["موقع", "الموقع", "وين", "فين", "العنوان", "عنوان", "address", "location", "خريطة", "لوكيشن", "اللوكيشن"],
  hours: ["دوام", "الدوام", "ساعات", "أوقات", "اوقات", "متى تفتح", "متى تسكر", "hours", "مواعيد العمل", "أوقات العمل", "اوقات العمل", "وقت العمل"],
  greeting: ["سلام", "السلام", "هلا", "مرحبا", "أهلا", "اهلا", "hello", "hi", "هاي"],
};

const SERVICE_KEYWORDS = {
  "جلدية": ["جلدية", "جلد", "حبوب", "أكزيما", "اكزيما", "صدفية"],
  "ليزر": ["ليزر", "شعر", "شعري", "إزالة الشعر", "ازالة الشعر"],
  "بشرة": ["بشرة", "تفتيح", "تنظيف البشرة", "نضارة", "كلف", "تصبغات"],
  "تجميل": ["تجميل", "فيلر", "بوتوكس", "شفايف"],
  "أسنان": ["أسنان", "اسنان", "سن", "تقويم", "تبييض", "حشوة", "زراعة"],
};

const INTENTS = Object.fromEntries(
  Object.entries(INTENT_KEYWORDS).map(([key, list]) => [key, list.map(normalizeText)]),
);

function hasKeyword(norm, keyword) {
  const k = normalizeText(keyword);
  if (!k) return false;
  if (k.length <= 3) return norm.split(" ").includes(k);
  return norm.includes(k);
}

function detectIntent(norm) {
  for (const [intent, list] of Object.entries(INTENTS)) {
    if (list.some((k) => hasKeyword(norm, k))) return intent;
  }
  return null;
}

function detectService(norm) {
  const tokens = norm.split(" ").filter(Boolean);
  const numToken = tokens.find((t) => /^[1-9]$/.test(t));
  if (numToken && Number(numToken) <= WA_CLINIC.services.length) {
    return WA_CLINIC.services[Number(numToken) - 1];
  }
  for (const service of WA_CLINIC.services) {
    const list = [service, ...(SERVICE_KEYWORDS[service] || [])];
    if (list.some((k) => hasKeyword(norm, k))) return service;
  }
  return null;
}

function pickSlot(norm, slots) {
  if (!Array.isArray(slots) || slots.length === 0) return null;
  const tokens = norm.split(" ").filter(Boolean);
  const numToken = tokens.find((t) => /^[1-9]$/.test(t));
  if (numToken) {
    const n = Number(numToken);
    if (n >= 1 && n <= slots.length) return slots[n - 1];
  }
  const ordinals = {
    الاول: 0,
    اول: 0,
    first: 0,
    one: 0,
    الثاني: 1,
    ثاني: 1,
    second: 1,
    two: 1,
    الثالث: 2,
    ثالث: 2,
    third: 2,
    three: 2,
  };
  for (const token of tokens) {
    if (token in ordinals && ordinals[token] < slots.length) return slots[ordinals[token]];
  }
  for (const slot of slots) {
    const dayWord = normalizeText(formatDayLabel(slot.date)).split(" ")[0];
    const hour = Number(String(slot.time).split(":")[0]);
    const h12 = String(hour % 12 === 0 ? 12 : hour % 12);
    if (norm.includes(dayWord) || tokens.includes(h12) || tokens.includes(String(hour))) return slot;
  }
  return null;
}

function listServices() {
  return WA_CLINIC.services.map((s, i) => `${i + 1}) ${s}`).join("\n");
}

function welcomeText() {
  return `هلا والله 👋\nحنا في ${WA_CLINIC.name}.\nأبشر أساعدك تحجز موعدك. وش الخدمة اللي تحتاجها؟\n${listServices()}\nاكتب رقم الخدمة أو اسمها.`;
}

function slotsText(service, slots) {
  const lines = slots.map((s, i) => `${i + 1}) ${formatDayLabel(s.date)} — ${formatTimeLabel(s.time)}`).join("\n");
  return `أبشر${service ? `، خدمة «${service}»` : ""}.\nهذي أقرب ${slots.length} مواعيد متاحة:\n${lines}\nاكتب رقم الموعد اللي يناسبك.`;
}

function appointmentLine(appt) {
  return `${formatDayLabel(appt.date)} — ${formatTimeLabel(appt.time)}`;
}

const PRICE_TEXT =
  "الأسعار تختلف حسب الخدمة والحالة، وفريق العيادة يوضح لك السعر بالتفصيل قبل الموعد. تحب أحجز لك موعد؟";
const LOCATION_TEXT = `موقعنا: ${WA_CLINIC.address}\nرابط الموقع على الخريطة:\n${WA_CLINIC.mapUrl}\nتحب أحجز لك موعد؟`;
const HOURS_TEXT = `دوامنا:\n${WA_CLINIC.hoursText}\nتحب أحجز لك موعد؟`;
const ESCALATE_TEXT =
  "أعتذر منك، ما فهمت طلبك. حوّلتك لموظف من فريق العيادة وبيرد عليك في أقرب وقت.";
const HUMAN_TEXT = "أبشر، حوّلتك لموظف من فريق العيادة وبيرد عليك في أقرب وقت.";

async function loadConversation(svc, phone) {
  const page = await svc.entities.Conversation.filter({ phone }, { sort: "-updated_date", limit: 1 });
  const items = Array.isArray(page) ? page : page.items || [];
  return items[0] || null;
}

async function loadAppointments(svc, phone) {
  const page = await svc.entities.Appointment.filter({ phone }, { sort: "date", limit: 100 });
  return Array.isArray(page) ? page : page.items || [];
}

function activeAppointment(appts) {
  const now = Date.now();
  return (
    (appts || [])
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
  const page = await svc.entities.Appointment.filter(
    { status: { $in: ["pending", "confirmed"] }, date: { $gte: todayIso } },
    { sort: "date", limit: 200 },
  );
  const rows = Array.isArray(page) ? page : page.items || [];
  const booked = rows
    .filter((a) => a.id !== excludeId && a.date)
    .map((a) => `${a.date} ${String(a.time || "00:00").slice(0, 5)}`);
  return slotCandidates(booked);
}

async function upsertPatient(svc, { phone, fullName, service, source = "whatsapp" }) {
  const page = await svc.entities.Patient.filter({ phone }, { limit: 1 });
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
    source,
  });
}

export async function runEngine(svc, { phone: rawPhone, body: rawBody, name = "" }) {
  const phone = normalizePhone(rawPhone);
  const text = String(rawBody || "").trim();
  const norm = normalizeText(text);
  const replies = [];
  if (!phone || !text) return { replies, intent: "empty", needsHuman: false };

  let conv = await loadConversation(svc, phone);
  const appts = await loadAppointments(svc, phone);
  const appt = activeAppointment(appts);

  const saveConv = async (patch) => {
    const data = {
      phone,
      patient_name: name || conv?.patient_name || "",
      stage: conv?.stage || "new",
      mode: conv?.mode || "booking",
      service: conv?.service || "",
      offered_slots: conv?.offered_slots || [],
      intent: conv?.intent || "",
      ...patch,
    };
    conv = conv
      ? await svc.entities.Conversation.update(conv.id, data)
      : await svc.entities.Conversation.create(data);
    return conv;
  };

  const reply = async (textBody, intentName, appointmentId = "") => {
    replies.push(textBody);
    return deliverMessage(svc, { phone, body: textBody, intent: intentName, appointmentId });
  };

  // Handed to a human: stop auto replies until the conversation is reset.
  if (conv?.stage === "needs_human") {
    await logInbound(svc, { phone, body: text, intent: "needs_human", status: "needs_human", appointmentId: appt?.id });
    return { replies, intent: "needs_human", needsHuman: true };
  }

  const escalate = async (intentName, message = ESCALATE_TEXT) => {
    await logInbound(svc, { phone, body: text, intent: intentName, status: "needs_human", appointmentId: appt?.id });
    await saveConv({ stage: "needs_human", intent: intentName, offered_slots: [] });
    await reply(message, intentName, appt?.id);
    return { replies, intent: intentName, needsHuman: true };
  };

  const intent = detectIntent(norm);

  if (intent === "human") {
    return escalate("needs_human", HUMAN_TEXT);
  }

  if (intent === "cancel") {
    await logInbound(svc, { phone, body: text, intent: "cancel", appointmentId: appt?.id });
    if (appt) {
      await svc.entities.Appointment.update(appt.id, { status: "cancelled" });
      await saveConv({ stage: "done", offered_slots: [], mode: "booking" });
      await reply(`تم إلغاء موعدك (${appointmentLine(appt)}) ✅\nنتمنى نراك في وقت ثاني.`, "cancel", appt.id);
    } else {
      await saveConv({ stage: "ask_service", offered_slots: [], mode: "booking" });
      await reply(`ما عندك موعد نشط حالياً.\nتحب أحجز لك موعد جديد؟ وش الخدمة اللي تحتاجها؟\n${listServices()}`, "cancel");
    }
    return { replies, intent: "cancel", needsHuman: false };
  }

  if (intent === "reschedule") {
    await logInbound(svc, { phone, body: text, intent: "reschedule", appointmentId: appt?.id });
    if (appt) {
      const slots = await availableSlots(svc, appt.id);
      await saveConv({
        stage: "choose_slot",
        mode: "reschedule",
        service: appt.service || conv?.service || "",
        offered_slots: slots,
        intent: "reschedule",
      });
      await reply(
        `حاضر، بنأجل موعدك الحالي (${appointmentLine(appt)}).\n${slotsText(appt.service || "", slots)}`,
        "reschedule",
        appt.id,
      );
    } else {
      await saveConv({ stage: "ask_service", offered_slots: [], mode: "booking" });
      await reply(`ما عندك موعد نشط حالياً.\nأبشر نحجز لك موعد جديد، وش الخدمة اللي تحتاجها؟\n${listServices()}`, "reschedule");
    }
    return { replies, intent: "reschedule", needsHuman: false };
  }

  if (intent === "confirm") {
    if (conv?.stage === "choose_slot" && Array.isArray(conv.offered_slots) && conv.offered_slots.length) {
      await logInbound(svc, { phone, body: text, intent: "confirm" });
      await reply(slotsText(conv.service || "", conv.offered_slots), "confirm");
      return { replies, intent: "confirm", needsHuman: false };
    }
    await logInbound(svc, { phone, body: text, intent: "confirm", appointmentId: appt?.id });
    if (appt) {
      if (appt.status !== "confirmed") {
        await svc.entities.Appointment.update(appt.id, { status: "confirmed" });
      }
      await saveConv({ stage: "done", offered_slots: [] });
      await reply(
        `تم تأكيد موعدك ✅\nالخدمة: ${appt.service || "—"}\nالموعد: ${appointmentLine(appt)}\nنشوفك إن شاء الله.`,
        "confirm",
        appt.id,
      );
    } else {
      await saveConv({ stage: "ask_service", offered_slots: [], mode: "booking" });
      await reply(`ما عندك موعد للتأكيد حالياً.\nتحب أحجز لك موعد؟ وش الخدمة اللي تحتاجها؟\n${listServices()}`, "confirm");
    }
    return { replies, intent: "confirm", needsHuman: false };
  }

  if (intent === "price" || intent === "location" || intent === "hours") {
    await logInbound(svc, { phone, body: text, intent });
    const answer = intent === "price" ? PRICE_TEXT : intent === "location" ? LOCATION_TEXT : HOURS_TEXT;
    if (!conv || ["new", "done"].includes(conv.stage)) {
      await saveConv({ stage: "ask_service", offered_slots: [], mode: "booking", intent });
    }
    await reply(answer, intent);
    return { replies, intent, needsHuman: false };
  }

  // --- Conversation stages ---
  const stage = conv?.stage || "new";

  if (stage === "new") {
    const service = detectService(norm);
    await logInbound(svc, { phone, body: text, intent: service ? "service" : "greeting" });
    if (service) {
      const slots = await availableSlots(svc);
      await saveConv({ stage: "choose_slot", mode: "booking", service, offered_slots: slots, intent: "service" });
      await reply(slotsText(service, slots), "service");
    } else {
      await saveConv({ stage: "ask_service", mode: "booking", offered_slots: [], intent: "greeting" });
      await reply(welcomeText(), "greeting");
    }
    return { replies, intent: service ? "service" : "greeting", needsHuman: false };
  }

  if (stage === "done") {
    const service = detectService(norm);
    if (service) {
      await logInbound(svc, { phone, body: text, intent: "service" });
      const slots = await availableSlots(svc);
      await saveConv({ stage: "choose_slot", mode: "booking", service, offered_slots: slots, intent: "service" });
      await reply(slotsText(service, slots), "service");
      return { replies, intent: "service", needsHuman: false };
    }
    if (intent === "greeting") {
      await logInbound(svc, { phone, body: text, intent: "greeting" });
      await saveConv({ stage: "ask_service", mode: "booking", offered_slots: [], intent: "greeting" });
      await reply(welcomeText(), "greeting");
      return { replies, intent: "greeting", needsHuman: false };
    }
    return escalate("needs_human");
  }

  if (stage === "ask_service") {
    const service = detectService(norm);
    if (service) {
      await logInbound(svc, { phone, body: text, intent: "service" });
      const slots = await availableSlots(svc);
      await saveConv({ stage: "choose_slot", mode: "booking", service, offered_slots: slots, intent: "service" });
      await reply(slotsText(service, slots), "service");
      return { replies, intent: "service", needsHuman: false };
    }
    if (intent === "greeting") {
      await logInbound(svc, { phone, body: text, intent: "greeting" });
      await reply(`هلا والله 👋\nوش الخدمة اللي تحتاجها؟\n${listServices()}`, "greeting");
      return { replies, intent: "greeting", needsHuman: false };
    }
    return escalate("needs_human");
  }

  if (stage === "choose_slot") {
    const slot = pickSlot(norm, conv?.offered_slots || []);
    if (!slot) {
      if (intent === "greeting") {
        await logInbound(svc, { phone, body: text, intent: "greeting" });
        await reply(slotsText(conv?.service || "", conv?.offered_slots || []), "greeting");
        return { replies, intent: "greeting", needsHuman: false };
      }
      return escalate("needs_human");
    }

    const service = conv?.service || "";
    const isReschedule = conv?.mode === "reschedule" && appt;
    const patientName = name || conv?.patient_name || "مريض واتساب";

    if (isReschedule) {
      await svc.entities.Appointment.update(appt.id, {
        date: slot.date,
        time: slot.time,
        service: service || appt.service || "",
        status: "pending",
        reminder_sent: false,
        followup_sent: false,
        notes: `${appt.notes || ""} — تم التأجيل عبر واتساب`.trim(),
      });
      await logInbound(svc, { phone, body: text, intent: "reschedule", appointmentId: appt.id });
      await saveConv({ stage: "done", offered_slots: [], intent: "reschedule" });
      await reply(
        `تم تأجيل موعدك ✅\nالخدمة: ${service || appt.service || "—"}\nالموعد الجديد: ${appointmentLine(slot)}\nالحالة: بانتظار تأكيد العيادة\nالعنوان: ${WA_CLINIC.address}`,
        "reschedule",
        appt.id,
      );
      return { replies, intent: "reschedule", needsHuman: false, appointmentId: appt.id };
    }

    const patient = await upsertPatient(svc, { phone, fullName: patientName, service, source: "whatsapp" });
    const created = await svc.entities.Appointment.create({
      patient_id: patient?.id || "",
      patient_name: patientName,
      phone,
      service,
      date: slot.date,
      time: slot.time,
      status: "pending",
      source: "whatsapp",
      notes: "حجز عبر واتساب",
      reminder_sent: false,
      followup_sent: false,
      clinic: WA_CLINIC.name,
    });
    await logInbound(svc, { phone, body: text, intent: "booking", appointmentId: created.id });
    await saveConv({ stage: "done", offered_slots: [], intent: "booking" });
    await reply(
      `تم حجز موعدك ✅\nالاسم: ${patientName}\nالخدمة: ${service}\nالموعد: ${appointmentLine(slot)}\nالحالة: بانتظار تأكيد العيادة\nالعنوان: ${WA_CLINIC.address}`,
      "booking",
      created.id,
    );
    return { replies, intent: "booking", needsHuman: false, appointmentId: created.id };
  }

  return { replies, intent: "unknown", needsHuman: false };
}