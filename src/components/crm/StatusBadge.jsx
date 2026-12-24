const styles = {
  New: "bg-slate-100 text-slate-700 ring-slate-200",
  Contacted: "bg-blue-50 text-blue-700 ring-blue-200",
  Replied: "bg-amber-50 text-amber-700 ring-amber-200",
  Meeting: "bg-purple-50 text-purple-700 ring-purple-200",
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const dots = {
  New: "bg-slate-400",
  Contacted: "bg-blue-500",
  Replied: "bg-amber-500",
  Meeting: "bg-purple-600",
  Paid: "bg-emerald-500",
};

export const PILL_SELECT = {
  New: "bg-slate-100 text-slate-700 border-slate-200",
  Contacted: "bg-blue-50 text-blue-700 border-blue-200",
  Replied: "bg-amber-50 text-amber-700 border-amber-200",
  Meeting: "bg-purple-50 text-purple-700 border-purple-200",
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export const STATUSES = ["New", "Contacted", "Replied", "Meeting", "Paid"];

export const STATUS_LABEL = {
  New: "جديد",
  Contacted: "تم التواصل",
  Replied: "رد",
  Meeting: "اجتماع",
  Paid: "مدفوع",
};

export function StatusBadge({ status }) {
  const key = STATUS_LABEL[status] ? status : "New";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold ring-1 ${styles[key]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dots[key]}`} />
      {STATUS_LABEL[key]}
    </span>
  );
}