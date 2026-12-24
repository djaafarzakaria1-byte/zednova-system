import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, readJson, badJsonResponse, bookMc } from "@/lib/manychat.server";

// ManyChat: create/update Patient then a pending Appointment (source = manychat). Body: { phone, name, service, date, time }
export const Route = createFileRoute("/api/public-routes/mc-book")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        const body = await readJson(request);
        if (!body) return badJsonResponse();
        return Response.json(await bookMc(context.getBase44().asServiceRole, body));
      },
    },
  },
});