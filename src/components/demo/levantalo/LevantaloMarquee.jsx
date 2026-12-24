import { GOLD, SPECIALTIES, SPECIALTIES_EN } from "@/lib/levantaloData";
import { useLang } from "@/lib/lang";

export default function LevantaloMarquee({ clinic }) {
  const { isEn } = useLang();
  const ar = clinic?.specialtiesAr?.length ? clinic.specialtiesAr : SPECIALTIES;
  const en = clinic?.specialtiesEn?.length ? clinic.specialtiesEn : SPECIALTIES_EN;
  const base = isEn ? en : ar;
  const row = [...base, ...base];

  return (
    <div
      dir="ltr"
      className="relative overflow-hidden border-y py-4"
      style={{ borderColor: GOLD.goldDeep, backgroundColor: GOLD.gold }}
    >
      <div className="zed-marquee flex w-max items-center">
        {row.map((item, i) => (
          <span key={i} className="flex items-center whitespace-nowrap">
            <span className="px-6 text-[13.5px] font-extrabold tracking-wide" style={{ color: GOLD.mochaDeep }}>
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: `${GOLD.mochaDeep}88` }} />
          </span>
        ))}
      </div>
    </div>
  );
}