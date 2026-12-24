import { useEffect, useState } from "react";
import { ArrowLeft, Check, Clock, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/lang";

const EN_STATS = [
  { value: "7 days", label: "and you're live" },
  { value: "24/7", label: "automatic replies" },
  { value: "+3 hours", label: "saved daily at reception" },
];

export default function Hero({ content }) {
  const [offset, setOffset] = useState(0);
  const { isEn, tr } = useLang();

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setOffset(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const shift = Math.min(offset, 800) * 0.28;
  const stats = isEn ? EN_STATS : content.stats || [];

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div
          className="h-[118%] w-full will-change-transform"
          style={{ transform: `translate3d(0, ${shift}px, 0) scale(1.06)` }}
        >
          <Image src={content.banner} alt="عيادة أسنان حديثة في الرياض" className="h-full w-full" fittingType="fill" />
        </div>
        <div className="absolute inset-0 bg-[#3A1560]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2A0F45]/85 via-[#2A0F45]/25 to-[#2A0F45]/60" />
        <div className="absolute -top-32 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-[#B98CF0]/25 blur-[120px] animate-glow" />
      </div>

      <div className="wrap relative flex min-h-[620px] flex-col items-center justify-center py-20 text-center md:min-h-[720px] md:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11.5px] font-semibold text-white/90 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#E3CDFB]" />
          {tr(content.badge, "Built for dental and beauty clinics in Riyadh")}
        </span>

        <h1 className="mt-8 max-w-4xl font-heading text-[34px] font-extrabold leading-[1.22] tracking-tight text-white sm:text-5xl md:text-[64px] md:leading-[1.1]">
          {tr(content.title1, "Your clinic takes bookings")}
          <span className="text-gradient">{tr(content.accent, " 24/7")}</span>
          <br className="hidden sm:block" /> {tr(content.title2, "without anyone picking up the phone")}
        </h1>

        <p className="mt-7 max-w-2xl text-[14.5px] leading-8 text-white/75 sm:text-base">
          {tr(
            content.subtitle,
            "An automatic WhatsApp booking system in Saudi Arabic: it answers your patient, books the appointment, reminds them before the visit and follows up afterwards. We install it for your clinic and train your team within 7 days.",
          )}
        </p>

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <a href="#book" className="btn-glow w-full animate-floaty-slow sm:w-auto">
            {tr(content.ctaPrimary, "Book a free demo")}
            <ArrowLeft className="h-4 w-4" />
          </a>
          <a href="#offer" className="btn-glass w-full sm:w-auto">
            {tr(content.ctaSecondary, "See the offer and price")}
          </a>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-[#E3CDFB]" /> {tr("بدون عقود طويلة", "No long contracts")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-[#E3CDFB]" /> {tr("يشتغل على رقمك الحالي", "Works on your current number")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#E3CDFB]" /> {tr("تسليم خلال 7 أيام", "Delivered in 7 days")}
          </span>
        </div>

        <div className="mt-14 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`glass rounded-[24px] px-5 py-5 text-center shadow-[0_30px_60px_-40px_rgba(0,0,0,0.8)] ${i === 1 ? "animate-floaty" : i === 2 ? "animate-floaty-slow" : ""}`}
            >
              <div className="font-heading text-2xl font-extrabold text-white">{s.value}</div>
              <div className="mt-1 text-[11.5px] leading-5 text-white/65">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}