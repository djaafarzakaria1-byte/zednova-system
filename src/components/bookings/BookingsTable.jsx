import { BellRing, Check, MessageCircle, Phone, X } from "lucide-react";
import { formatDayLabel, formatTimeLabel } from "@/lib/whatsappConfig";
import { APPT_STATUS_LABEL, APPT_STATUS_STYLE, SOURCE_LABEL, SOURCE_STYLE } from "@/lib/bookingLabels";

function StatusPill({ status }) {
  const key = APPT_STATUS_LABEL[status] ? status : "pending";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ring-1 ${APPT_STATUS_STYLE[key]}`}>
      {APPT_STATUS_LABEL[key]}
    </span>
  );
}

export default function BookingsTable({ rows, busyId, onStatus }) {
  if (!rows.length) {
    return (
      <div className="card-lux p-12 text-center">
        <p className="font-heading text-base font-bold">ما فيه حجوزات مطابقة</p>
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          الحجوزات من الواتساب والموقع تظهر هنا مباشرة.
        </p>
      </div>
    );
  }

  return (
    <div className="card-lux overflow-x-auto">
      <table className="w-full min-w-[820px] text-right text-[13px]">
        <thead>
          <tr className="border-b border-border bg-secondary/70 text-[11px] uppercase tracking-wide text-muted-foreground">
            <th className="px-5 py-4 font-semibold">المريض</th>
            <th className="px-4 py-4 font-semibold">الخدمة</th>
            <th className="px-4 py-4 font-semibold">الموعد</th>
            <th className="px-4 py-4 font-semibold">المصدر</th>
            <th className="px-4 py-4 font-semibold">الحالة</th>
            <th className="px-5 py-4 font-semibold">إجراءات</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const status = row.status || "pending";
            const open = ["pending", "confirmed"].includes(status);
            const busy = busyId === row.id;
            return (
              <tr key={row.id} className="border-b border-border/60 align-top last:border-0 hover:bg-primary/[0.035]">
                <td className="px-5 py-4">
                  <div className="font-semibold">{row.patient_name || "—"}</div>
                  <div className="mt-1 flex items-center gap-2 text-[11.5px] text-muted-foreground" dir="ltr">
                    <Phone className="h-3 w-3" />
                    {row.phone ? (
                      <a href={`https://wa.me/${String(row.phone).replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="hover:text-primary">
                        {row.phone}
                      </a>
                    ) : (
                      "—"
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 text-muted-foreground">{row.service || "—"}</td>
                <td className="px-4 py-4">
                  <div className="font-semibold">{row.date ? formatDayLabel(row.date) : "حسب الاتفاق"}</div>
                  <div className="mt-1 text-[11.5px] text-muted-foreground">
                    {row.time ? formatTimeLabel(row.time) : "—"}
                  </div>
                  {(row.reminder_sent || row.followup_sent) && (
                    <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-primary">
                      <BellRing className="h-3 w-3" />
                      {row.reminder_sent ? "أُرسل التذكير" : "أُرسلت المتابعة"}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${SOURCE_STYLE[row.source] || SOURCE_STYLE.manual}`}>
                    {SOURCE_LABEL[row.source] || "يدوي"}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <StatusPill status={status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {status === "pending" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onStatus(row.id, "confirmed")}
                        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-[#4a2273] disabled:opacity-50"
                      >
                        <Check className="h-3 w-3" />
                        تأكيد
                      </button>
                    )}
                    {open && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onStatus(row.id, "completed")}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          تم
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onStatus(row.id, "cancelled")}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1.5 text-[11.5px] font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                          إلغاء
                        </button>
                      </>
                    )}
                    {!open && status !== "completed" && (
                      <a
                        href={`https://wa.me/${String(row.phone || "").replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1.5 text-[11.5px] font-bold text-primary transition hover:bg-primary/5"
                      >
                        <MessageCircle className="h-3 w-3" />
                        واتساب
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}