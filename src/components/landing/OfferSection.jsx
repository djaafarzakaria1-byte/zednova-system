import { Check, Globe, Sparkles } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { useLang } from "@/lib/lang";

const included = [
  "رد تلقائي 24/7 بالعربي السعودي",
  "حجز تلقائي وربط بالتقويم",
  "تذكيرات المواعيد والمتابعة",
  "لوحة CRM لكل عميل",
  "تدريب كامل لفريق العيادة",
  "دعم فني بعد التسليم",
];

const includedEn = [
  "24/7 automatic replies in Saudi Arabic",
  "Automatic booking linked to the calendar",
  "Appointment reminders and follow-up",
  "A CRM dashboard for every client",
  "Full training for your clinic team",
  "Technical support after delivery",
];

const siteItems = [
  "موقع تعريفي بالعربي يفتح بسرعة على الجوال",
  "صفحة الخدمات والأسعار وفريق العيادة",
  "زر حجز مباشر متصل بنظام الواتساب",
  "يظهر في نتائج بحث جوجل باسم عيادتك",
];

const siteItemsEn = [
  "An Arabic profile site that loads fast on mobile",
  "Services, prices and clinic team page",
  "A direct booking button connected to the WhatsApp system",
  "Shows in Google results under your clinic name",
];

const EN_PRICES = {
  heading: "Launch offer for the first two clinics in Riyadh",
  sub: "Launch price $1,500 instead of $1,800, in exchange for a video testimonial after go-live.",
  standard: "$1,800",
  standardNote: "$900 before we start and $900 after delivery.",
  launch: "$1,500",
  launchOld: "$1,800",
  launchNote: "$750 before we start and $750 after delivery, in exchange for a video testimonial.",
  delivery: "Delivered within 7 days of agreement",
};

export default function OfferSection({ prices, onPickWebsite }) {
  const { isEn, tr } = useLang();
  const p = isEn ? EN_PRICES : prices;
  const includedItems = isEn ? includedEn : included;
  const siteItemList = isEn ? siteItemsEn : siteItems;

  return (
    <section id="offer" className="relative overflow-hidden bg-white py-20 md:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-10 h-[360px] w-[680px] -translate-x-1/2 rounded-full bg-primary/[0.05] blur-3xl" />

      <div className="wrap relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            {tr("العرض", "The offer")}
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-[42px]">
            {p.heading}
          </h2>
          <p className="mt-4 text-[15px] leading-8 text-muted-foreground">{p.sub}</p>
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-4xl items-stretch gap-6 md:grid-cols-2">
          <Reveal>
            <div className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-[linear-gradient(150deg,#4A1D7A_0%,#5B2C8A_45%,#2A0F45_100%)] p-8 text-white shadow-[0_50px_90px_-45px_rgba(74,29,122,0.95)] transition duration-500 hover:-translate-y-1.5">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl animate-glow" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#B98CF0]/25 blur-3xl" />
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur">
                <Sparkles className="h-3 w-3" />
                {tr("أول عيادتين فقط", "First two clinics only")}
              </span>
              <div className="mt-4 flex items-end gap-2">
                <span className="font-heading text-5xl font-extrabold tracking-tight">{p.launch}</span>
                <span className="pb-2 text-sm text-white/55 line-through">{p.launchOld}</span>
              </div>
              <p className="mt-3 text-[13.5px] leading-7 text-white/75">{p.launchNote}</p>
              <ul className="mt-6 space-y-3 text-[13.5px]">
                {includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/20">
                      <Check className="h-3 w-3 text-white" />
                    </span>
                    <span className="text-white/90">{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#book"
                className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-primary shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-white/95"
              >
                {tr("احجز مكان عيادتك", "Book your clinic's spot")}
              </a>
              <p className="mt-3 text-center text-[11px] text-white/60">{p.delivery}</p>
            </div>
          </Reveal>

          <Reveal delay={110}>
            <div className="card-lux card-lift flex h-full flex-col p-8">
              <span className="text-xs font-semibold text-muted-foreground">
                {tr("السعر العادي", "Standard price")}
              </span>
              <div className="mt-3 flex items-end gap-2">
                <span className="font-heading text-4xl font-extrabold tracking-tight">{p.standard}</span>
                <span className="pb-1.5 text-xs text-muted-foreground">
                  {tr("دفعة واحدة", "one payment")}
                </span>
              </div>
              <p className="mt-4 text-[13.5px] leading-7 text-muted-foreground">{p.standardNote}</p>
              <ul className="mt-6 space-y-3 text-[13.5px]">
                {includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80} className="mx-auto mt-6 max-w-4xl">
          <div className="card-lux card-lift flex flex-col gap-6 p-8 md:flex-row md:items-center">
            <span className="icon-orb h-14 w-14 shrink-0">
              <Globe className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading text-xl font-extrabold">
                  {tr("موقع عيادة احترافي", "Professional clinic website")}
                </h3>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-bold text-primary">
                  {tr("إضافة اختيارية", "Optional add-on")}
                </span>
              </div>
              <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">
                {tr(
                  "إضافة على نظام الواتساب: موقع بسيط واحترافي لعيادتك، والحجز فيه يدخل على نفس النظام.",
                  "An add-on to the WhatsApp system: a simple, professional website for your clinic, with bookings flowing into the same system.",
                )}
              </p>
              <ul className="mt-4 grid gap-2 text-[13px] sm:grid-cols-2">
                {siteItemList.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:w-40">
              <button type="button" onClick={() => onPickWebsite?.()} className="btn-ghost w-full">
                {tr("أبغى الإضافة", "I want the add-on")}
              </button>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                {tr("السعر يُحدد في العرض التجريبي", "Price is set during the demo")}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}