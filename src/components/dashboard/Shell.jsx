import { Link, useNavigate } from "@tanstack/react-router";
import { CalendarCheck2, CalendarDays, LayoutDashboard, LogOut, MessageSquare, Settings, Users } from "lucide-react";
import { lock } from "@/lib/clinicAuth";

const NAV = [
  { key: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard, to: "/crm" },
  { key: "clinics", label: "العيادات", icon: Users, hash: "#clinics" },
  { key: "bookings", label: "طلبات الحجز", icon: CalendarCheck2, hash: "#bookings" },
  { key: "appointments", label: "الحجوزات", icon: CalendarDays, to: "/bookings" },
  { key: "simulator", label: "محاكي واتساب", icon: MessageSquare, to: "/admin/whatsapp-simulator" },
  { key: "settings", label: "الإعدادات", icon: Settings, to: "/admin" },
];

export default function Shell({ active = "dashboard", search, onSearch, actions, children }) {
  const navigate = useNavigate();

  function logout() {
    lock();
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen bg-background" dir="ltr">
      <div className="flex">
        <aside
          dir="rtl"
          className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col justify-between bg-[linear-gradient(180deg,#3A1560_0%,#2A0F45_100%)] px-5 py-7 lg:flex"
        >
          <div>
            <div className="flex items-center gap-3 px-1">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-bold text-primary">Z</span>
              <span className="leading-tight">
                <span className="block font-heading text-[14px] font-bold text-white">ZEDNOVA</span>
                <span className="block text-[10.5px] text-white/50">عيادات الرياض</span>
              </span>
            </div>

            <nav className="mt-9 space-y-1.5">
              {NAV.map(({ key, label, icon: Icon, to, hash }) => {
                const isActive = key === active;
                const cls = `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${
                  isActive ? "bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" : "text-white/60 hover:bg-white/10 hover:text-white"
                }`;
                return to ? (
                  <Link key={key} to={to} className={cls}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ) : (
                  <a key={key} href={`/crm${hash}`} className={cls}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </a>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 rounded-xl border border-white/15 px-3.5 py-2.5 text-[13px] font-semibold text-white/70 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            تسجيل الخروج
          </button>
        </aside>

        <main dir="rtl" className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-border bg-white/80 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
              <div className="relative w-full sm:max-w-xs">
                <input
                  value={search}
                  onChange={(e) => onSearch?.(e.target.value)}
                  placeholder="ابحث باسم العيادة أو الرقم…"
                  className="field bg-background py-2.5 text-[12.5px]"
                />
              </div>
              <div className="flex items-center gap-3">
                {actions}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(140deg,#6B34A8,#4A1D7A)] text-[12px] font-bold text-white shadow-md">
                  Z
                </span>
                <button type="button" onClick={logout} className="text-[12px] font-semibold text-muted-foreground hover:text-primary lg:hidden">
                  خروج
                </button>
              </div>
            </div>
          </header>

          <div className="px-5 py-8 sm:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}