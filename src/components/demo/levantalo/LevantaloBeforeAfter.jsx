import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import Media, { isVideoUrl } from "@/components/demo/levantalo/Media";
import SectionHead from "@/components/demo/levantalo/SectionHead";
import Reveal from "@/components/ui/Reveal";
import { GOLD, RESULT_FILTERS } from "@/lib/levantaloData";
import { useLevantaloResults } from "@/lib/levantaloContent";
import { useLang } from "@/lib/lang";

function CompareSlider({ item }) {
  const [dragPos, setDragPos] = useState(null);
  const [hovered, setHovered] = useState(false);
  const boxRef = useRef(null);
  const dragging = useRef(false);
  const { tr, isEn } = useLang();

  if (isVideoUrl(item.before) || isVideoUrl(item.after)) {
    return (
      <div className="overflow-hidden rounded-[28px] border-[3px] bg-white p-2" style={{ borderColor: GOLD.gold }}>
        <div className="relative">
          <Media
            src={item.before}
            alt={tr("قبل", "Before")}
            className="aspect-[4/3] w-full rounded-[20px] object-cover"
          />
          <span
            className="absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-extrabold text-white"
            style={{ backgroundColor: `${GOLD.mochaDeep}cc` }}
          >
            {tr("قبل", "Before")}
          </span>
        </div>
        <div className="relative mt-2">
          <Media
            src={item.after}
            alt={tr("بعد", "After")}
            className="aspect-[4/3] w-full rounded-[20px] object-cover"
          />
          <span
            className="absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-extrabold text-white"
            style={{ backgroundColor: `${GOLD.goldDeep}cc` }}
          >
            {tr("بعد", "After")}
          </span>
        </div>
        <p className="py-4 text-center text-[13px] font-extrabold" style={{ color: GOLD.goldDeep }}>
          {isEn ? item.labelEn : item.label}
        </p>
      </div>
    );
  }

  const auto = hovered ? 76 : 50;
  const pos = dragPos === null ? auto : dragPos;

  function move(clientX) {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setDragPos(Math.min(100, Math.max(0, next)));
  }

  return (
    <div
      ref={boxRef}
      dir="ltr"
      className="relative aspect-[4/5] w-full touch-none select-none overflow-hidden rounded-[28px] border-[3px] transition duration-500 hover:-translate-y-1.5"
      style={{
        borderColor: GOLD.gold,
        backgroundColor: GOLD.creamSoft,
        boxShadow: hovered ? `0 44px 80px -56px ${GOLD.mochaDeep}` : "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) move(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <Image src={item.after} alt={tr("بعد", "After")} className="absolute inset-0 h-full w-full object-cover" />
      <div
        className={`absolute inset-0 ${dragPos === null ? "transition-[clip-path] duration-700 ease-out" : ""}`}
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <Image src={item.before} alt={tr("قبل", "Before")} className="h-full w-full object-cover" />
      </div>

      <span
        className="absolute left-4 top-4 rounded-full px-4 py-1.5 text-[12px] font-extrabold text-white"
        style={{ backgroundColor: `${GOLD.mochaDeep}cc` }}
      >
        {tr("قبل", "Before")}
      </span>
      <span
        className="absolute right-4 top-4 rounded-full px-4 py-1.5 text-[12px] font-extrabold text-white"
        style={{ backgroundColor: `${GOLD.goldDeep}cc` }}
      >
        {tr("بعد", "After")}
      </span>

      <div
        className={`absolute inset-y-0 ${dragPos === null ? "transition-[left] duration-700 ease-out" : ""}`}
        style={{ left: `${pos}%` }}
      >
        <span className="absolute inset-y-0 -ml-[1.5px] w-[3px]" style={{ backgroundColor: GOLD.gold }} />
        <span
          className="absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] bg-white text-[15px] font-extrabold shadow-xl"
          style={{ borderColor: GOLD.gold, color: GOLD.goldDeep }}
        >
          ↔
        </span>
      </div>

      <span
        className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-[12.5px] font-extrabold"
        style={{ backgroundColor: `${GOLD.cream}f2`, color: GOLD.goldDeep }}
      >
        {isEn ? item.labelEn : item.label}
      </span>
    </div>
  );
}

export default function LevantaloBeforeAfter() {
  const { tr, isEn } = useLang();
  const [filter, setFilter] = useState("all");
  const results = useLevantaloResults();
  const shown = filter === "all" ? results : results.filter((row) => row.category === filter);

  return (
    <section id="results" className="py-28 md:py-36" style={{ backgroundColor: GOLD.creamSoft }}>
      <div className="mx-auto w-full max-w-6xl px-5">
        <Reveal>
          <SectionHead eyebrow={tr("قبل وبعد", "Before and after")} title={tr("قبل وبعد", "Before and after")} />
        </Reveal>
        <p className="mt-8 text-center text-[16px] leading-8" style={{ color: GOLD.muted }}>
          {tr(
            "نتائج من عملائنا — اسحب الخط الذهبي للمقارنة",
            "Results from our clients — drag the gold line to compare",
          )}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {RESULT_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className="rounded-full border-2 px-6 py-2.5 text-[14.5px] font-extrabold transition"
              style={
                filter === f.key
                  ? { borderColor: GOLD.gold, backgroundColor: GOLD.gold, color: "#FFFFFF" }
                  : { borderColor: GOLD.line, backgroundColor: "#FFFFFF", color: GOLD.goldDeep }
              }
            >
              {isEn ? f.labelEn : f.label}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item, i) => (
            <Reveal key={`${item.label}-${i}`}>
              <CompareSlider item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}