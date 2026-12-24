import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, readJson, badJsonResponse, rescheduleMc } from "@/lib/manychat.server";

// ManyChat: move an appointment to a new slot. Body: { phone, appointment_id, date, time }
export const Route = createFileRoute("/api/public-routes/mc-reschedule")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        const body = await readJson(request);
        if (!body) return badJsonResponse();
        return Response.json(await rescheduleMc(context.getBase44().asServiceRole, body));
      },
    },
  },
});