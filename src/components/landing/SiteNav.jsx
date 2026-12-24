import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { LangToggle, useLang } from "@/lib/lang";

export default function SiteNav() {
  const { tr } = useLang();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#2A0F45]/80 backdrop-blur-xl">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-bold text-primary">
            Z
          </span>
          <span className="leading-tight">
            <span className="block font-heading text-base font-bold tracking-[0.14em] text-white">ZEDNOVA</span>
            <span className="block text-[11px] text-white/60">{tr("عيادات الرياض", "Riyadh clinics")}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-white/75 md:flex">
          <a href="#features" className="transition hover:text-white">{tr("المميزات", "Features")}</a>
          <a href="#offer" className="transition hover:text-white">{tr("العرض", "Offer")}</a>
          <a href="#book" className="transition hover:text-white">{tr("احجز عرض", "Book a demo")}</a>
        </nav>

        <div className="flex items-center gap-2.5">
          <LangToggle tone="dark" />
          <a
            href="#book"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[12.5px] font-bold text-primary transition duration-300 hover:-translate-y-0.5 hover:bg-white/90 sm:px-5 sm:text-[13px]"
          >
            {tr("احجز عرض تجريبي", "Book a demo")}
            <ArrowLeft className="hidden h-4 w-4 sm:block" />
          </a>
        </div>
      </div>
    </header>
  );
}