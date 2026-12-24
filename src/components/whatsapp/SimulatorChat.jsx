import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send } from "lucide-react";
import ChatBubble from "@/components/whatsapp/ChatBubble";
import { resetConversation, simulateInbound } from "@/lib/booking-fns";
import { clinicPassword } from "@/lib/clinicAuth";

export const DEMO_PHONE = "966550000001";
const DEMO_NAME = "ضيف تجريبي";

const CHIPS = [
  "أبغى أحجز ليزر",
  "كم السعر؟",
  "وين موقعكم؟",
  "متى دوامكم؟",
  "أبغى ألغي موعدي",
  "أبغى موظف",
];

function nowLabel() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function SimulatorChat({ onStatusChange }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [needsHuman, setNeedsHuman] = useState(false);
  const [started, setStarted] = useState(false);
  const endRef = useRef(null);

  const send = useServerFn(simulateInbound);
  const reset = useServerFn(resetConversation);

  async function pushBot(replies) {
    replies.forEach((text) => {
      setMessages((list) => [...list, { id: `${Date.now()}-${Math.random()}`, from: "bot", text, time: nowLabel() }]);
    });
  }

  async function greet() {
    try {
      const res = await send({ data: { password: clinicPassword(), phone: DEMO_PHONE, body: "هلا", name: DEMO_NAME } });
      await pushBot(res.replies || []);
    } catch {
      setMessages((list) => [
        ...list,
        { id: "err", from: "system", text: "تعذر تشغيل المحادثة. أعد تحميل الصفحة.", time: nowLabel() },
      ]);
    }
  }

  useEffect(() => {
    if (started) return;
    setStarted(true);
    greet();
  }, [started]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  async function submit(text) {
    const body = (text ?? input).trim();
    if (!body || sending) return;
    setInput("");
    setMessages((list) => [...list, { id: `${Date.now()}-u`, from: "patient", text: body, time: nowLabel() }]);
    setSending(true);
    try {
      const res = await send({ data: { password: clinicPassword(), phone: DEMO_PHONE, body, name: DEMO_NAME } });
      await pushBot(res.replies || []);
      if (res.needsHuman) {
        setNeedsHuman(true);
        onStatusChange?.(true);
        setMessages((list) => [
          ...list,
          { id: `${Date.now()}-s`, from: "system", text: "تم تحويل المحادثة لموظف — توقف الرد الآلي", time: nowLabel() },
        ]);
      }
    } catch {
      setMessages((list) => [
        ...list,
        { id: `${Date.now()}-e`, from: "system", text: "تعذر إرسال الرسالة، جرّب مرة ثانية.", time: nowLabel() },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function newConversation() {
    setSending(true);
    try {
      await reset({ data: { password: clinicPassword(), phone: DEMO_PHONE } });
    } catch {
      /* ignore */
    }
    setMessages([]);
    setNeedsHuman(false);
    onStatusChange?.(false);
    setSending(false);
    await greet();
  }

  return (
    <div className="flex min-h-[560px] flex-1 flex-col overflow-hidden rounded-[22px] border border-black/10 bg-[#efeae2] shadow-[0_30px_70px_-50px_rgba(0,0,0,0.5)]">
      <div className="max-h-[62vh] flex-1 space-y-2 overflow-y-auto px-4 py-5">
        {messages.length === 0 && !sending && (
          <div className="py-16 text-center text-[12.5px] text-[#667781]">جاري بدء المحادثة…</div>
        )}
        {messages.map((m) => (
          <ChatBubble key={m.id} from={m.from} text={m.text} time={m.time} />
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl rounded-br-sm bg-white px-4 py-3 shadow-sm">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781] [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#667781] [animation-delay:240ms]" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-black/10 bg-[#f0f2f5] px-3 py-3">
        <div className="mb-2.5 flex flex-wrap gap-2">
          {CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={sending}
              onClick={() => submit(chip)}
              className="rounded-full border border-[#075E54]/20 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#075E54] transition hover:bg-[#075E54]/5 disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
          <button
            type="button"
            disabled={sending}
            onClick={newConversation}
            className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#3b4a54] transition hover:bg-black/5 disabled:opacity-50"
          >
            محادثة جديدة
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={needsHuman ? "المحادثة محوّلة لموظف…" : "اكتب رسالة كمريض…"}
            className="flex-1 rounded-full border border-black/10 bg-white px-4 py-3 text-[13.5px] text-[#111b21] outline-none focus:border-[#25D366]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white transition hover:bg-[#1eb658] disabled:opacity-50"
            aria-label="إرسال"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}