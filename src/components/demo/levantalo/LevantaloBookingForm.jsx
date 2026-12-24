import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createWebBooking } from "@/lib/booking-fns";
import { LEVANTALO_CLINIC_KEY } from "@/lib/levantaloAuth";
import { useLang } from "@/lib/lang";
import { whatsappDigits } from "@/lib/demoClinics";
import { GOLD } from "@/lib/levantaloData";

function maskDate(value) {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

const empty = { name: "", phone: "", service: "", date: "", time: "" };

const fieldClass =
  "w-full rounded-2xl border-2 bg-white px-5 py-4 text-[16px] outline-none transition focus:border-[#B8892B]";

export default function LevantaloBookingForm({ clinic }) {
  const { tr, isEn } = useLang();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const createBooking = useServerFn(createWebBooking);

  const specialties = isEn ? clinic.specialtiesEn : clinic.specialtiesAr;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const fieldStyle = { borderColor: GOLD.line, color: GOLD.ink };

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.date && form.date.length !== 10) {
      setError(tr("اكتب التاريخ بصيغة dd/mm/yyyy", "Use the dd/mm/yyyy format"));
      return;
    }

    const lines = [
      tr(`طلب حجز جديد — ${clinic.nameAr}`, `New booking request — ${clinic.nameEn}`),
      `${tr("الاسم", "Name")}: ${form.name}`,
      `${tr("الجوال", "Phone")}: ${form.phone}`,
      `${tr("الخدمة", "Service")}: ${form.service}`,
      `${tr("التاريخ", "Date")}: ${form.date}`,
      `${tr("الوقت", "Time")}: ${form.time}`,
    ];

    window.open(
      `https://wa.me/${whatsappDigits(clinic.phone)}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener",
    );

    setSaving(true);
    setError("");
    try {
      await createBooking({
        data: {
          full_name: form.name,
          phone: form.phone,
          service: form.service,
          date: form.date,
          time: form.time,
          clinic: LEVANTALO_CLINIC_KEY,
          notes: `${tr("حجز من صفحة العيادة", "Clinic page booking")} — ${form.name}`,
        },
      });
      setSent(true);
    } catch {
      setError(
        tr(
          "فتح واتساب، لكن ما قدرنا نسجّل الحجز. جرّب مرة ثانية.",
          "WhatsApp opened, but we couldn't record the booking. Please try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <span
          className="mx-auto grid h-20 w-20 place-items-center rounded-full"
          style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}
        >
          <CheckCircle2 className="h-10 w-10" />
        </span>
        <h3 className="mt-7 font-heading text-[28px] font-extrabold" style={{ color: GOLD.goldDeep }}>
          {tr("تم استلام طلبك، سنراسلك على واتساب للتأكيد", "Your request is received, we will message you on WhatsApp to confirm")}
        </h3>
        <p className="mt-3 text-[16px] leading-8" style={{ color: GOLD.muted }}>
          {tr(
            `شكراً ${form.name}. فتحنا لك واتساب العيادة برسالة فيها كل بيانات حجزك، وفريق الاستقبال يؤكد الموعد معك.`,
            `Thank you ${form.name}. We opened the clinic's WhatsApp with all your booking details, and the reception team will confirm your appointment.`,
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setForm(empty);
            setSent(false);
          }}
          className="mt-8 text-[15px] font-extrabold underline"
          style={{ color: GOLD.goldDeep }}
        >
          {tr("إرسال طلب آخر", "Send another request")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2.5 block text-[15px] font-bold" style={{ color: GOLD.ink }}>
            {tr("الاسم", "Name")}
          </label>
          <input required value={form.name} onChange={set("name")} className={fieldClass} style={fieldStyle} />
        </div>
        <div>
          <label className="mb-2.5 block text-[15px] font-bold" style={{ color: GOLD.ink }}>
            {tr("رقم الجوال", "Mobile number")}
          </label>
          <input
            required
            dir="ltr"
            value={form.phone}
            onChange={set("phone")}
            inputMode="tel"
            placeholder="+966 5X XXX XXXX"
            className={fieldClass}
            style={fieldStyle}
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="mb-2.5 block text-[15px] font-bold" style={{ color: GOLD.ink }}>
          {tr("الخدمة", "Service")}
        </label>
        <input
          required
          value={form.service}
          onChange={set("service")}
          placeholder={tr("اكتب الخدمة اللي تبغاها", "Write the service you want")}
          className={fieldClass}
          style={fieldStyle}
        />
        {specialties.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {specialties.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setForm((f) => ({ ...f, service: s }))}
                className="rounded-full border-2 px-4 py-2 text-[13.5px] font-bold transition"
                style={
                  form.service === s
                    ? { borderColor: GOLD.gold, backgroundColor: GOLD.gold, color: "#FFFFFF" }
                    : { borderColor: GOLD.line, color: GOLD.ink }
                }
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2.5 block text-[15px] font-bold" style={{ color: GOLD.ink }}>
            {tr("التاريخ", "Date")}
          </label>
          <input
            required
            dir="ltr"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: maskDate(e.target.value) }))}
            placeholder="dd/mm/yyyy"
            inputMode="numeric"
            className={fieldClass}
            style={fieldStyle}
          />
        </div>
        <div>
          <label className="mb-2.5 block text-[15px] font-bold" style={{ color: GOLD.ink }}>
            {tr("الوقت", "Time")}
          </label>
          <input
            required
            type="time"
            dir="ltr"
            value={form.time}
            onChange={set("time")}
            className={fieldClass}
            style={fieldStyle}
          />
        </div>
      </div>

      {error && (
        <p className="mt-6 rounded-2xl bg-red-50 px-5 py-3 text-[14px] text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full px-8 py-5 text-[17px] font-extrabold text-white transition hover:opacity-95 disabled:opacity-70"
        style={{ backgroundColor: GOLD.gold, boxShadow: `0 24px 50px -24px ${GOLD.goldDeep}` }}
      >
        {saving && <Loader2 className="h-5 w-5 animate-spin" />}
        {saving ? tr("جاري الإرسال…", "Sending…") : tr("احجز موعدك الآن", "Book your appointment now")}
      </button>
      <p className="mt-4 text-center text-[13px]" style={{ color: GOLD.muted }}>
        {tr(
          "بالإرسال يفتح واتساب العيادة برسالة جاهزة، ويُسجل الحجز في النظام.",
          "Submitting opens the clinic's WhatsApp with a ready message and records the booking.",
        )}
      </p>
    </form>
  );
}