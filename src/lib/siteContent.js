import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export const DEFAULT_CONTENT = {
  hero: {
    badge: "مخصص لعيادات الأسنان والتجميل في الرياض",
    title1: "عيادتك تستقبل الحجوزات",
    accent: " 24 ساعة",
    title2: "بدون ما يرفع أحد السماعة",
    subtitle:
      "نظام حجز واتساب تلقائي بالعربي السعودي: يرد على مريضك، يحجز له الموعد، يذكّره قبل الزيارة، ويتابعه بعدها. نركّبه لعيادتك وندرّب فريقك خلال 7 أيام.",
    ctaPrimary: "احجز عرض تجريبي مجاني",
    ctaSecondary: "شوف العرض والسعر",
    banner:
      "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/701119ba5e9efe1452ff405e58667720_generated_image.png",
    stats: [
      { value: "7 أيام", label: "والتسليم جاهز" },
      { value: "24/7", label: "رد تلقائي" },
      { value: "+3 ساعات", label: "توفير يومي للاستقبال" },
    ],
  },
  prices: {
    heading: "عرض الإطلاق لأول عيادتين في الرياض",
    sub: "سعر الإطلاق 1,500 دولار بدل 1,800 دولار، مقابل رأي مصوّر بالفيديو بعد التشغيل.",
    standard: "$1,800",
    standardNote: "الدفع 900 دولار قبل البدء و900 دولار بعد التسليم.",
    launch: "$1,500",
    launchOld: "$1,800",
    launchNote: "الدفعة 750 دولار قبل البدء، و750 دولار بعد التسليم مقابل رأي مصوّر بالفيديو.",
    delivery: "التسليم خلال 7 أيام من الاتفاق",
  },
  features: [
    { title: "رد تلقائي 24/7 بالعربي السعودي", body: "مريضك يكتب بالليل أو في الإجازة، والرد يوصله فوراً بنفس لغة عيادتك وأسلوبها." },
    { title: "حجز تلقائي للمواعيد", body: "المريض يختار الخدمة والوقت المتاح، والموعد ينحجز في التقويم بدون تدخل من الاستقبال." },
    { title: "تذكيرات تقلل الغياب", body: "تذكير قبل الموعد بيوم وقبلها بساعتين، فيقل الغياب ويرجع لك الإيراد الضايع." },
    { title: "متابعة تلقائية بعد الزيارة", body: "رسالة متابعة بعد الزيارة، وعرض للزيارة القادمة، ومريضك يرجع بدون ما تطلبه." },
    { title: "CRM لكل عميل", body: "كل عميل ومحادثته وحالته في لوحة واحدة، وتعرف مين جديد ومين رد ومين دفع." },
    { title: "تدريب فريقك", body: "ندرّب فريق الاستقبال على النظام خطوة بخطوة، وتستلمون كل شي شغّال وجاهز." },
  ],
};

const KEYS = ["hero", "prices", "features"];

export async function loadContent() {
  try {
    const page = await base44.entities.SiteContent.list({ limit: 20 });
    const rows = page.items || page || [];
    const next = { ...DEFAULT_CONTENT };
    rows.forEach((row) => {
      if (KEYS.includes(row.key) && row.value) next[row.key] = row.value;
    });
    return next;
  } catch {
    return DEFAULT_CONTENT;
  }
}

export function useSiteContent() {
  const [content, setContent] = useState(DEFAULT_CONTENT);
  useEffect(() => {
    let alive = true;
    loadContent().then((c) => {
      if (alive) setContent(c);
    });
    return () => {
      alive = false;
    };
  }, []);
  return content;
}