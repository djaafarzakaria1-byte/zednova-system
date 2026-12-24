export const APPT_STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"];

export const APPT_STATUS_LABEL = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  completed: "تم",
  cancelled: "ملغي",
  no_show: "لم يحضر",
};

export const APPT_STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  no_show: "bg-rose-50 text-rose-700 ring-rose-200",
};

export const SOURCE_LABEL = {
  whatsapp: "واتساب",
  web: "الموقع",
  manual: "يدوي",
  manychat: "ManyChat",
};

export const SOURCE_STYLE = {
  whatsapp: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  web: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  manual: "bg-slate-100 text-slate-600 ring-slate-200",
  manychat: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
};