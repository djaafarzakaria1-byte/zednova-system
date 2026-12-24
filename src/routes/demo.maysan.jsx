import { createFileRoute } from "@tanstack/react-router";
import { LangProvider } from "@/lib/lang";
import DemoClinicPage from "@/components/demo/DemoClinicPage";

export const Route = createFileRoute("/demo/maysan")({
  head: () => ({ meta: [{ title: "عيادات ميسان حي الياسمين — احجز موعدك" }] }),
  component: MaysanDemo,
});

function MaysanDemo() {
  return (
    <LangProvider>
      <DemoClinicPage slug="maysan" />
    </LangProvider>
  );
}