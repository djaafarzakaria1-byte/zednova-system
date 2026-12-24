import SectionHead from "@/components/demo/levantalo/SectionHead";
import Media, { isVideoUrl } from "@/components/demo/levantalo/Media";
import Reveal from "@/components/ui/Reveal";
import { GOLD } from "@/lib/levantaloData";
import { useLevantaloDevices } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

function DevicePhoto({ src, alt }) {
  if (!src) return null;

  const isPoster = !isVideoUrl(src) && src.includes("/files/mp/public/");

  if (!isPoster) {
    return (
      <div className="overflow-hidden rounded-[24px] border bg-white" style={{ borderColor: GOLD.line }}>
        <Media src={src} alt={alt} className="aspect-[72/100] w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-[72/100] w-full overflow-hidden rounded-t-full rounded-b-[24px] border bg-white"
      style={{ borderColor: GOLD.line }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="absolute left-0 top-0 w-[165.3%] max-w-none -translate-x-[21%] -translate-y-[17.5%]"
      />
    </div>
  );
}

export default function LevantaloDevices() {
  const { tr, isEn } = useLang();
  const devices = useLevantaloDevices();

  return (
    <section id="devices" className="py-28 md:py-36" style={{ backgroundColor: GOLD.cream }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("أجهزتنا", "Our devices")} title={tr("أجهزتنا", "Our devices")} />
        </Reveal>
        <p className="mx-auto mt-8 max-w-2xl text-center text-[16px] leading-8" style={{ color: GOLD.muted }}>
          {tr(
            "تسعة أجهزة وتقنيات في العيادة، لكل جهاز فوائده الموضحة.",
            "Nine devices and technologies at the clinic, with each device's benefits explained.",
          )}
        </p>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {devices.map((device, i) => (
            <Reveal key={`${device.name}-${i}`} delay={(i % 3) * 90}>
              <div
                className="flex h-full flex-col rounded-[30px] border bg-white p-7 transition duration-500 hover:-translate-y-1.5"
                style={{ borderColor: GOLD.line, boxShadow: `0 40px 80px -60px ${GOLD.mochaDeep}` }}
              >
                <DevicePhoto src={device.image} alt={isEn ? device.nameEn : device.name} />
                <h3
                  className="mt-8 text-center font-heading text-[26px] font-extrabold leading-tight"
                  style={{ color: GOLD.goldDeep }}
                >
                  {isEn ? device.nameEn : device.name}
                </h3>
                <ol className="mt-6 space-y-3">
                  {(isEn ? device.benefitsEn : device.benefits).map((benefit, idx) => (
                    <li
                      key={benefit}
                      className="flex gap-2.5 text-[15.5px] leading-8"
                      style={{ color: GOLD.muted }}
                    >
                      <span className="font-extrabold" style={{ color: GOLD.gold }}>
                        {idx + 1}-
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}