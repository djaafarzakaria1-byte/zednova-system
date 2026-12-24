import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AddClinicDialog({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", whatsapp: "", instagram: "", notes: "" });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const created = await base44.entities.Clinic.create({ ...form, status: "New" });
      onCreated(created);
      setForm({ name: "", whatsapp: "", instagram: "", notes: "" });
      setOpen(false);
    } catch (err) {
      setError("ما قدرنا نضيف العيادة، جرّب مرة ثانية.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="btn-primary !px-5 !py-2.5 !text-[13px]">
          <Plus className="h-4 w-4" />
          إضافة عيادة
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-extrabold">عيادة جديدة</DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-2 block text-[12.5px] font-semibold">اسم العيادة</label>
            <input required value={form.name} onChange={set("name")} className="field" placeholder="عيادة النخبة لطب الأسنان" />
          </div>
          <div>
            <label className="mb-2 block text-[12.5px] font-semibold">رقم الواتساب</label>
            <input value={form.whatsapp} onChange={set("whatsapp")} className="field" dir="ltr" placeholder="+966 5X XXX XXXX" />
          </div>
          <div>
            <label className="mb-2 block text-[12.5px] font-semibold">انستقرام</label>
            <input value={form.instagram} onChange={set("instagram")} className="field" dir="ltr" placeholder="@clinic" />
          </div>
          <div>
            <label className="mb-2 block text-[12.5px] font-semibold">ملاحظات</label>
            <textarea value={form.notes} onChange={set("notes")} rows={3} className="field" placeholder="الحي، عدد الكراسي، ملاحظات…" />
          </div>
          {error && <p className="rounded-xl bg-destructive/10 px-4 py-2.5 text-[12.5px] text-destructive">{error}</p>}
          <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-70">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "جاري الحفظ…" : "حفظ العيادة"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}