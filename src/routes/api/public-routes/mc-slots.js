import { createFileRoute } from "@tanstack/react-router";
import { checkMcKey, readJson, badJsonResponse, listMcSlots } from "@/lib/manychat.server";

// ManyChat: nearest available slots. Body: { service?, days? }
export const Route = createFileRoute("/api/public-routes/mc-slots")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const denied = checkMcKey(request);
        if (denied) return denied;
        const body = await readJson(request);
        if (!body) return badJsonResponse();
        return Response.json(await listMcSlots(context.getBase44().asServiceRole, body));
      },
    },
  },
});