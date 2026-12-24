import { Accessibility, Car, CreditCard, MapPin } from "lucide-react";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloWhy } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

const ICONS = [MapPin, Car, CreditCard, Accessibility];

export default function LevantaloWhy({ clinic }) {
  const { isEn } = useLang();
  const why = useLevantaloWhy();
  const title = isEn ? `Why ${clinic.nameEn}` : `لماذا ${clinic.nameAr}`;

  return (
    <section id="why" className="py-28 md:py-36" style={{ backgroundColor: GOLD.cream }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={title} title={title} />
        </Reveal>

        <div className="mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {why.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={`${item.title}-${i}`} delay={i * 80}>
                <div
                  className="flex h-full flex-col rounded-[26px] border bg-white p-8 text-center transition duration-500 hover:-translate-y-1.5"
                  style={{ borderColor: GOLD.line, boxShadow: `0 36px 70px -62px ${GOLD.mochaDeep}` }}
                >
                  <span
                    className="mx-auto grid h-16 w-16 place-items-center rounded-full"
                    style={{ background: `linear-gradient(140deg, ${GOLD.goldLight}, ${GOLD.gold})`, color: GOLD.mochaDeep }}
                  >
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 font-heading text-[20px] font-extrabold" style={{ color: GOLD.goldDeep }}>
                    {isEn ? item.titleEn : item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-8" style={{ color: GOLD.muted }}>
                    {isEn ? item.bodyEn : item.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}