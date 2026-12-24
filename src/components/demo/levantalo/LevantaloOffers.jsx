import { Gem, MessageCircle, Sparkles, Stethoscope } from "lucide-react";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Media from "@/components/demo/levantalo/Media";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloOffers } from "@/lib/levantaloContent";
import { whatsappDigits } from "@/lib/demoClinics";
import { useLang } from "@/lib/lang";

const icons = [Sparkles, Gem, Stethoscope];

export default function LevantaloOffers({ clinic }) {
  const { tr, isEn } = useLang();
  const offers = useLevantaloOffers();
  const waLink = `https://wa.me/${whatsappDigits(clinic.phone)}?text=${encodeURIComponent(
    tr(`مرحباً ${clinic.nameAr}، أرغب بمعرفة العروض الحالية.`, `Hello ${clinic.nameEn}, I would like to know the current offers.`),
  )}`;

  return (
    <section
      id="offers"
      className="relative py-28 md:py-36"
      style={{ background: `linear-gradient(180deg, ${GOLD.mochaMid} 0%, ${GOLD.mocha} 100%)` }}
    >
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("عروضنا", "Our offers")} title={tr("عروضنا", "Our offers")} onDark />
        </Reveal>

        <div className="mt-16 grid gap-7 sm:grid-cols-3">
          {offers.map((offer, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal key={`${offer.title}-${i}`} delay={i * 110}>
                <div
                  className="gold-shine flex h-full flex-col rounded-[26px] border p-8 text-center backdrop-blur-md transition duration-500 hover:-translate-y-2"
                  style={{
                    borderColor: `${GOLD.goldLight}80`,
                    background: "linear-gradient(165deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))",
                    boxShadow: "0 34px 70px -46px #000000",
                  }}
                >
                  <span
                    className="mx-auto grid h-16 w-16 place-items-center rounded-full"
                    style={{
                      background: `linear-gradient(140deg, ${GOLD.goldLight}, ${GOLD.gold})`,
                      color: GOLD.mochaDeep,
                    }}
                  >
                    <Icon className="h-7 w-7" />
                  </span>
                  {offer.image && (
                    <Media
                      src={offer.image}
                      alt={isEn ? offer.titleEn || offer.title : offer.title}
                      className="mt-6 aspect-[4/3] w-full rounded-[20px] object-cover"
                    />
                  )}
                  <h3 className="mt-6 font-heading text-[26px] font-extrabold" style={{ color: GOLD.goldLight }}>
                    {isEn ? offer.titleEn : offer.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[15px] leading-8" style={{ color: `${GOLD.onDark}cc` }}>
                    {isEn ? offer.bodyEn : offer.body}
                  </p>
                  <p className="mt-6 text-[14px] font-extrabold" style={{ color: GOLD.goldLight }}>
                    {tr("عرض خاص - استفسر عبر واتساب", "Special offer - ask on WhatsApp")}
                  </p>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[14px] font-extrabold transition hover:opacity-90"
                    style={{ backgroundColor: GOLD.gold, color: GOLD.mochaDeep }}
                  >
                    <MessageCircle className="h-4 w-4" />
                    {tr("استفسر عبر واتساب", "Ask on WhatsApp")}
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}