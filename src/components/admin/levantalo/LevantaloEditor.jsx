import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveLevantaloContent } from "@/lib/server-fns";
import { levantaloPassword } from "@/lib/levantaloAuth";
import MediaUpload from "@/components/admin/levantalo/MediaUpload";

const inputClass =
  "w-full rounded-xl border border-[#E4CFAF] bg-white px-3.5 py-2.5 text-[12.5px] text-[#2C1A11] outline-none transition focus:border-[#B8892B]";

function draftRow(fields, row) {
  const out = {};
  fields.forEach((f) => {
    const v = row ? row[f.k] : "";
    out[f.k] = f.type === "lines" ? (Array.isArray(v) ? v.join("\n") : v || "") : v || "";
  });
  return out;
}

function valueRow(fields, row) {
  const out = {};
  fields.forEach((f) => {
    out[f.k] =
      f.type === "lines"
        ? String(row[f.k] || "")
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
        : row[f.k] || "";
  });
  return out;
}

function Field({ field, value, onChange }) {
  if (field.type === "media") {
    return <MediaUpload label={field.l} value={value} onChange={onChange} />;
  }

  if (field.type === "select") {
    return (
      <div>
        <label className="mb-1.5 block text-[11.5px] font-semibold text-[#6E5646]">{field.l}</label>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {field.options.map((o) => (
            <option key={o.v} value={o.v}>
              {o.l}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "area" || field.type === "lines") {
    return (
      <div>
        <label className="mb-1.5 block text-[11.5px] font-semibold text-[#6E5646]">{field.l}</label>
        <textarea
          rows={field.type === "lines" ? 4 : 2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      </div>
    );
  }

  return (
    <div>
      <label className="mb-1.5 block text-[11.5px] font-semibold text-[#6E5646]">{field.l}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </div>
  );
}

export default function LevantaloEditor({ config, initial }) {
  const isList = !!config.list;
  const fields = isList ? config.list : config.fields;
  const [draft, setDraft] = useState(() =>
    isList ? (initial || []).map((row) => draftRow(fields, row)) : draftRow(fields, initial),
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const save = useServerFn(saveLevantaloContent);

  const setField = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const setItem = (i, k, v) => setDraft((d) => d.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));
  const removeItem = (i) => setDraft((d) => d.filter((_, idx) => idx !== i));
  const addItem = () => setDraft((d) => [...d, draftRow(fields, null)]);

  async function persist() {
    setSaving(true);
    setMsg("");
    const value = isList ? { items: draft.map((row) => valueRow(fields, row)) } : valueRow(fields, draft);
    const payload = { data: { password: levantaloPassword(), key: config.key, value } };
    try {
      try {
        await save(payload);
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 900));
        await save(payload);
      }
      setMsg("تم الحفظ");
    } catch (err) {
      setMsg(err?.status === 401 ? "انتهت الجلسة، أعد إدخال كلمة المرور." : "تعذر الحفظ، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id={config.key} className="rounded-[24px] border border-[#E4CFAF] bg-white p-6 shadow-[0_30px_70px_-60px_#2A180F]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-[16px] font-extrabold text-[#2C1A11]">{config.title}</h2>
        <div className="flex items-center gap-3">
          {msg && <span className="text-[11.5px] text-[#6E5646]">{msg}</span>}
          <button
            type="button"
            onClick={persist}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#B8892B] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#8A6416] disabled:opacity-70"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            حفظ
          </button>
        </div>
      </div>

      {isList ? (
        <div className="mt-5 space-y-3">
          {draft.map((row, i) => (
            <div key={i} className="rounded-2xl border border-[#E4CFAF] bg-[#FBF3E6]/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#6E5646]">#{i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeItem(i)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B3A3A] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  حذف
                </button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {fields.map((f) => (
                  <Field key={f.k} field={f} value={row[f.k]} onChange={(v) => setItem(i, f.k, v)} />
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#B8892B]/60 px-4 py-2 text-[11.5px] font-bold text-[#8A6416] transition hover:bg-[#B8892B]/10"
          >
            <Plus className="h-3.5 w-3.5" />
            إضافة عنصر
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.k} field={f} value={draft[f.k]} onChange={(v) => setField(f.k, v)} />
          ))}
        </div>
      )}
    </section>
  );
}