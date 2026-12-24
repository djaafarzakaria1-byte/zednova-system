import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import Shell from "@/components/dashboard/Shell";
import SectionEditor from "@/components/admin/SectionEditor";
import ClinicsManager from "@/components/admin/ClinicsManager";
import { SECTIONS } from "@/components/admin/sections";
import { loadContent } from "@/lib/siteContent";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({
    meta: [
      { title: "إدارة المحتوى — Zednova" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    loadContent().then(setContent);
  }, []);

  function onSaved(key, value) {
    setContent((c) => ({ ...c, [key]: value }));
  }

  return (
    <Shell active="settings">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight md:text-[28px]">إدارة المحتوى</h1>
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          عدّل نصوص الصفحة والأسعار والمميزات، والتغيير يظهر على الموقع بعد الحفظ مباشرة.
        </p>
      </div>

      {!content ? (
        <div className="card-lux mt-6 flex items-center justify-center gap-3 p-16 text-[13px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          جاري تحميل المحتوى…
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {SECTIONS.map((config) => (
            <SectionEditor key={config.key} config={config} initial={content[config.key]} onSaved={onSaved} />
          ))}
          <ClinicsManager />
        </div>
      )}
    </Shell>
  );
}