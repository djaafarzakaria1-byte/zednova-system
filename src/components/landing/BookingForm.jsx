import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, CheckCircle2, Instagram, Loader2, MessageCircle, Phone, User } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { createWebBooking } from "@/lib/booking-fns";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/lang";

const PHONE_IMG =
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/e34fbf083379c0d0e917ce57cc7a285c_generated_image.png";

export const WEBSITE_SERVICE = "موقع عيادة احترافي (إضافة)";

const services = [
  "نظام حجز واتساب كامل",
  "أتمتة ردود الواتساب",
  "تذكيرات ومتابعة المرضى",
  WEBSITE_SERVICE,
  "أبغى أعرف التفاصيل",
];

const servicesEn = [
  "Full WhatsApp booking system",
  "WhatsApp replies automation",
  "Patient reminders and follow-up",
  "Professional clinic website (add-on)",
  "I want the details",
];

const empty = { name: "", phone: "", instagram: "", service: services[0], date: "" };

function maskDate(value) {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export default function BookingForm({ preselected = "", onPreselectUsed }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { isEn, tr } = useLang();
  const createBooking = useServerFn(createWebBooking);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    if (!preselected) return;
    setForm((f) => ({ ...f, service: preselected }));
    setSent(false);
    onPreselectUsed?.();
  }, [preselected]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.date && form.date.length !== 10) {
      setError(tr("اكتب التاريخ بصيغة dd/mm/yyyy", "Use the dd/mm/yyyy format"));
      return;
    }
    setSaving(true);
    setError("");
    try {
      await base44.entities.Clinic.create({
        name: form.name,
        whatsapp: form.phone,
        instagram: form.instagram,
        status: "New",
        service: form.service,
        booking_date: form.date || "",
        notes: `طلب عرض تجريبي — ${form.service}${form.date ? ` — ${form.date}` : ""}`,
      });
      await createBooking({
        data: {
          full_name: form.name,
          phone: form.phone,
          service: form.service,
          date: form.date || "",
          time: "",
          clinic: "zednova",
          notes: `طلب عرض تجريبي — ${form.service}${form.date ? ` — ${form.date}` : ""}`,
        },
      });
      setSent(true);
    } catch (err) {
      setError(tr("ما قدرنا نحفظ الطلب، جرّب مرة ثانية.", "We couldn't save your request, please try again."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="book" className="bg-background py-20 md:py-28">
      <div className="wrap grid items-start gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            {tr("احجز", "Book")}
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-[40px]">
            {tr("احجز عرضك التجريبي", "Book your demo")}
          </h2>
          <p className="mt-4 text-[15px] leading-8 text-muted-foreground">
            {tr(
              "نعرض لك النظام على واتساب عيادتك مباشرة، ونوضح لك كيف يشتغل مع فريق الاستقبال. العرض 20 دقيقة وبدون أي التزام.",
              "We show you the system live on your clinic's WhatsApp and walk you through how it works with your reception team. The demo takes 20 minutes with no commitment.",
            )}
          </p>

          <div className="mt-8 space-y-4 text-[13.5px]">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
                <MessageCircle className="h-4 w-4" />
              </span>
              <p className="leading-7 text-muted-foreground">
                {tr(
                  "نرد على طلبك على واتساب خلال ساعات العمل.",
                  "We reply to your request on WhatsApp during working hours.",
                )}
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-sm">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <p className="leading-7 text-muted-foreground">
                {tr(
                  "التسليم في 7 أيام، والدفع على دفعتين.",
                  "Delivered in 7 days, and paid in two installments.",
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-white shadow-[0_20px_45px_-30px_rgba(74,29,122,0.5)]">
            <Image src={PHONE_IMG} alt="حجز موعد عبر واتساب من الجوال" className="h-60 w-full" />
          </div>
        </div>

        <div className="card-soft p-7 sm:p-9">
          {sent ? (
            <div className="text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h3 className="mt-5 font-heading text-xl font-extrabold">
                {tr("تم استلام طلبك", "Request received")}
              </h3>
              <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">
                {tr(
                  `شكراً ${form.name}. طلبك محفوظ عندنا في الـCRM، وبنرسل لك رسالة واتساب على هذا الرقم لتأكيد الموعد.`,
                  `Thank you ${form.name}. Your request is saved in our CRM, and we will message you on WhatsApp on this number to confirm the appointment.`,
                )}
              </p>

              <div className="mt-6 rounded-2xl bg-[#075E54]/[0.04] p-5 text-right">
                <div className="mb-3 flex items-center gap-2 text-[11px] font-bold text-[#075E54]">
                  <MessageCircle className="h-3.5 w-3.5" />
                  {tr("رسالة واتساب التأكيد", "WhatsApp confirmation message")}
                </div>
                <div className="rounded-2xl rounded-tr-sm bg-white p-4 text-[13px] leading-7 text-foreground shadow-sm">
                  {isEn ? (
                    <>
                      From Zednova ✅
                      <br />
                      We received your request, {form.name}, for: <b>{isEn ? servicesEn[services.indexOf(form.service)] || form.service : form.service}</b>.
                      <br />
                      Preferred date: {form.date || "to be agreed"}.
                      <br />
                      We will contact you on the same number to set a time for the demo.
                    </>
                  ) : (
                    <>
                      حنا في Zednova ✅
                      <br />
                      وصلنا طلبك يا {form.name} بخصوص: <b>{form.service}</b>.
                      <br />
                      التاريخ المفضل: {form.date || "حسب الاتفاق"}.
                      <br />
                      بنتواصل معك على نفس الرقم لتحديد موعد العرض.
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setForm(empty);
                  setSent(false);
                }}
                className="mt-6 text-[13px] font-semibold text-primary hover:underline"
              >
                {tr("إرسال طلب آخر", "Send another request")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-[12.5px] font-semibold text-foreground">
                  {tr("اسم العيادة أو الاسم", "Clinic name or your name")}
                </label>
                <div className="relative">
                  <User className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input required value={form.name} onChange={set("name")} placeholder={tr("عيادة النخبة لطب الأسنان", "Elite Dental Clinic")} className="field pr-10" />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[12.5px] font-semibold text-foreground">
                  {tr("رقم الواتساب", "WhatsApp number")}
                </label>
                <div className="relative">
                  <Phone className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input
                    required
                    value={form.phone}
                    onChange={set("phone")}
                    inputMode="tel"
                    placeholder="+966 5X XXX XXXX"
                    className="field pr-10"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[12.5px] font-semibold text-foreground">
                  {tr("انستقرام العيادة", "Clinic Instagram")}{" "}
                  <span className="font-normal text-muted-foreground">{tr("(اختياري)", "(optional)")}</span>
                </label>
                <div className="relative">
                  <Instagram className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input
                    value={form.instagram}
                    onChange={set("instagram")}
                    placeholder="@..."
                    className="field pr-10"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[12.5px] font-semibold text-foreground">
                    {tr("الخدمة", "Service")}
                  </label>
                  <select value={form.service} onChange={set("service")} className="field">
                    {services.map((s, i) => (
                      <option key={s} value={s}>{isEn ? servicesEn[i] : s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-[12.5px] font-semibold text-foreground">
                    {tr("التاريخ المفضل", "Preferred date")}
                  </label>
                  <div className="relative">
                    <CalendarDays className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                    <input
                      value={form.date}
                      onChange={(e) => setForm((f) => ({ ...f, date: maskDate(e.target.value) }))}
                      placeholder="dd/mm/yyyy"
                      inputMode="numeric"
                      className="field pr-10"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              {error && <p className="rounded-xl bg-destructive/10 px-4 py-2.5 text-[12.5px] text-destructive">{error}</p>}

              <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-70">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                {saving ? tr("جاري الإرسال…", "Sending…") : tr("أرسل الطلب عبر واتساب", "Send the request via WhatsApp")}
              </button>
              <p className="text-center text-[11px] text-muted-foreground">
                {tr(
                  "بالإرسال أنت توافق على تواصلنا معك على واتساب بخصوص طلبك.",
                  "By submitting you agree to be contacted on WhatsApp about your request.",
                )}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}