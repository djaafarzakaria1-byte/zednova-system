import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { unlock } from "@/lib/clinicAuth";

export const Route = createFileRoute("/lock")({
  ssr: false,
  validateSearch: (search) => ({ returnTo: search.returnTo || "/crm" }),
  head: () => ({ meta: [{ title: "دخول لوحة التحكم — Zednova" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: LockPage,
});

function LockPage() {
  const { returnTo } = Route.useSearch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    if (unlock(password)) {
      navigate({ to: returnTo || "/crm" });
    } else {
      setError("كلمة المرور غير صحيحة.");
      setBusy(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#2A0F45_0%,#4A1D7A_55%,#3A1560_100%)] px-5 py-16"
    >
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#B98CF0]/25 blur-3xl animate-glow" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

      <div className="relative w-full max-w-md">
        <a href="/" className="mb-6 inline-flex items-center gap-2 text-[12.5px] font-semibold text-white/70 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          رجوع للموقع
        </a>

        <div className="glass rounded-[24px] p-8 text-white shadow-[0_50px_100px_-40px_rgba(0,0,0,0.8)]">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-extrabold">دخول لوحة التحكم</h1>
          <p className="mt-2 text-[13px] leading-7 text-white/60">
            هذه الصفحة مخصصة لفريق Zednova فقط. أدخل كلمة المرور للمتابعة.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div>
              <label className="mb-2 block text-[12px] font-semibold text-white/80">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none focus:ring-4 focus:ring-white/10"
                dir="ltr"
              />
            </div>

            {error && <p className="rounded-xl bg-red-500/15 px-4 py-2.5 text-[12px] text-red-100">{error}</p>}

            <button type="submit" disabled={busy} className="btn-glow w-full disabled:opacity-70">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              دخول
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}