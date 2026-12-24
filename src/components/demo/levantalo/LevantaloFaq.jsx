import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloFaq } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

export default function LevantaloFaq() {
  const { tr, isEn } = useLang();
  const faq = useLevantaloFaq();
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="py-28 md:py-36" style={{ backgroundColor: GOLD.creamSoft }}>
      <div className="mx-auto w-full max-w-4xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("أسئلة شائعة", "FAQ")} title={tr("أسئلة شائعة", "FAQ")} />
        </Reveal>

        <div className="mt-14 space-y-4">
          {faq.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-[24px] border bg-white"
                style={{ borderColor: isOpen ? GOLD.gold : GOLD.line }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-7 py-6 text-start"
                >
                  <span className="font-heading text-[19px] font-extrabold" style={{ color: GOLD.goldDeep }}>
                    {isEn ? item.qEn : item.q}
                  </span>
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                    style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                {isOpen && (
                  <p className="px-7 pb-7 text-[16px] leading-9" style={{ color: GOLD.muted }}>
                    {isEn ? item.aEn : item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}