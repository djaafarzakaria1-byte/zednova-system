import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquare, RefreshCw } from "lucide-react";
import { listClinicMessages } from "@/lib/levantalo-fns";
import { levantaloPassword } from "@/lib/levantaloAuth";
import { GOLD } from "@/lib/levantaloData";

const STATUS_TEXT = {
  received: "مستلمة",
  replied: "تم الرد",
  queued: "في قائمة الإرسال",
  sent: "مرسلة",
  failed: "فشل الإرسال",
  needs_human: "تحتاج موظف",
};

export default function ClinicMessages() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useServerFn(listClinicMessages);

  function fetchRows() {
    setBusy(true);
    setError("");
    load({ data: { password: levantaloPassword() } })
      .then(setRows)
      .catch(() => setError("تعذر تحميل الرسائل."))
      .finally(() => setBusy(false));
  }

  useEffect(() => {
    fetchRows();
  }, []);

  return (
    <section
      id="messages"
      className="rounded-[24px] border bg-white p-6 shadow-[0_30px_70px_-60px_#2A180F]"
      style={{ borderColor: GOLD.line }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4" style={{ color: GOLD.gold }} />
          <h2 className="font-heading text-[16px] font-extrabold" style={{ color: GOLD.ink }}>
            سجل محادثات واتساب
          </h2>
        </div>
        <button
          type="button"
          onClick={fetchRows}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-bold transition hover:bg-white disabled:opacity-60"
          style={{ borderColor: GOLD.line, color: GOLD.goldDeep }}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          تحديث
        </button>
      </div>

      {error && <p className="mt-4 text-[12.5px] text-red-600">{error}</p>}

      {!rows && !error ? (
        <div className="mt-6 flex items-center justify-center gap-2 py-10 text-[12.5px]" style={{ color: GOLD.muted }}>
          <Loader2 className="h-4 w-4 animate-spin" />
          جاري تحميل الرسائل…
        </div>
      ) : rows && rows.length === 0 ? (
        <p className="mt-6 rounded-xl px-4 py-8 text-center text-[12.5px]" style={{ backgroundColor: GOLD.cream, color: GOLD.muted }}>
          لا توجد رسائل بعد. جرّب المحادثة في وكيل الرد الآلي وسيظهر السجل هنا.
        </p>
      ) : rows ? (
        <div className="mt-4 space-y-2.5">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border p-3.5"
              style={{
                borderColor: GOLD.line,
                backgroundColor: row.direction === "in" ? GOLD.cream : "#FFFFFF",
              }}
            >
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold" style={{ color: GOLD.muted }}>
                <span style={{ color: GOLD.goldDeep }}>
                  {row.direction === "in" ? "المريض" : "العيادة"}
                </span>
                <span dir="ltr">{row.phone}</span>
                {row.intent && (
                  <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}>
                    {row.intent}
                  </span>
                )}
                <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${GOLD.gold}12`, color: GOLD.goldDeep }}>
                  {STATUS_TEXT[row.status] || row.status || "—"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[12.5px] leading-7" style={{ color: GOLD.ink }}>
                {row.body}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}