import { createFileRoute } from "@tanstack/react-router";
import { LangProvider } from "@/lib/lang";
import DemoClinicPage from "@/components/demo/DemoClinicPage";

export const Route = createFileRoute("/demo/aveline")({
  head: () => ({ meta: [{ title: "أفيلين الياسمين AVELINE — احجز موعدك" }] }),
  component: AvelineDemo,
});

function AvelineDemo() {
  return (
    <LangProvider>
      <DemoClinicPage slug="aveline" />
    </LangProvider>
  );
}