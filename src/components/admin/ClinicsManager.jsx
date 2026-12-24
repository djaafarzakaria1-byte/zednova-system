import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import LeadsTable from "@/components/crm/LeadsTable";
import AddClinicDialog from "@/components/crm/AddClinicDialog";

export default function ClinicsManager() {
  const [clinics, setClinics] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    base44.entities.Clinic.list({ sort: "-created_date", limit: 200 }).then((page) => setClinics(page.items || []));
  }, []);

  async function changeStatus(id, status) {
    setClinics((list) => list.map((c) => (c.id === id ? { ...c, status } : c)));
    await base44.entities.Clinic.update(id, { status });
  }

  const q = query.trim().toLowerCase();
  const filtered = q ? clinics.filter((c) => (c.name || "").toLowerCase().includes(q)) : clinics;

  return (
    <div className="card-lux p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-[15px] font-extrabold">عيادات الـCRM</h2>
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث…"
            className="field w-40 bg-background py-2 text-[12px]"
          />
          <AddClinicDialog onCreated={(c) => setClinics((list) => [c, ...list])} />
        </div>
      </div>
      <div className="mt-5">
        <LeadsTable clinics={filtered} onStatusChange={changeStatus} />
      </div>
    </div>
  );
}