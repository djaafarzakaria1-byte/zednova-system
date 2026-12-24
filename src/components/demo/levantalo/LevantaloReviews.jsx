import { Quote, Star } from "lucide-react";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloReviews } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

export default function LevantaloReviews() {
  const reviews = useLevantaloReviews();
  const { tr, isEn } = useLang();

  return (
    <section id="reviews" className="py-28 md:py-36" style={{ backgroundColor: GOLD.creamSoft }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("آراء عملائنا", "Client reviews")} title={tr("آراء عملائنا", "Client reviews")} />
        </Reveal>

        <div className="mt-16 grid gap-7 sm:grid-cols-2">
          {reviews.map((review, i) => (
            <Reveal key={`${review.name}-${i}`} delay={(i % 2) * 80}>
              <div
                className="flex h-full flex-col rounded-[26px] border bg-white p-8"
                style={{ borderColor: GOLD.line, boxShadow: `0 36px 70px -64px ${GOLD.mochaDeep}` }}
              >
                <Quote className="h-8 w-8" style={{ color: GOLD.goldLight }} />
                <p className="mt-5 flex-1 text-[16px] leading-9" style={{ color: GOLD.ink }}>
                  {isEn ? review.textEn || review.text : review.text}
                </p>
                <div className="mt-6 flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: GOLD.line }}>
                  <span className="font-heading text-[16px] font-extrabold" style={{ color: GOLD.goldDeep }}>
                    {review.name}
                  </span>
                  <span className="inline-flex gap-0.5" style={{ color: GOLD.gold }}>
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="h-4 w-4" fill="currentColor" />
                    ))}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 text-center text-[15px] font-bold" style={{ color: GOLD.muted }}>
          {tr("وهناك المزيد من الآراء", "And many more reviews")}
        </p>
      </div>
    </section>
  );
}