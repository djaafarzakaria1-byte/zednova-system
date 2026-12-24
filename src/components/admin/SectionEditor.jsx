import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveSiteContent } from "@/lib/server-fns";
import { clinicPassword } from "@/lib/clinicAuth";

function Field({ field, value, onChange }) {
  const common = "field bg-background text-[12.5px]";
  return (
    <div>
      <label className="mb-1.5 block text-[11.5px] font-semibold text-muted-foreground">{field.l}</label>
      {field.type === "area" ? (
        <textarea rows={2} value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} />
      ) : (
        <input value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} />
      )}
    </div>
  );
}

export default function SectionEditor({ config, initial, onSaved }) {
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const save = useServerFn(saveSiteContent);

  const isList = !!config.list;
  const fields = isList ? config.list : config.fields;

  async function persist(value) {
    setSaving(true);
    setMsg("");
    const payload = isList ? { items: value } : value;
    try {
      await save({ data: { password: clinicPassword(), key: config.key, value: payload } });
      onSaved(config.key, value);
      setMsg("تم الحفظ");
    } catch {
      setMsg("تعذر الحفظ، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  }

  const setField = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const setItem = (i, k, v) =>
    setDraft((d) => d.map((row, idx) => (idx === i ? { ...row, [k]: v } : row)));
  const removeItem = (i) => setDraft((d) => d.filter((_, idx) => idx !== i));
  const addItem = () => setDraft((d) => [...d, Object.fromEntries(fields.map((f) => [f.k, ""]))]);

  return (
    <div className="card-lux p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-[15px] font-extrabold">{config.title}</h2>
        <div className="flex items-center gap-3">
          {msg && <span className="text-[11.5px] text-muted-foreground">{msg}</span>}
          <button
            type="button"
            onClick={() => persist(draft)}
            disabled={saving}
            className="btn-glow !px-4 !py-2 !text-[12px] disabled:opacity-70"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            حفظ
          </button>
        </div>
      </div>

      {isList ? (
        <div className="mt-5 space-y-3">
          {draft.map((row, i) => (
            <div key={i} className="rounded-2xl border border-border bg-background/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground">#{i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeItem(i)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-destructive hover:underline"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-primary/40 px-4 py-2 text-[11.5px] font-bold text-primary transition hover:bg-primary/5"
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
    </div>
  );
}