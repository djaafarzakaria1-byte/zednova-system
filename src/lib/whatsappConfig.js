// Shared clinic settings and booking-slot helpers for the WhatsApp booking system.
// Riyadh time is UTC+3 all year (no daylight saving).

export const WA_CLINIC = {
  name: "عيادات ليفنتالو",
  address: "مجمع أوركيد سنتر، حي الصحافة، الرياض 13321، المملكة العربية السعودية",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=عيادات+ليفنتالو+الصحافة+الرياض",
  phone: "+966 11 240 2229",
  services: ["جلدية", "ليزر", "بشرة", "تجميل", "أسنان"],
  hoursText: "السبت إلى الأربعاء: 1:00 ظهراً – 9:00 مساءً\nالخميس: 12:00 ظهراً – 8:00 مساءً\nالجمعة: مغلق",
};

const RIYADH_OFFSET_MS = 3 * 60 * 60 * 1000;

// Opening hours per weekday (0 = Sunday … 6 = Saturday), [open, close] in 24h.
const OPEN_HOURS = {
  0: [13, 21],
  1: [13, 21],
  2: [13, 21],
  3: [13, 21],
  4: [12, 20],
  5: null,
  6: [13, 21],
};

const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const pad = (n) => String(n).padStart(2, "0");

export function riyadhDate(ms = Date.now()) {
  const d = new Date(ms + RIYADH_OFFSET_MS);
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    h: d.getUTCHours(),
    mi: d.getUTCMinutes(),
    dow: d.getUTCDay(),
  };
}

export function isoDate(parts) {
  return `${parts.y}-${pad(parts.m)}-${pad(parts.d)}`;
}

export function parseISODate(iso) {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d };
}

export function addDaysISO(iso, addDays = 0) {
  const p = parseISODate(iso);
  if (!p) return null;
  const d = new Date(Date.UTC(p.y, p.m - 1, p.d + addDays));
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    dow: d.getUTCDay(),
  };
}

export function formatDayLabel(iso) {
  const p = parseISODate(iso);
  if (!p) return String(iso || "");
  const dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  return `${WEEKDAYS[dow]} ${p.d} ${MONTHS[p.m - 1]}`;
}

export function formatTimeLabel(time) {
  const [hStr, mStr] = String(time || "").split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return String(time || "");
  const suffix = h < 12 ? "صباحاً" : h === 12 ? "ظهراً" : "مساءً";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)} ${suffix}`;
}

export function appointmentMs(date, time) {
  const p = parseISODate(date);
  if (!p) return null;
  const [h, mi] = String(time || "00:00").split(":").map(Number);
  return Date.UTC(p.y, p.m - 1, p.d, (h || 0) - 3, mi || 0);
}

// Next available hourly slots starting tomorrow, skipping closed days and taken slots.
export function slotCandidates(booked = [], count = 3, nowMs = Date.now()) {
  const start = riyadhDate(nowMs + 24 * 60 * 60 * 1000);
  const startIso = isoDate(start);
  const bookedSet = new Set(booked || []);
  const out = [];
  for (let offset = 0; offset < 21 && out.length < count; offset += 1) {
    const day = addDaysISO(startIso, offset);
    const dayIso = `${day.y}-${pad(day.m)}-${pad(day.d)}`;
    const hours = OPEN_HOURS[day.dow];
    if (!hours) continue;
    for (let h = hours[0]; h < hours[1] && out.length < count; h += 1) {
      const time = `${pad(h)}:00`;
      if (bookedSet.has(`${dayIso} ${time}`)) continue;
      out.push({ date: dayIso, time });
    }
  }
  return out;
}

export function openHours(dow) {
  return OPEN_HOURS[dow] || null;
}