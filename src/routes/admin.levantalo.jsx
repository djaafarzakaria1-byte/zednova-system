import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, Loader2, LogOut } from "lucide-react";
import LevantaloGate from "@/components/admin/levantalo/LevantaloGate";
import BookingsPanel from "@/components/admin/levantalo/BookingsPanel";
import ClinicAgentPanel from "@/components/admin/levantalo/ClinicAgentPanel";
import ClinicMessages from "@/components/admin/levantalo/ClinicMessages";
import LevantaloEditor from "@/components/admin/levantalo/LevantaloEditor";
import {
  BRAND_SECTION,
  DEVICES_SECTION,
  DOCTORS_SECTION,
  FAQ_SECTION,
  HERO_SECTION,
  OFFERS_SECTION,
  RESULTS_SECTION,
  REVIEWS_SECTION,
  VISITORS_SECTION,
  WHY_SECTION,
} from "@/components/admin/levantalo/sections";
import { loadBrand, loadLevantalo, loadList } from "@/lib/levantaloContent";
import { isLevantaloUnlocked, lockLevantalo } from "@/lib/levantaloAuth";
import { DEFAULT_REVIEWS, DEFAULT_VISITORS, DEVICES, DOCTORS, FAQ, OFFERS, RESULTS, WHY, GOLD } from "@/lib/levantaloData";

export const Route = createFileRoute("/admin/levantalo")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "لوحة إدارة العيادة" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LevantaloAdminPage,
});

function LevantaloAdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setUnlocked(isLevantaloUnlocked());
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    let alive = true;
    Promise.all([
      loadLevantalo(),
      loadBrand(),
      loadList("levantalo_offers", OFFERS),
      loadList("levantalo_doctors", DOCTORS),
      loadList("levantalo_devices", DEVICES),
      loadList("levantalo_results", RESULTS),
      loadList("levantalo_visitors", DEFAULT_VISITORS),
      loadList("levantalo_reviews", DEFAULT_REVIEWS),
      loadList("levantalo_why", WHY),
      loadList("levantalo_faq", FAQ),
    ]).then(([hero, brand, offers, doctors, devices, results, visitors, reviews, why, faq]) => {
      if (alive) setData({ hero, brand, offers, doctors, devices, results, visitors, reviews, why, faq });
    });
    return () => {
      alive = false;
    };
  }, [unlocked]);

  if (!unlocked) return <LevantaloGate onUnlocked={() => setUnlocked(true)} />;

  const nav = [
    { id: "bookings", label: "الحجوزات" },
    { id: "agent", label: "وكيل واتساب" },
    { id: "messages", label: "رسائل واتساب" },
    { id: BRAND_SECTION.key, label: "بيانات العيادة" },
    { id: HERO_SECTION.key, label: "الصورة الرئيسية" },
    { id: OFFERS_SECTION.key, label: "العروض" },
    { id: DOCTORS_SECTION.key, label: "الأطباء" },
    { id: DEVICES_SECTION.key, label: "الأجهزة" },
    { id: RESULTS_SECTION.key, label: "قبل وبعد" },
    { id: VISITORS_SECTION.key, label: "المشاهير والضيوف" },
    { id: REVIEWS_SECTION.key, label: "آراء العملاء" },
    { id: WHY_SECTION.key, label: "لماذا العيادة" },
    { id: FAQ_SECTION.key, label: "الأسئلة الشائعة" },
  ];

  return (
    <div dir="rtl" className="min-h-screen font-body" style={{ backgroundColor: GOLD.cream, color: GOLD.ink }}>
      <header className="border-b" style={{ borderColor: `${GOLD.gold}55`, backgroundColor: GOLD.mochaDeep }}>
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span className="font-heading text-[18px] font-extrabold" style={{ color: GOLD.goldLight }}>
            {data?.brand?.nameAr || "لوحة إدارة العيادة"}
          </span>
          <div className="flex items-center gap-2">
            <Link
              to="/demo/levantalo"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[12px] font-bold transition hover:bg-white/10"
              style={{ borderColor: `${GOLD.goldLight}66`, color: GOLD.onDark }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              عرض الصفحة
            </Link>
            <button
              type="button"
              onClick={() => {
                lockLevantalo();
                setUnlocked(false);
                navigate({ to: "/demo/levantalo" });
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold"
              style={{ backgroundColor: GOLD.gold, color: "#FFFFFF" }}
            >
              <LogOut className="h-3.5 w-3.5" />
              خروج
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <nav className="flex flex-wrap gap-2">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border px-4 py-2 text-[11.5px] font-bold transition hover:bg-white"
              style={{ borderColor: GOLD.line, backgroundColor: "#FFFFFF", color: GOLD.goldDeep }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-6 space-y-5">
          <BookingsPanel />
          <ClinicAgentPanel />
          <ClinicMessages />

          {!data ? (
            <div
              className="flex items-center justify-center gap-3 rounded-[24px] border bg-white p-16 text-[13px]"
              style={{ borderColor: GOLD.line, color: GOLD.muted }}
            >
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: GOLD.gold }} />
              جاري تحميل المحتوى…
            </div>
          ) : (
            <>
              <LevantaloEditor config={BRAND_SECTION} initial={data.brand} />
              <LevantaloEditor config={HERO_SECTION} initial={data.hero} />
              <LevantaloEditor config={OFFERS_SECTION} initial={data.offers} />
              <LevantaloEditor config={DOCTORS_SECTION} initial={data.doctors} />
              <LevantaloEditor config={DEVICES_SECTION} initial={data.devices} />
              <LevantaloEditor config={RESULTS_SECTION} initial={data.results} />
              <LevantaloEditor config={VISITORS_SECTION} initial={data.visitors} />
              <LevantaloEditor config={REVIEWS_SECTION} initial={data.reviews} />
              <LevantaloEditor config={WHY_SECTION} initial={data.why} />
              <LevantaloEditor config={FAQ_SECTION} initial={data.faq} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}