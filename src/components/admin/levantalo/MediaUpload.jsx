import { useRef, useState } from "react";
import { Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { isVideoUrl } from "@/components/demo/levantalo/Media";

const ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/webm";
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"];

const btnClass =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#B8892B] px-3.5 py-2 text-[11.5px] font-bold text-[#8A6416] transition hover:bg-[#B8892B]/10 disabled:opacity-60";

export default function MediaUpload({ label, value, onChange }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED.includes(file.type)) {
      setError("المسموح: JPG أو PNG أو WEBP أو MP4 أو WEBM");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(res.file_url);
    } catch {
      setError("تعذر رفع الملف، جرّب مرة ثانية.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-[11.5px] font-semibold text-[#6E5646]">{label}</label>
      <input ref={inputRef} type="file" accept={ACCEPT} onChange={onPick} className="hidden" />

      {value ? (
        <>
          <div className="overflow-hidden rounded-xl border border-[#E4CFAF] bg-[#FBF3E6]">
            {isVideoUrl(value) ? (
              <video
                src={value}
                controls
                playsInline
                preload="metadata"
                className="mx-auto max-h-72 w-full bg-black object-contain"
              />
            ) : (
              <img src={value} alt="" className="h-40 w-full object-cover" />
            )}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className={btnClass}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              استبدال
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E4CFAF] px-3.5 py-2 text-[11.5px] font-bold text-[#8B3A3A] transition hover:bg-[#8B3A3A]/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              حذف
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B8892B]/50 bg-[#FBF3E6] px-4 py-6 text-[12px] font-bold text-[#8A6416] transition hover:bg-[#B8892B]/10 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {busy ? "جاري الرفع…" : "ارفع صورة أو فيديو من جهازك"}
        </button>
      )}

      {error && <p className="mt-1.5 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}