import { CalendarDays, MessageCircle } from "lucide-react";
import { waLink } from "./LeadsTable";

export default function BookingsTable({ bookings }) {
  if (!bookings.length) {
    return (
      <div className="card-lux p-12 text-center">
        <p className="font-heading text-base font-bold">ما فيه حجوزات بعد</p>
        <p className="mt-2 text-[12.5px] text-muted-foreground">طلبات الحجز من صفحة الموقع تظهر هنا مباشرة.</p>
      </div>
    );
  }

  return (
    <div className="card-lux overflow-hidden">
      <table className="w-full text-right text-[13px]">
        <thead>
          <tr className="border-b border-border bg-secondary/70 text-[11px] uppercase tracking-wide text-muted-foreground">
            <th className="px-6 py-4 font-semibold">العميل</th>
            <th className="px-4 py-4 font-semibold">الخدمة</th>
            <th className="px-4 py-4 font-semibold">التاريخ المفضل</th>
            <th className="px-6 py-4 font-semibold">واتساب</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id} className="border-b border-border/60 transition last:border-0 hover:bg-primary/[0.035]">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-[12px] font-bold text-primary">
                    {(b.name || "Z").trim().charAt(0)}
                  </span>
                  <span className="font-semibold">{b.name}</span>
                </div>
              </td>
              <td className="px-4 py-4 text-muted-foreground">{b.service || "—"}</td>
              <td className="px-4 py-4 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-primary" />
                  {b.booking_date || "حسب الاتفاق"}
                </span>
              </td>
              <td className="px-6 py-4">
                <a href={waLink(b.whatsapp)} target="_blank" rel="noreferrer" className="btn-whatsapp">
                  <MessageCircle className="h-3.5 w-3.5" />
                  واتساب
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}