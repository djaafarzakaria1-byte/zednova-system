import { createFileRoute, redirect } from "@tanstack/react-router";
import SimulatorPage from "@/components/whatsapp/SimulatorPage";
import { isUnlocked } from "@/lib/clinicAuth";

export const Route = createFileRoute("/admin/whatsapp-simulator")({
  ssr: false,
  beforeLoad: ({ location }) => {
    if (!isUnlocked()) {
      throw redirect({ to: "/lock", search: { returnTo: location.pathname } });
    }
  },
  head: () => ({
    meta: [
      { title: "محاكي واتساب — Zednova" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SimulatorPage,
});