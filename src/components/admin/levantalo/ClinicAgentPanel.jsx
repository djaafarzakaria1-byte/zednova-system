import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Loader2, Send, User } from "lucide-react";
import { clinicAgentStatus, simulateClinicAgent } from "@/lib/levantalo-fns";
import { levantaloPassword } from "@/lib/levantaloAuth";
import { GOLD } from "@/lib/levantaloData";

const DEFAULT_PHONE = "966500000000";

export default function ClinicAgentPanel() {
  const [status, setStatus] = useState(null);
  const [phone, setPhone] = useState(DEFAULT_PHONE);
  const [input, setInput] = useState("");
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const statusFn = useServerFn(clinicAgentStatus);
  const simulate = useServerFn(simulateClinicAgent);
  const endRef = useRef(null);

  useEffect(() => {
    statusFn({ data: { password: levantaloPassword() } })
      .then(setStatus)
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setError("");
    setChat((c) => [...c, { from: "patient", text }]);
    setBusy(true);
    try {
      const res = await simulate({ data: { password: levantaloPassword(), phone, body: text } });
      const replies = res?.replies?.length ? res.replies : ["—"];
      setChat((c) => [...c, ...replies.map((r) => ({ from: "agent", text: r }))]);
    } catch {
      setError("تعذر تشغيل وكيل الرد الآلي، جرّب مرة ثانية.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="agent"
      className="rounded-[24px] border bg-white p-6 shadow-[0_30px_70px_-60px_#2A180F]"
      style={{ borderColor: GOLD.line }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4" style={{ color: GOLD.gold }} />
          <h2 className="font-heading text-[16px] font-extrabold" style={{ color: GOLD.ink }}>
            وكيل الرد الآلي على واتساب
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span
            className="rounded-full px-2.5 py-1"
            style={{ backgroundColor: `${GOLD.gold}1f`, color: GOLD.goldDeep }}
          >
            الذكاء: {status?.model || "Gemini"}
          </span>
          <span
            className="rounded-full px-2.5 py-1"
            style={{
              backgroundColor: status?.provider ? "#E7F6EC" : "#FBEFD9",
              color: status?.provider ? "#1F6B3A" : GOLD.goldDeep,
            }}
          >
            {status?.provider
              ? "قناة واتساب الرسمية مربوطة"
              : "قناة الإرسال غير مربوطة — الردود تُسجَّل في قائمة الإرسال"}
          </span>
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-7" style={{ color: GOLD.muted }}>
        جرّب المحادثة كأنك مريض: الوكيل يفهم الرسالة، يرد بالعربي، ويحجز أو يؤجل أو يلغي الموعد مباشرة في جدول الحجوزات أعلاه.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="text-[11.5px] font-bold" style={{ color: GOLD.muted }}>
          رقم المريض للتجربة
        </label>
        <input
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-44 rounded-full border px-4 py-2 text-[12px] outline-none focus:border-[#B8892B]"
          style={{ borderColor: GOLD.line, color: GOLD.ink }}
        />
      </div>

      <div
        className="mt-4 max-h-[320px] space-y-3 overflow-y-auto rounded-2xl border p-4"
        style={{ borderColor: GOLD.line, backgroundColor: GOLD.cream }}
      >
        {chat.length === 0 ? (
          <p className="py-6 text-center text-[12px]" style={{ color: GOLD.muted }}>
            اكتب رسالة مثل: «هلا، أبغى أحجز موعد ليزر» أو «أبغى ألغي موعدي».
          </p>
        ) : (
          chat.map((m, i) => (
            <div key={i} className={`flex ${m.from === "patient" ? "justify-start" : "justify-end"}`}>
              <div
                className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[12.5px] leading-7 shadow-sm"
                style={
                  m.from === "patient"
                    ? { backgroundColor: "#FFFFFF", color: GOLD.ink, border: `1px solid ${GOLD.line}` }
                    : { backgroundColor: GOLD.goldDeep, color: "#FFFFFF" }
                }
              >
                <span className="mb-1 flex items-center gap-1 text-[10px] font-bold opacity-80">
                  {m.from === "patient" ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                  {m.from === "patient" ? "المريض" : "وكيل العيادة"}
                </span>
                {m.text}
              </div>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {error && <p className="mt-3 text-[12px] text-red-600">{error}</p>}

      <form onSubmit={send} className="mt-4 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب رسالة المريض…"
          className="flex-1 rounded-full border px-4 py-2.5 text-[12.5px] outline-none focus:border-[#B8892B]"
          style={{ borderColor: GOLD.line, color: GOLD.ink }}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[12px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: GOLD.gold }}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          إرسال
        </button>
      </form>
    </section>
  );
}