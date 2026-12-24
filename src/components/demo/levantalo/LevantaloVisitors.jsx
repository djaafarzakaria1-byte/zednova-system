import Media, { isVideoUrl } from "@/components/demo/levantalo/Media";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloVisitors } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

export default function LevantaloVisitors() {
  const visitors = useLevantaloVisitors();
  const { tr, isEn } = useLang();

  return (
    <section id="visitors" className="py-28 md:py-36" style={{ backgroundColor: GOLD.cream }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("زارونا", "Our visitors")} title={tr("زارونا", "Our visitors")} />
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-9 sm:grid-cols-2">
          {visitors.map((person, i) => {
            const video = isVideoUrl(person.image);
            return (
            <Reveal key={`${person.name}-${i}`} delay={(i % 2) * 80}>
              <div
                className={`gold-shine overflow-hidden rounded-[28px] border-[3px] bg-white p-2 ${
                  video ? "mx-auto w-full max-w-[340px]" : ""
                }`}
                style={{ borderColor: GOLD.gold, boxShadow: `0 44px 90px -70px ${GOLD.mochaDeep}` }}
              >
                <div
                  className={
                    video
                      ? "aspect-[9/16] overflow-hidden rounded-[22px] bg-black"
                      : "overflow-hidden rounded-[22px]"
                  }
                >
                  <Media
                    src={person.image}
                    alt={isEn ? person.nameEn || person.name : person.name}
                    className={
                      video
                        ? "h-full w-full object-cover"
                        : "aspect-[4/5] w-full object-cover object-top"
                    }
                  />
                </div>
                <div className="px-4 py-5 text-center">
                  <p className="text-[13px] font-bold tracking-[0.14em]" style={{ color: GOLD.gold }}>
                    {tr("من ضيوفنا", "Among our guests")}
                  </p>
                  <p
                    className="mt-2.5 font-heading text-[18px] font-extrabold leading-snug sm:text-[20px]"
                    style={{ color: GOLD.goldDeep }}
                  >
                    {isEn ? person.nameEn || person.name : person.name}
                  </p>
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