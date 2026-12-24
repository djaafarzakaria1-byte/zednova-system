import { CalendarCheck2, CalendarDays, Clock3, Users } from "lucide-react";
import { GOLD } from "@/lib/levantaloData";
import { addDaysISO, isoDate, riyadhDate } from "@/lib/whatsappConfig";

export default function ClinicStats({ rows }) {
  const today = isoDate(riyadhDate());
  const weekEnd = isoDate(addDaysISO(today, 6));
  const list = rows || [];
  const active = (a) => !["cancelled", "no_show"].includes(a.status || "pending");

  const cards = [
    { label: "مواعيد اليوم", value: list.filter((a) => a.date === today && active(a)).length, icon: CalendarDays },
    {
      label: "مواعيد هذا الأسبوع",
      value: list.filter((a) => a.date >= today && a.date <= weekEnd && active(a)).length,
      icon: CalendarCheck2,
    },
    { label: "بانتظار التأكيد", value: list.filter((a) => (a.status || "pending") === "pending").length, icon: Clock3 },
    { label: "إجمالي المواعيد", value: list.length, icon: Users },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon }) => (
        <div key={label} className="rounded-2xl border bg-white p-4" style={{ borderColor: GOLD.line }}>
          <span
            className="grid h-9 w-9 place-items-center rounded-xl"
            style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}
          >
            <Icon className="h-4 w-4" />
          </span>
          <p className="mt-3 font-heading text-[26px] font-extrabold" style={{ color: GOLD.goldDeep }}>
            {value}
          </p>
          <p className="text-[12px] font-semibold" style={{ color: GOLD.muted }}>
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}