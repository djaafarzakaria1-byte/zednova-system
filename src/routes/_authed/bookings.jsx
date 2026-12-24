import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquare } from "lucide-react";
import Shell from "@/components/dashboard/Shell";
import BookingsStats from "@/components/bookings/BookingsStats";
import BookingsFilters from "@/components/bookings/BookingsFilters";
import BookingsTable from "@/components/bookings/BookingsTable";
import { getBookingStats, listAppointments, updateAppointmentStatus } from "@/lib/booking-fns";
import { clinicPassword } from "@/lib/clinicAuth";

export const Route = createFileRoute("/_authed/bookings")({
  head: () => ({
    meta: [
      { title: "الحجوزات — Zednova" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BookingsPage,
});

function BookingsPage() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadRows = useServerFn(listAppointments);
  const loadStats = useServerFn(getBookingStats);
  const changeStatus = useServerFn(updateAppointmentStatus);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    loadRows({ data: { password: clinicPassword(), status, dateFrom, dateTo } })
      .then((items) => {
        if (alive) setRows(items);
      })
      .catch(() => {
        if (alive) setError("تعذر تحميل الحجوزات. حدّث الصفحة وحاول مرة ثانية.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [status, dateFrom, dateTo]);

  useEffect(() => {
    let alive = true;
    loadStats({ data: { password: clinicPassword() } })
      .then((s) => {
        if (alive) setStats(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [rows.length]);

  async function onStatus(id, next) {
    setBusyId(id);
    try {
      await changeStatus({ data: { password: clinicPassword(), id, status: next } });
      setRows((list) => list.map((r) => (r.id === id ? { ...r, status: next } : r)));
      const fresh = await loadStats({ data: { password: clinicPassword() } });
      setStats(fresh);
    } catch {
      setError("تعذر تحديث حالة الموعد، جرّب مرة ثانية.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <Shell active="appointments">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight md:text-[28px]">حجوزات المرضى</h1>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            كل مواعيد الواتساب والموقع في مكان واحد، مع تأكيد وإلغاء وإنهاء الموعد بضغطة.
          </p>
        </div>
        <Link
          to="/admin/whatsapp-simulator"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-[12px] font-bold text-primary transition hover:border-primary/30"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          محاكي واتساب
        </Link>
      </div>

      <div className="mt-6">
        <BookingsStats stats={stats} />
      </div>

      <div className="card-lux mt-5 flex flex-wrap items-end justify-between gap-4 p-5">
        <BookingsFilters
          status={status}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onChange={(patch) => {
            if ("status" in patch) setStatus(patch.status);
            if ("dateFrom" in patch) setDateFrom(patch.dateFrom);
            if ("dateTo" in patch) setDateTo(patch.dateTo);
          }}
        />
        <span className="text-[11.5px] text-muted-foreground">{rows.length} موعد</span>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-2.5 text-[12.5px] text-destructive">{error}</p>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="card-lux flex items-center justify-center gap-3 p-16 text-[13px] text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            جاري تحميل الحجوزات…
          </div>
        ) : (
          <BookingsTable rows={rows} busyId={busyId} onStatus={onStatus} />
        )}
      </div>
    </Shell>
  );
}