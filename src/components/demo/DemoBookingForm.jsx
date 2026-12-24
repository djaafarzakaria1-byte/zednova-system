import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/lang";
import { whatsappDigits } from "@/lib/demoClinics";

function maskDate(value) {
  const d = value.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

const empty = { name: "", phone: "", service: "", date: "", time: "" };

export default function DemoBookingForm({ clinic }) {
  const { isEn, tr } = useLang();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const theme = clinic.theme;
  const specialties = isEn ? clinic.specialtiesEn : clinic.specialtiesAr;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const fieldStyle = { borderColor: theme.line, backgroundColor: "#FFFFFF", color: theme.ink };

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
      await base44.entities.Clinic.create({
        name: clinic.nameAr,
        whatsapp: form.phone,
        instagram: clinic.instagram || "",
        status: "New",
        service: form.service,
        booking_date: `${form.date} ${form.time}`.trim(),
        notes: `${tr("حجز من صفحة الديمو", "Demo page booking")} — ${form.name} — ${form.date} ${form.time}`,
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
      <div className="rounded-3xl border p-8 text-center" style={{ borderColor: theme.line, backgroundColor: "#FFFFFF" }}>
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#25D366]/10 text-[#128C4A]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-heading text-xl font-extrabold">
          {tr("تم تسجيل طلبك", "Your request is recorded")}
        </h3>
        <p className="mt-2 text-[13.5px] leading-7 opacity-70">
          {tr(
            `شكراً ${form.name}. طلبك محفوظ، وأكمل الحجز مع الاستقبال على واتساب.`,
            `Thank you ${form.name}. Your request is saved, continue on WhatsApp with the reception.`,
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setForm(empty);
            setSent(false);
          }}
          className="mt-6 text-[13px] font-bold underline"
          style={{ color: theme.accent }}
        >
          {tr("إرسال طلب آخر", "Send another request")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border p-6 sm:p-8"
      style={{ borderColor: theme.line, backgroundColor: "#FFFFFF" }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-[12.5px] font-semibold">{tr("الاسم", "Name")}</label>
          <input required value={form.name} onChange={set("name")} className="w-full rounded-xl border px-4 py-3 text-sm outline-none" style={fieldStyle} />
        </div>
        <div>
          <label className="mb-2 block text-[12.5px] font-semibold">{tr("رقم الجوال", "Mobile number")}</label>
          <input
            required
            dir="ltr"
            value={form.phone}
            onChange={set("phone")}
            inputMode="tel"
            placeholder="+966 5X XXX XXXX"
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none"
            style={fieldStyle}
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-[12.5px] font-semibold">{tr("الخدمة", "Service")}</label>
        <input
          required
          value={form.service}
          onChange={set("service")}
          placeholder={tr("اكتب الخدمة اللي تبغاها", "Write the service you want")}
          className="w-full rounded-xl border px-4 py-3 text-sm outline-none"
          style={fieldStyle}
        />
        {specialties.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {specialties.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setForm((f) => ({ ...f, service: s }))}
                className="rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition"
                style={
                  form.service === s
                    ? { borderColor: theme.accent, backgroundColor: theme.accent, color: theme.btnText }
                    : { borderColor: theme.line, color: theme.ink }
                }
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-[12.5px] font-semibold">{tr("التاريخ", "Date")}</label>
          <input
            required
            dir="ltr"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: maskDate(e.target.value) }))}
            placeholder="dd/mm/yyyy"
            inputMode="numeric"
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none"
            style={fieldStyle}
          />
        </div>
        <div>
          <label className="mb-2 block text-[12.5px] font-semibold">{tr("الوقت", "Time")}</label>
          <input
            required
            type="time"
            dir="ltr"
            value={form.time}
            onChange={set("time")}
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none"
            style={fieldStyle}
          />
        </div>
      </div>

      {error && (
        <p className="mt-5 rounded-xl bg-red-50 px-4 py-2.5 text-[12.5px] text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1eb658] disabled:opacity-70"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
        {saving ? tr("جاري الإرسال…", "Sending…") : tr("أرسل الحجز عبر واتساب", "Send booking via WhatsApp")}
      </button>
      <p className="mt-3 text-center text-[11px] opacity-60">
        {tr(
          "بالإرسال يفتح واتساب العيادة برسالة جاهزة، ويُسجل الحجز في النظام.",
          "Submitting opens the clinic's WhatsApp with a ready message and records the booking.",
        )}
      </p>
    </form>
  );
}