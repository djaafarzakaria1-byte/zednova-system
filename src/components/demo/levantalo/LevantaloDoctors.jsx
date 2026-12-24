import { MessageCircle } from "lucide-react";
import Media from "@/components/demo/levantalo/Media";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloDoctors } from "@/lib/levantaloContent";
import { whatsappDigits } from "@/lib/demoClinics";
import { useLang } from "@/lib/lang";

export default function LevantaloDoctors({ clinic }) {
  const { tr, isEn } = useLang();
  const doctors = useLevantaloDoctors();

  return (
    <section id="doctors" className="py-28 md:py-36" style={{ backgroundColor: GOLD.creamSoft }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("أطباؤنا", "Our doctors")} title={tr("أطباؤنا", "Our doctors")} />
        </Reveal>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor, i) => {
            const name = isEn ? doctor.nameEn : doctor.name;
            const link = `https://wa.me/${whatsappDigits(clinic.phone)}?text=${encodeURIComponent(
              tr(`أرغب بحجز موعد عند ${doctor.name}.`, `I would like to book an appointment with ${doctor.nameEn}.`),
            )}`;

            return (
              <Reveal key={`${doctor.name}-${i}`} delay={(i % 3) * 90}>
                <div
                  className="flex h-full flex-col overflow-hidden rounded-[28px] border bg-white transition duration-500 hover:-translate-y-1.5"
                  style={{ borderColor: GOLD.line, boxShadow: `0 40px 80px -62px ${GOLD.mochaDeep}` }}
                >
                  <Media
                    src={doctor.image}
                    alt={name}
                    className="aspect-[4/5] w-full object-cover object-[30%_25%]"
                  />
                  <div className="flex flex-1 flex-col p-7">
                    <h3 className="font-heading text-[24px] font-extrabold leading-tight" style={{ color: GOLD.goldDeep }}>
                      {name}
                    </h3>
                    <p className="mt-2 text-[15px]" style={{ color: GOLD.muted }}>
                      {isEn ? doctor.roleEn : doctor.role}
                    </p>
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border-2 px-5 py-3 text-[14px] font-extrabold transition hover:opacity-90"
                      style={{ borderColor: GOLD.gold, color: GOLD.goldDeep }}
                    >
                      <MessageCircle className="h-4 w-4" />
                      {tr("احجز عند هذا الطبيب", "Book with this doctor")}
                    </a>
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