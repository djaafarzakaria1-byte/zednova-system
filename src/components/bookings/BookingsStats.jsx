import { CalendarCheck2, CalendarDays, CheckCircle2, Clock } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatsCards";

export default function BookingsStats({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={CalendarDays} label="مواعيد اليوم" value={stats ? stats.today : "—"} tone="purple" />
      <StatCard icon={CalendarCheck2} label="مواعيد هذا الأسبوع" value={stats ? stats.week : "—"} tone="blue" />
      <StatCard icon={Clock} label="بانتظار التأكيد" value={stats ? stats.pending : "—"} tone="amber" />
      <StatCard icon={CheckCircle2} label="مواعيد مؤكدة" value={stats ? stats.confirmed : "—"} tone="green" />
    </div>
  );
}