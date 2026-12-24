import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthGateError } from "@/components/auth/AuthGate";
import { isUnlocked } from "@/lib/clinicAuth";

// Password-gated area: /crm and /admin
export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: ({ location }) => {
    if (!isUnlocked()) {
      throw redirect({ to: "/lock", search: { returnTo: location.pathname } });
    }
    return { user: null };
  },
  errorComponent: AuthGateError,
});