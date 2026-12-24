import { APPT_STATUSES, APPT_STATUS_LABEL } from "@/lib/bookingLabels";

export default function BookingsFilters({ status, dateFrom, dateTo, onChange }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label className="mb-1.5 block text-[11.5px] font-semibold text-muted-foreground">الحالة</label>
        <select
          value={status}
          onChange={(e) => onChange({ status: e.target.value })}
          className="field bg-background py-2.5 text-[12.5px]"
        >
          <option value="all">الكل</option>
          {APPT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {APPT_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1.5 block text-[11.5px] font-semibold text-muted-foreground">من تاريخ</label>
        <input
          type="date"
          dir="ltr"
          value={dateFrom}
          onChange={(e) => onChange({ dateFrom: e.target.value })}
          className="field bg-background py-2.5 text-[12.5px]"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-[11.5px] font-semibold text-muted-foreground">إلى تاريخ</label>
        <input
          type="date"
          dir="ltr"
          value={dateTo}
          onChange={(e) => onChange({ dateTo: e.target.value })}
          className="field bg-background py-2.5 text-[12.5px]"
        />
      </div>
    </div>
  );
}