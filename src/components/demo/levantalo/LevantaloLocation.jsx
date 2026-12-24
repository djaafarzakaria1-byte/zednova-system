import { Clock, Instagram, MapPin, Music2, Phone, Sparkles } from "lucide-react";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { whatsappDigits } from "@/lib/demoClinics";
import { useLang } from "@/lib/lang";

export default function LevantaloLocation({ clinic }) {
  const { tr, isEn } = useLang();
  const hours = isEn ? clinic.hoursEn : clinic.hoursAr;
  const amenities = isEn ? clinic.amenitiesEn : clinic.amenitiesAr;

  return (
    <section id="location" className="py-28 md:py-36" style={{ backgroundColor: GOLD.cream }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("موقعنا", "Our location")} title={tr("موقعنا", "Our location")} />
        </Reveal>

        <div className="mt-16 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div
            className="overflow-hidden rounded-[28px] border-[3px] bg-white"
            style={{ borderColor: GOLD.gold, boxShadow: `0 44px 90px -70px ${GOLD.mochaDeep}` }}
          >
            <iframe
              title={isEn ? `${clinic.nameEn} location map` : `خريطة موقع ${clinic.nameAr}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(clinic.mapQuery)}&output=embed`}
              className="h-[440px] w-full lg:h-[520px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div
            className="rounded-[28px] border bg-white p-8 sm:p-10"
            style={{ borderColor: GOLD.line, boxShadow: `0 44px 90px -70px ${GOLD.mochaDeep}` }}
          >
            <div className="flex items-start gap-4">
              <MapPin className="mt-1 h-6 w-6 shrink-0" style={{ color: GOLD.gold }} />
              <p className="text-[18px] leading-9" style={{ color: GOLD.ink }}>
                {isEn ? clinic.addressEn : clinic.addressAr}
              </p>
            </div>

            <div className="mt-8 flex items-start gap-4">
              <Phone className="mt-1 h-6 w-6 shrink-0" style={{ color: GOLD.gold }} />
              <a
                href={`tel:${whatsappDigits(clinic.phone)}`}
                dir="ltr"
                className="text-[20px] font-extrabold"
                style={{ color: GOLD.goldDeep }}
              >
                {clinic.phone}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              {clinic.instagram && (
                <a
                  href={`https://www.instagram.com/${clinic.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="flex items-center gap-2.5 text-[16px]"
                  style={{ color: GOLD.muted }}
                >
                  <Instagram className="h-5 w-5" style={{ color: GOLD.gold }} />@{clinic.instagram}
                </a>
              )}
              {clinic.tiktok && (
                <a
                  href={clinic.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="flex items-center gap-2.5 text-[16px]"
                  style={{ color: GOLD.muted }}
                >
                  <Music2 className="h-5 w-5" style={{ color: GOLD.gold }} />TikTok
                </a>
              )}
            </div>

            <h3 className="mt-9 font-heading text-[20px] font-extrabold" style={{ color: GOLD.goldDeep }}>
              {tr("ساعات العمل", "Opening hours")}
            </h3>
            <ul className="mt-4 space-y-3">
              {hours.map((line) => (
                <li key={line} className="flex items-start gap-3 text-[16px] leading-8" style={{ color: GOLD.ink }}>
                  <Clock className="mt-1.5 h-5 w-5 shrink-0" style={{ color: GOLD.gold }} />
                  {line}
                </li>
              ))}
            </ul>

            <h3 className="mt-8 font-heading text-[20px] font-extrabold" style={{ color: GOLD.goldDeep }}>
              {tr("المزايا", "Amenities")}
            </h3>
            <ul className="mt-4 space-y-3">
              {amenities.map((line) => (
                <li key={line} className="flex items-start gap-3 text-[16px] leading-8" style={{ color: GOLD.ink }}>
                  <Sparkles className="mt-1.5 h-5 w-5 shrink-0" style={{ color: GOLD.gold }} />
                  {line}
                </li>
              ))}
            </ul>

            <a
              href={clinic.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex w-full items-center justify-center rounded-full px-7 py-4 text-[16px] font-extrabold text-white transition hover:opacity-90"
              style={{ backgroundColor: GOLD.goldDeep }}
            >
              {tr("افتح في خرائط جوجل", "Open in Google Maps")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}