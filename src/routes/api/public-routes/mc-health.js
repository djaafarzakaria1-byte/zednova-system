import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, mcHealth } from "@/lib/manychat.server";

// ManyChat: connectivity check. Requires x-mc-key.
export const Route = createFileRoute("/api/public-routes/mc-health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        return Response.json(mcHealth());
      },
    },
  },
});