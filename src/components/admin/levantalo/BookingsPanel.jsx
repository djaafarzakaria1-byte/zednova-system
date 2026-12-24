import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, CalendarDays, Check, Loader2, MessageCircle, Phone, UserX, X } from "lucide-react";
import {
  listClinicAppointments,
  sendClinicFollowup,
  sendClinicReminder,
  updateClinicAppointmentStatus,
} from "@/lib/levantalo-fns";
import { levantaloPassword } from "@/lib/levantaloAuth";
import { GOLD } from "@/lib/levantaloData";
import ClinicStats from "@/components/admin/levantalo/ClinicStats";

const STATUS_LABEL = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  completed: "تم",
  cancelled: "ملغي",
  no_show: "لم يحضر",
};

const STATUS_ACTIONS = {
  pending: [{ status: "confirmed", label: "تأكيد", icon: Check }],
  confirmed: [
    { status: "completed", label: "تم", icon: Check },
    { status: "no_show", label: "لم يحضر", icon: UserX },
  ],
};

const pillClass =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition hover:bg-white disabled:opacity-60";

export default function BookingsPanel() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const [busy, setBusy] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const load = useServerFn(listClinicAppointments);
  const changeStatus = useServerFn(updateClinicAppointmentStatus);
  const remind = useServerFn(sendClinicReminder);
  const followup = useServerFn(sendClinicFollowup);

  useEffect(() => {
    let alive = true;
    load({ data: { password: levantaloPassword() } })
      .then((items) => {
        if (alive) setRows(items);
      })
      .catch(() => {
        if (alive) setError("تعذر تحميل الحجوزات.");
      });
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const list = rows || [];
    const q = query.trim().toLowerCase();
    return list.filter((r) => {
      if (statusFilter !== "all" && (r.status || "pending") !== statusFilter) return false;
      if (!q) return true;
      return [r.patient_name, r.phone, r.service]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [rows, query, statusFilter]);

  async function run(key, fn, onDone, okMsg) {
    setBusy(key);
    setError("");
    setFlash("");
    try {
      await fn();
      onDone?.();
      setFlash(okMsg);
    } catch {
      setError("تعذر تنفيذ العملية، جرّب مرة ثانية.");
    } finally {
      setBusy("");
    }
  }

  const onStatus = (row, status) =>
    run(
      `${row.id}:${status}`,
      () => changeStatus({ data: { password: levantaloPassword(), id: row.id, status } }),
      () => setRows((list) => list.map((r) => (r.id === row.id ? { ...r, status } : r))),
      "تم تحديث حالة الموعد",
    );

  const onRemind = (row) =>
    run(
      `${row.id}:remind`,
      () => remind({ data: { password: levantaloPassword(), id: row.id } }),
      () => setRows((list) => list.map((r) => (r.id === row.id ? { ...r, reminder_sent: true } : r))),
      "تم تسجيل التذكير في قائمة الإرسال",
    );

  const onFollowup = (row) =>
    run(
      `${row.id}:followup`,
      () => followup({ data: { password: levantaloPassword(), id: row.id } }),
      () => setRows((list) => list.map((r) => (r.id === row.id ? { ...r, followup_sent: true } : r))),
      "تم تسجيل رسالة المتابعة في قائمة الإرسال",
    );

  return (
    <section
      id="bookings"
      className="rounded-[24px] border bg-white p-6 shadow-[0_30px_70px_-60px_#2A180F]"
      style={{ borderColor: GOLD.line }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4" style={{ color: GOLD.gold }} />
          <h2 className="font-heading text-[16px] font-extrabold" style={{ color: GOLD.ink }}>
            حجوزات العيادة
          </h2>
        </div>
        {flash && <span className="text-[11.5px] font-semibold" style={{ color: GOLD.goldDeep }}>{flash}</span>}
      </div>

      {rows && (
        <div className="mt-4">
          <ClinicStats rows={rows} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالاسم أو الجوال أو الخدمة…"
          className="w-full max-w-xs rounded-full border px-4 py-2 text-[12px] outline-none focus:border-[#B8892B]"
          style={{ borderColor: GOLD.line, color: GOLD.ink }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border px-4 py-2 text-[12px] outline-none focus:border-[#B8892B]"
          style={{ borderColor: GOLD.line, color: GOLD.ink }}
        >
          <option value="all">كل الحالات</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {rows && (
          <span className="text-[11.5px]" style={{ color: GOLD.muted }}>
            {filtered.length} من {rows.length}
          </span>
        )}
      </div>

      {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}

      {!rows && !error ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-10 text-[12.5px]" style={{ color: GOLD.muted }}>
          <Loader2 className="h-4 w-4 animate-spin" />
          جاري تحميل الحجوزات…
        </div>
      ) : rows && filtered.length === 0 ? (
        <p className="mt-6 rounded-xl px-4 py-8 text-center text-[12.5px]" style={{ backgroundColor: GOLD.cream, color: GOLD.muted }}>
          {rows.length === 0 ? "لا توجد حجوزات بعد." : "لا توجد نتائج مطابقة."}
        </p>
      ) : rows ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[860px] text-start text-[12.5px]">
            <thead>
              <tr style={{ color: GOLD.muted }}>
                <th className="px-3 py-2 text-start font-bold">العميل</th>
                <th className="px-3 py-2 text-start font-bold">الجوال</th>
                <th className="px-3 py-2 text-start font-bold">الخدمة</th>
                <th className="px-3 py-2 text-start font-bold">الموعد</th>
                <th className="px-3 py-2 text-start font-bold">الحالة</th>
                <th className="px-3 py-2 text-start font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const status = row.status || "pending";
                const actions = STATUS_ACTIONS[status] || [];
                const canCancel = ["pending", "confirmed"].includes(status);
                const canRemind = ["pending", "confirmed"].includes(status) && !row.reminder_sent;
                const canFollowup = status === "completed" && !row.followup_sent;
                return (
                  <tr key={row.id} className="border-t" style={{ borderColor: GOLD.line }}>
                    <td className="px-3 py-3 align-top" style={{ color: GOLD.ink }}>
                      {row.patient_name || "—"}
                    </td>
                    <td className="px-3 py-3 align-top" dir="ltr" style={{ color: GOLD.ink }}>
                      {row.phone ? (
                        <a
                          href={`https://wa.me/${String(row.phone).replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold"
                          style={{ color: GOLD.goldDeep }}
                        >
                          <Phone className="h-3.5 w-3.5" />
                          {row.phone}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-3 align-top" style={{ color: GOLD.ink }}>
                      {row.service || "—"}
                    </td>
                    <td className="px-3 py-3 align-top" dir="ltr" style={{ color: GOLD.ink }}>
                      {[row.date, row.time].filter(Boolean).join(" ") || "—"}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <span
                        className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                        style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}
                      >
                        {STATUS_LABEL[status] || status}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        {actions.map(({ status: next, label, icon: Icon }) => (
                          <button
                            key={next}
                            type="button"
                            disabled={busy === `${row.id}:${next}`}
                            onClick={() => onStatus(row, next)}
                            className={pillClass}
                            style={{ borderColor: GOLD.line, color: GOLD.goldDeep }}
                          >
                            {busy === `${row.id}:${next}` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Icon className="h-3 w-3" />
                            )}
                            {label}
                          </button>
                        ))}
                        {canCancel && (
                          <button
                            type="button"
                            disabled={busy === `${row.id}:cancelled`}
                            onClick={() => onStatus(row, "cancelled")}
                            className={pillClass}
                            style={{ borderColor: GOLD.line, color: "#8B3A3A" }}
                          >
                            {busy === `${row.id}:cancelled` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <X className="h-3 w-3" />
                            )}
                            إلغاء
                          </button>
                        )}
                        {canRemind && (
                          <button
                            type="button"
                            disabled={busy === `${row.id}:remind`}
                            onClick={() => onRemind(row)}
                            className={pillClass}
                            style={{ borderColor: GOLD.line, color: GOLD.goldDeep }}
                          >
                            {busy === `${row.id}:remind` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Bell className="h-3 w-3" />
                            )}
                            تذكير
                          </button>
                        )}
                        {canFollowup && (
                          <button
                            type="button"
                            disabled={busy === `${row.id}:followup`}
                            onClick={() => onFollowup(row)}
                            className={pillClass}
                            style={{ borderColor: GOLD.line, color: GOLD.goldDeep }}
                          >
                            {busy === `${row.id}:followup` ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <MessageCircle className="h-3 w-3" />
                            )}
                            متابعة
                          </button>
                        )}
                        {!actions.length && !canCancel && !canRemind && !canFollowup && (
                          <span style={{ color: GOLD.muted }}>—</span>
                        )}
                      </div>
                      {(row.reminder_sent || row.followup_sent) && (
                        <p className="mt-1.5 text-[10.5px]" style={{ color: GOLD.muted }}>
                          {row.reminder_sent ? "تم إرسال التذكير" : ""}
                          {row.reminder_sent && row.followup_sent ? " · " : ""}
                          {row.followup_sent ? "تم إرسال المتابعة" : ""}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}