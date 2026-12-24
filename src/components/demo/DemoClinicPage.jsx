import { Clock, Instagram, Link2, MapPin, Phone, Star } from "lucide-react";
import { LangToggle, useLang } from "@/lib/lang";
import { CLINICS, whatsappDigits } from "@/lib/demoClinics";
import DemoBookingForm from "@/components/demo/DemoBookingForm";

export default function DemoClinicPage({ slug }) {
  const clinic = CLINICS[slug];
  const { isEn, tr } = useLang();

  const t = clinic.theme;
  const name = isEn ? clinic.nameEn : clinic.nameAr;
  const address = isEn ? clinic.addressEn : clinic.addressAr;
  const hours = isEn ? clinic.hoursEn : clinic.hoursAr;
  const amenities = isEn ? clinic.amenitiesEn : clinic.amenitiesAr;
  const waLink = `https://wa.me/${whatsappDigits(clinic.phone)}?text=${encodeURIComponent(
    tr("مرحباً، أرغب بحجز موعد.", "Hello, I would like to book an appointment."),
  )}`;

  return (
    <div
      dir={isEn ? "ltr" : "rtl"}
      className="min-h-screen font-body"
      style={{ backgroundColor: t.bg, color: t.ink }}
    >
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{ borderColor: t.line, backgroundColor: `${t.bg}e6` }}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-5xl items-center justify-between gap-4 px-5">
          <span className="font-heading text-[15px] font-extrabold leading-tight tracking-[0.06em]">
            {name}
          </span>
          <LangToggle tone="light" />
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 start-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-40 blur-3xl" style={{ backgroundColor: t.soft }} />
        <div className="relative mx-auto max-w-4xl px-5 py-16 text-center md:py-24">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11.5px] font-semibold"
            style={{ borderColor: t.line, backgroundColor: "#FFFFFF" }}
          >
            <span className="inline-flex items-center gap-0.5" style={{ color: t.accent }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star
                  key={i}
                  className="h-3.5 w-3.5"
                  fill={i < Math.round(Number(clinic.rating)) ? "currentColor" : "none"}
                />
              ))}
            </span>
            <span>
              {clinic.rating} {tr("من 5", "out of 5")} ({clinic.reviews} {tr("تقييم", "reviews")})
            </span>
          </span>

          <h1 className="mx-auto mt-7 max-w-3xl font-heading text-[32px] font-extrabold leading-[1.2] md:text-[52px]">
            {name}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[13.5px] leading-7 opacity-70">{address}</p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-bold text-white shadow-[0_18px_35px_-18px_rgba(37,211,102,0.9)] transition hover:bg-[#1eb658] sm:w-auto"
            >
              {tr("احجز عبر واتساب", "Book on WhatsApp")}
            </a>
            <a
              href={clinic.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-7 py-3.5 text-sm font-bold transition hover:opacity-80 sm:w-auto"
              style={{ borderColor: t.accent, color: t.accent }}
            >
              {tr("عرض على الخريطة", "View on map")}
            </a>
          </div>
        </div>
      </section>

      <section id="location" className="py-16 md:py-20" style={{ backgroundColor: t.soft }}>
        <div className="mx-auto grid w-full max-w-5xl gap-8 px-5 md:grid-cols-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>
              {tr("موقعنا", "Our location")}
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold md:text-3xl">
              {tr("موقعنا", "Our location")}
            </h2>

            <div className="mt-6 space-y-4 text-[13.5px] leading-7">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0" style={{ color: t.accent }} />
                <span>{address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0" style={{ color: t.accent }} />
                <a href={`tel:${whatsappDigits(clinic.phone)}`} dir="ltr" className="font-semibold">
                  {clinic.phone}
                </a>
              </div>
              {clinic.instagram && (
                <div className="flex items-start gap-3">
                  <Instagram className="mt-1 h-4 w-4 shrink-0" style={{ color: t.accent }} />
                  <span dir="ltr">@{clinic.instagram}</span>
                </div>
              )}
              {clinic.digital && (
                <div className="flex items-start gap-3">
                  <Link2 className="mt-1 h-4 w-4 shrink-0" style={{ color: t.accent }} />
                  <span>{clinic.digital}</span>
                </div>
              )}
            </div>

            <h3 className="mt-8 text-[13px] font-bold uppercase tracking-[0.12em] opacity-60">
              {tr("ساعات العمل", "Working hours")}
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] leading-7">
              {hours.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <Clock className="mt-1 h-3.5 w-3.5 shrink-0" style={{ color: t.accent }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-[13px] font-bold uppercase tracking-[0.12em] opacity-60">
              {tr("المزايا", "Amenities")}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {amenities.map((a) => (
                <li
                  key={a}
                  className="rounded-full border px-3 py-1.5 text-[11.5px] font-medium"
                  style={{ borderColor: t.line, backgroundColor: "#FFFFFF" }}
                >
                  {a}
                </li>
              ))}
            </ul>

            <a
              href={clinic.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center rounded-full px-6 py-3 text-[13px] font-bold transition hover:opacity-90"
              style={{ backgroundColor: t.accent, color: t.btnText }}
            >
              {tr("افتح في خرائط جوجل", "Open in Google Maps")}
            </a>
          </div>

          <div
            className="overflow-hidden rounded-3xl border bg-white shadow-sm"
            style={{ borderColor: t.line, minHeight: "320px" }}
          >
            <iframe
              title={tr("خريطة موقع العيادة", "Clinic location map")}
              src={`https://www.google.com/maps?q=${encodeURIComponent(clinic.mapQuery)}&output=embed`}
              className="h-full min-h-[320px] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section id="book" className="py-16 md:py-20">
        <div className="mx-auto w-full max-w-3xl px-5">
          <div className="text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>
              {tr("الحجز", "Booking")}
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold md:text-3xl">
              {tr("احجز موعدك", "Book your appointment")}
            </h2>
            <p className="mt-3 text-[13.5px] leading-7 opacity-70">
              {tr(
                "اكتب بياناتك ونرسلها لك على واتساب العيادة مباشرة.",
                "Fill in your details and we will send them straight to the clinic's WhatsApp.",
              )}
            </p>
          </div>

          <div className="mt-8">
            <DemoBookingForm clinic={clinic} />
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-[11px]" style={{ borderColor: t.line }}>
        <span className="opacity-60">{tr("نظام Zednova", "Powered by Zednova")}</span>
      </footer>
    </div>
  );
}