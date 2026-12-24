import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, readJson, badJsonResponse, cancelMc } from "@/lib/manychat.server";

// ManyChat: cancel an appointment. Body: { phone, appointment_id }
export const Route = createFileRoute("/api/public-routes/mc-cancel")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        const body = await readJson(request);
        if (!body) return badJsonResponse();
        return Response.json(await cancelMc(context.getBase44().asServiceRole, body));
      },
    },
  },
});