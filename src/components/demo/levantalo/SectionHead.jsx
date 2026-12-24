import { GOLD } from "@/lib/levantaloData";

export default function SectionHead({ eyebrow, title, onDark = false }) {
  return (
    <div className="text-center">
      <span
        className="text-[12px] font-bold uppercase tracking-[0.34em] sm:text-[13px]"
        style={{ color: onDark ? GOLD.goldLight : GOLD.gold }}
      >
        {eyebrow}
      </span>

      <span
        className="mx-auto mt-5 block h-px w-20 sm:w-24"
        style={{ backgroundColor: onDark ? GOLD.goldLight : GOLD.gold }}
      />

      <h2
        className="mt-6 font-heading text-[38px] font-extrabold leading-[1.12] tracking-tight sm:text-[54px] lg:text-[66px]"
        style={{ color: onDark ? GOLD.onDark : GOLD.goldDeep }}
      >
        {title}
      </h2>

      <span className="mx-auto mt-7 flex items-center justify-center gap-2.5">
        <span className="h-px w-16" style={{ backgroundColor: onDark ? GOLD.goldLight : GOLD.goldLight }} />
        <span className="h-2 w-2 rotate-45" style={{ backgroundColor: GOLD.gold }} />
        <span className="h-px w-16" style={{ backgroundColor: onDark ? GOLD.goldLight : GOLD.goldLight }} />
      </span>
    </div>
  );
}