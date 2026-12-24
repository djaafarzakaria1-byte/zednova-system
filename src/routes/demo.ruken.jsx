import { createFileRoute } from "@tanstack/react-router";
import { LangProvider } from "@/lib/lang";
import DemoClinicPage from "@/components/demo/DemoClinicPage";

export const Route = createFileRoute("/demo/ruken")({
  head: () => ({ meta: [{ title: "مجمع ركن العلاج — احجز موعدك" }] }),
  component: RukenDemo,
});

function RukenDemo() {
  return (
    <LangProvider>
      <DemoClinicPage slug="ruken" />
    </LangProvider>
  );
}