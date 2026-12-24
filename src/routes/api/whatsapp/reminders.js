import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { processReminders } from "@/lib/whatsapp-outbox.server";

// Called by the scheduled "WhatsApp Reminders" workflow.
export const Route = createFileRoute("/api/whatsapp/reminders")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const svc = context.getBase44().asServiceRole;
        const result = await processReminders(svc);
        return Response.json(result);
      },
    },
  },
});