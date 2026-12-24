import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, readJson, badJsonResponse, lookupMc } from "@/lib/manychat.server";

// ManyChat: nearest upcoming appointment for a phone. Body: { phone }
export const Route = createFileRoute("/api/public-routes/mc-lookup")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        const body = await readJson(request);
        if (!body) return badJsonResponse();
        return Response.json(await lookupMc(context.getBase44().asServiceRole, body));
      },
    },
  },
});