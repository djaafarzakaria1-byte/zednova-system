import { createFileRoute } from "@tanstack/react-router";
import { LangProvider } from "@/lib/lang";
import DemoClinicPage from "@/components/demo/DemoClinicPage";

export const Route = createFileRoute("/demo/sky-care")({
  head: () => ({ meta: [{ title: "عيادات سكاي كير Sky Care Clinics — احجز موعدك" }] }),
  component: SkyCareDemo,
});

function SkyCareDemo() {
  return (
    <LangProvider>
      <DemoClinicPage slug="sky-care" />
    </LangProvider>
  );
}