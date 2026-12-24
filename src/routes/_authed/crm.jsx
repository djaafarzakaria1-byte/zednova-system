import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck2, HandCoins, Sparkles, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Shell from "@/components/dashboard/Shell";
import { StatCard, StatusChart } from "@/components/dashboard/StatsCards";
import LeadsTable from "@/components/crm/LeadsTable";
import BookingsTable from "@/components/crm/BookingsTable";
import AddClinicDialog from "@/components/crm/AddClinicDialog";
import AgencyAssistant from "@/components/crm/AgencyAssistant";
import { STATUSES, STATUS_LABEL } from "@/components/crm/StatusBadge";
import { LEVANTALO_LEGACY_CLINIC } from "@/lib/levantaloAuth";

export const Route = createFileRoute("/_authed/crm")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم — Zednova" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CrmPage,
});

function CrmPage() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    base44.entities.Clinic.list({ sort: "-created_date", limit: 200 })
      .then((page) =>
        setClinics(
          // Old demo-page bookings from the clinic template belong to the clinic, not the agency CRM.
          (page.items || []).filter(
            (c) => c.name !== LEVANTALO_LEGACY_CLINIC && !String(c.notes || "").includes("حجز من صفحة الديمو"),
          ),
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function changeStatus(id, status) {
    setClinics((list) => list.map((c) => (c.id === id ? { ...c, status } : c)));
    await base44.entities.Clinic.update(id, { status });
  }

  const q = query.trim().toLowerCase();
  const filtered = q
    ? clinics.filter((c) =>
        [c.name, c.whatsapp, c.instagram, c.notes].filter(Boolean).some((v) => v.toLowerCase().includes(q))
      )
    : clinics;

  const counts = STATUSES.map((s) => ({
    status: s,
    label: STATUS_LABEL[s],
    count: clinics.filter((c) => (c.status || "New") === s).length,
  }));

  const bookings = clinics.filter((c) => c.service || c.booking_date);
  const paid = clinics.filter((c) => c.status === "Paid").length;

  return (
    <Shell
      active="dashboard"
      search={query}
      onSearch={setQuery}
      actions={<AddClinicDialog onCreated={(c) => setClinics((list) => [c, ...list])} />}
    >
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight md:text-[28px]">لوحة التحكم</h1>
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">نظرة سريعة على عيادات الرياض ومسار كل عميل.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="إجمالي العملاء" value={clinics.length} tone="purple" />
        <StatCard icon={Sparkles} label="عملاء جدد" value={counts[0].count} tone="blue" note="جديد" />
        <StatCard icon={CalendarCheck2} label="حجوزات مسجلة" value={bookings.length} tone="amber" />
        <StatCard icon={HandCoins} label="عملاء دفعوا" value={paid} tone="green" />
      </div>

      <AgencyAssistant />

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <StatusChart data={counts.map((c) => ({ name: c.label, value: c.count }))} />
        <div className="card-lux p-5">
          <h3 className="font-heading text-[14px] font-bold">ملخص المسار</h3>
          <ul className="mt-4 space-y-2.5">
            {counts.map((c) => (
              <li key={c.status} className="flex items-center justify-between text-[12.5px]">
                <span className="text-muted-foreground">{c.label}</span>
                <span className="font-bold">{c.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section id="clinics" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-[17px] font-extrabold">العيادات</h2>
          <span className="text-[11.5px] text-muted-foreground">{filtered.length} عيادة</span>
        </div>
        {loading ? (
          <div className="card-lux p-14 text-center text-[13px] text-muted-foreground">جاري تحميل العملاء…</div>
        ) : (
          <LeadsTable clinics={filtered} onStatusChange={changeStatus} />
        )}
      </section>

      <section id="bookings" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-[17px] font-extrabold">الحجوزات</h2>
          <span className="text-[11.5px] text-muted-foreground">{bookings.length} طلب</span>
        </div>
        <BookingsTable bookings={bookings} />
      </section>
    </Shell>
  );
}