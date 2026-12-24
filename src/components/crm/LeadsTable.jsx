import { Instagram, MessageCircle } from "lucide-react";
import { PILL_SELECT, STATUSES, STATUS_LABEL, StatusBadge } from "./StatusBadge";

export const waLink = (phone) => `https://wa.me/${(phone || "").replace(/\D/g, "")}`;

const initials = (name = "") => name.trim().charAt(0) || "Z";

export default function LeadsTable({ clinics, onStatusChange }) {
  if (!clinics.length) {
    return (
      <div className="card-lux p-14 text-center">
        <p className="font-heading text-lg font-bold">ما فيه نتائج</p>
        <p className="mt-2 text-[13px] text-muted-foreground">جرّب بحث ثاني أو أضف عيادة جديدة.</p>
      </div>
    );
  }

  return (
    <>
      <div className="card-lux hidden overflow-hidden md:block">
        <table className="w-full text-right text-[13px]">
          <thead>
            <tr className="border-b border-border bg-secondary/70 text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-6 py-4 font-semibold">العيادة</th>
              <th className="px-4 py-4 font-semibold">واتساب</th>
              <th className="px-4 py-4 font-semibold">انستقرام</th>
              <th className="px-4 py-4 font-semibold">الحالة</th>
              <th className="px-6 py-4 font-semibold">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {clinics.map((c) => (
              <tr
                key={c.id}
                className="border-b border-border/60 transition duration-200 last:border-0 hover:bg-primary/[0.035] hover:shadow-[inset_3px_0_0_0_#6B34A8]"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#6B34A8,#4A1D7A)] text-[13px] font-bold text-white shadow-sm">
                      {initials(c.name)}
                    </span>
                    <span className="font-semibold">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <a href={waLink(c.whatsapp)} target="_blank" rel="noreferrer" className="btn-whatsapp">
                      <MessageCircle className="h-3.5 w-3.5" />
                      واتساب
                    </a>
                    <span className="text-[11.5px] text-muted-foreground" dir="ltr">{c.whatsapp || "—"}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  {c.instagram ? (
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground" dir="ltr">
                      <Instagram className="h-3.5 w-3.5 text-primary" />
                      {c.instagram}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <select
                    value={c.status || "New"}
                    onChange={(e) => onStatusChange(c.id, e.target.value)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-bold focus:outline-none ${PILL_SELECT[c.status] || PILL_SELECT.New}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="max-w-[280px] px-6 py-4 text-muted-foreground">
                  <span className="line-clamp-2">{c.notes || "—"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {clinics.map((c) => (
          <div key={c.id} className="card-lux p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(140deg,#6B34A8,#4A1D7A)] text-[13px] font-bold text-white">
                  {initials(c.name)}
                </span>
                <h3 className="font-heading text-[14px] font-bold">{c.name}</h3>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="mt-3 space-y-1.5 text-[12.5px] text-muted-foreground">
              <p dir="ltr" className="text-right">{c.whatsapp || "—"}</p>
              {c.instagram && (
                <p className="inline-flex items-center gap-1.5" dir="ltr">
                  <Instagram className="h-3.5 w-3.5 text-primary" />
                  {c.instagram}
                </p>
              )}
              {c.notes && <p className="leading-6">{c.notes}</p>}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <a href={waLink(c.whatsapp)} target="_blank" rel="noreferrer" className="btn-whatsapp flex-1">
                <MessageCircle className="h-3.5 w-3.5" />
                واتساب
              </a>
              <select
                value={c.status || "New"}
                onChange={(e) => onStatusChange(c.id, e.target.value)}
                className={`flex-1 rounded-full border px-3 py-1.5 text-[11.5px] font-bold focus:outline-none ${PILL_SELECT[c.status] || PILL_SELECT.New}`}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}