import { BellRing, CalendarCheck2, GraduationCap, MessageCircle, Repeat2, Users } from "lucide-react";
import { Image } from "@/components/ui/image";
import Reveal from "@/components/ui/Reveal";
import { useLang } from "@/lib/lang";

const icons = [MessageCircle, CalendarCheck2, BellRing, Repeat2, Users, GraduationCap];

const illustrations = [
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/47b48a822f292a93b8e5c9df2fb37317_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/a82a78a874a63bf6ab4ed33c6c426897_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/9e63a61e656a12577f608e27b39d037e_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/4a997ed9ef68c182e1062cc1f78a0dbf_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/2199c12847638d662deda35158832680_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/7067b299d45a7aef63d8667a671a035d_generated_image.png",
];

const photos = [
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/678b751e728bd5922176a601eba7f0d7_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/0015c3ff79be167d3d25c834e8d6263e_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/e7073301f8788a9a5455b606e3b42121_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/91f6db21887e5a748d60d01e4eadc439_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/7bf262ffec78b4d8dfecd2776aa04307_generated_image.png",
  "https://media.base44.com/images/public/6b1a7ada45ae183924f9c1b8/030b2685ef3a8234b4b7af0f24a51a96_generated_image.png",
];

const EN_ITEMS = [
  {
    title: "24/7 automatic replies in Saudi Arabic",
    body: "Your patient writes at night or during a holiday, and the reply reaches them right away in your clinic's own tone.",
  },
  {
    title: "Automatic appointment booking",
    body: "The patient picks the service and an available time, and the appointment lands in the calendar with no reception work.",
  },
  {
    title: "Reminders that cut no-shows",
    body: "A reminder a day before and another two hours ahead, so fewer patients miss their visit and less revenue is lost.",
  },
  {
    title: "Automatic follow-up after the visit",
    body: "A follow-up message after the visit and an offer for the next one, so patients come back without being asked.",
  },
  {
    title: "A CRM for every client",
    body: "Every client, conversation and status in one dashboard, so you know who is new, who replied and who paid.",
  },
  {
    title: "Training your team",
    body: "We train your reception team on the system step by step, and you receive everything running and ready.",
  },
];

export default function Features({ items }) {
  const { isEn, tr } = useLang();
  const list = isEn ? EN_ITEMS : items;

  return (
    <section id="features" className="relative overflow-hidden bg-background py-20 md:py-28">
      <div className="pointer-events-none absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-[360px] w-[360px] rounded-full bg-[#7B3FB0]/[0.07] blur-3xl" />

      <div className="wrap relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            {tr("المميزات", "Features")}
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-tight sm:text-[42px]">
            {tr("كل شي يحتاجه استقبال عيادتك… ", "Everything your clinic reception needs… ")}
            <span className="text-gradient-dark">{tr("تلقائي", "automatically")}</span>
          </h2>
          <p className="mt-4 text-[15px] leading-8 text-muted-foreground">
            {tr(
              "نظام واحد يجمع الردود والحجوزات والتذكيرات والمتابعة، بدل ما يضيع المريض بين الواتساب والاتصالات.",
              "One system that brings replies, bookings, reminders and follow-up together, instead of losing patients between WhatsApp and phone calls.",
            )}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((f, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal key={f.title} delay={(i % 3) * 90}>
                <div className="card-lux card-lift group flex h-full flex-col overflow-hidden">
                  <div className="relative h-44 w-full overflow-hidden">
                    <Image
                      src={photos[i % photos.length]}
                      alt={f.title}
                      className="h-full w-full transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="relative h-40 w-full bg-[#F5F0FB]">
                    <Image
                      src={illustrations[i % illustrations.length]}
                      alt={f.title}
                      fittingType="fit"
                      className="h-full w-full transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7 pt-5">
                    <span className="icon-orb h-12 w-12 transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-heading text-[17px] font-bold leading-7">{f.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-7 text-muted-foreground">{f.body}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}