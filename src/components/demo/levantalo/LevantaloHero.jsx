import { MapPin, MessageCircle, Star } from "lucide-react";
import Media from "@/components/demo/levantalo/Media";
import { GOLD } from "@/lib/levantaloData";
import { whatsappDigits } from "@/lib/demoClinics";
import { useLang } from "@/lib/lang";

const PARTICLES = [
  { left: "8%", top: "22%", size: 5, delay: "0s" },
  { left: "18%", top: "64%", size: 3, delay: "1.4s" },
  { left: "28%", top: "34%", size: 4, delay: "2.6s" },
  { left: "41%", top: "12%", size: 3, delay: "0.8s" },
  { left: "52%", top: "72%", size: 5, delay: "3.4s" },
  { left: "63%", top: "28%", size: 3, delay: "2.1s" },
  { left: "74%", top: "58%", size: 4, delay: "1.1s" },
  { left: "86%", top: "18%", size: 5, delay: "2.9s" },
  { left: "92%", top: "70%", size: 3, delay: "0.4s" },
];

export default function LevantaloHero({ clinic, content }) {
  const { tr, isEn } = useLang();
  const waLink = `https://wa.me/${whatsappDigits(clinic.phone)}?text=${encodeURIComponent(
    tr(`مرحباً ${clinic.nameAr}، أرغب بحجز موعد.`, `Hello ${clinic.nameEn}, I would like to book an appointment.`),
  )}`;

  return (
    <section
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${GOLD.mochaDeep} 0%, ${GOLD.mocha} 48%, ${GOLD.mochaMid} 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-25">
        <Media src={content.banner} alt="" background className="h-full w-full object-cover" />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 80% 0%, rgba(184,137,43,0.22) 0%, rgba(42,24,15,0) 60%)",
        }}
      />

      <div className="pointer-events-none absolute inset-0">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="zed-particle absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: GOLD.goldLight,
              animationDelay: p.delay,
              boxShadow: `0 0 10px ${GOLD.goldLight}`,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 py-20 md:grid-cols-2 md:py-28">
        <div className="text-center md:text-start">
          <div
            className="flex items-center justify-center gap-3 text-[11px] font-bold tracking-[0.36em] md:justify-start"
            style={{ color: GOLD.goldLight }}
          >
            <span className="h-px w-10" style={{ backgroundColor: GOLD.gold }} />
            {clinic.eyebrow || "LEVANTALO"}
          </div>

          <h1
            className="mt-6 font-heading text-[62px] font-extrabold leading-[1.02] tracking-tight sm:text-[96px] lg:text-[118px]"
            style={{
              backgroundImage: `linear-gradient(120deg, ${GOLD.goldLight} 0%, ${GOLD.gold} 55%, #F4E3BE 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {content.title}
          </h1>

          <p className="mt-6 text-[17px] font-semibold sm:text-[21px]" style={{ color: `${GOLD.onDark}cc` }}>
            {content.subtitle}
          </p>

          <span
            className="mt-8 inline-flex items-center gap-2 rounded-full border px-6 py-3 text-[14px] font-semibold"
            style={{ borderColor: `${GOLD.goldLight}66`, backgroundColor: "rgba(255,255,255,0.08)", color: GOLD.onDark }}
          >
            <span className="inline-flex items-center gap-0.5" style={{ color: GOLD.goldLight }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4" fill="currentColor" />
              ))}
            </span>
            {clinic.rating} {tr("من 5", "of 5")}
            <span className="font-normal opacity-70">({clinic.reviews} {tr("تقييم", "reviews")})</span>
          </span>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row md:justify-start">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="zed-pulse inline-flex w-full items-center justify-center gap-3 rounded-full px-10 text-[18px] font-extrabold text-white transition hover:opacity-95 sm:w-auto"
              style={{ backgroundColor: GOLD.gold, paddingTop: 22, paddingBottom: 22 }}
            >
              <MessageCircle className="h-6 w-6" />
              {tr("احجز عبر واتساب", "Book on WhatsApp")}
            </a>
            <a
              href={clinic.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border px-9 text-[16px] font-bold transition hover:bg-white/10 sm:w-auto"
              style={{ borderColor: `${GOLD.goldLight}88`, color: GOLD.onDark, paddingTop: 18, paddingBottom: 18 }}
            >
              <MapPin className="h-5 w-5" />
              {tr("عرض على الخريطة", "View on map")}
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[460px]">
          <div
            className="absolute -inset-5 rounded-t-full rounded-b-[48px] opacity-70 blur-2xl"
            style={{ background: `linear-gradient(160deg, ${GOLD.gold}, transparent 70%)` }}
          />
          <div
            className="relative overflow-hidden rounded-t-full rounded-b-[34px] border-[3px]"
            style={{ borderColor: GOLD.goldLight, backgroundColor: "#FFFFFF" }}
          >
            <Media
              src={content.arch}
              alt={isEn ? clinic.nameEn : clinic.nameAr}
              className="h-[440px] w-full object-cover sm:h-[600px]"
            />
          </div>
          <div
            className="absolute -bottom-5 start-4 rounded-2xl border px-5 py-3 text-[13px] font-bold shadow-xl"
            style={{ borderColor: GOLD.gold, backgroundColor: GOLD.cream, color: GOLD.goldDeep }}
          >
            {isEn ? clinic.badgeEn : clinic.badgeAr}
          </div>
        </div>
      </div>
    </section>
  );
}