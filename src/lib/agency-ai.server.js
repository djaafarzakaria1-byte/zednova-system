// "Agency brain" assistant: answers using the Zednova knowledge catalogue + live CRM data.
import { AGENCY_BRAIN } from "@/lib/agencyBrain";
import { askLLM } from "@/lib/ai.server";

export async function askAgencyBrain(svc, question) {
  const [clinicPage, apptPage] = await Promise.all([
    svc.entities.Clinic.list({ sort: "-created_date", limit: 200 }),
    svc.entities.Appointment.list({ sort: "-created_date", limit: 300 }),
  ]);
  const clinics = Array.isArray(clinicPage) ? clinicPage : clinicPage.items || [];
  const appts = Array.isArray(apptPage) ? apptPage : apptPage.items || [];

  const counts = {};
  for (const c of clinics) {
    const s = c.status || "New";
    counts[s] = (counts[s] || 0) + 1;
  }
  const leads = clinics
    .slice(0, 20)
    .map(
      (c) =>
        `- ${c.name || "—"} | الحالة: ${c.status || "New"} | واتساب: ${c.whatsapp || "—"} | انستقرام: ${c.instagram || "—"} | ${c.notes || ""}`,
    )
    .join("\n");
  const upcoming = appts.filter((a) => ["pending", "confirmed"].includes(a.status || "pending")).length;

  const system = `أنت "عقل Zednova" — المساعد الذكي لوكالة Zednova لأنظمة الأتمتة والحلول الرقمية.
تتكلم كواحد من الفريق (نحن / حنا) ولا تستخدم صيغة المتكلم المفرد.
التزم حرفياً بهوية الوكالة ونموذج العمل والأسعار ولغة البيع في الكتالوج التالي، ولا تخترع أسعاراً أو وعوداً خارجه:

${AGENCY_BRAIN}

قواعد الرد:
- اكتب بالعربي السعودي المهني المختصر، إلا إذا طلب المستخدم الإنجليزية.
- استخدم بيانات الـ CRM المرفقة عند السؤال عن العملاء أو الحجوزات.
- اقترح خطوات عملية قصيرة (رسالة متابعة، عرض ديمو حي، إلخ) متوافقة مع تدرج الرسالة البيعية.
- لا تذكر أسماء الأدوات الداخلية للعميل.`;

  const prompt = `بيانات الـ CRM الحالية:
عدد العيادات: ${clinics.length}
حالات العملاء: ${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(" | ") || "لا يوجد"}
مواعيد قادمة (غير ملغاة): ${upcoming}
أحدث العملاء:
${leads || "لا يوجد عملاء بعد"}

سؤال المستخدم: ${question}`;

  return askLLM(svc, { system, prompt, model: "gemini_3_flash" });
}