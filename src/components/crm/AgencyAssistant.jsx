import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Brain, Loader2, Send } from "lucide-react";
import { askAgencyAssistant } from "@/lib/server-fns";

export default function AgencyAssistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ask = useServerFn(askAgencyAssistant);

  async function onSubmit(e) {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await ask({ data: { question: q } });
      setAnswer(res?.answer || "");
    } catch {
      setError("تعذر الاتصال بالمساعد الذكي، جرّب مرة ثانية.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card-lux mt-8 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="icon-orb h-10 w-10">
          <Brain className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-heading text-[16px] font-extrabold">عقل الوكالة الذكي</h2>
          <p className="text-[11.5px] text-muted-foreground">
            اسأل عن أي عميل أو اطلب رسالة بيعية وسيرد بأسلوب الوكالة ونموذج العرض.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={600}
          placeholder="مثال: اكتب رسالة متابعة لعيادة ما ردت على الديمو"
          className="field flex-1"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="btn-primary px-5 py-3 text-[12.5px]"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          اسأل
        </button>
      </form>

      {error && <p className="mt-3 text-[12px] text-destructive">{error}</p>}

      {answer && (
        <div className="mt-4 whitespace-pre-wrap rounded-2xl border border-border bg-background p-4 text-[13px] leading-8">
          {answer}
        </div>
      )}
    </section>
  );
}