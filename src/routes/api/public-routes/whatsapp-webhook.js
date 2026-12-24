import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { normalizePhone, runEngine } from "@/lib/whatsapp-engine.server";
import { deliverMessage, logInbound } from "@/lib/whatsapp-outbox.server";

function verifyToken() {
  try {
    return secrets.get("WHATSAPP_VERIFY_TOKEN") || "";
  } catch {
    return "";
  }
}

// Reads Meta Cloud API payload: entry[].changes[].value.messages[]
function extractInbound(payload) {
  const out = [];
  const entries = Array.isArray(payload?.entry) ? payload.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const value = change?.value || {};
      const contacts = Array.isArray(value.contacts) ? value.contacts : [];
      const names = {};
      for (const contact of contacts) {
        if (contact?.wa_id) names[normalizePhone(contact.wa_id)] = contact?.profile?.name || "";
      }
      const messages = Array.isArray(value.messages) ? value.messages : [];
      for (const msg of messages) {
        if (!msg?.from) continue;
        const from = normalizePhone(msg.from);
        const text =
          msg.text?.body ||
          msg.button?.text ||
          msg.interactive?.button_reply?.title ||
          msg.interactive?.list_reply?.title ||
          "";
        out.push({ from, text: String(text || "").trim(), name: names[from] || "", type: msg.type || "text" });
      }
    }
  }
  return out;
}

export const Route = createFileRoute("/api/public-routes/whatsapp-webhook")({
  server: {
    handlers: {
      // Meta Cloud API webhook verification
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const mode = url.searchParams.get("hub.mode");
        const token = url.searchParams.get("hub.verify_token");
        const challenge = url.searchParams.get("hub.challenge") || "";
        const expected = verifyToken();
        if (mode === "subscribe" && expected && token === expected) {
          return new Response(challenge, { status: 200, headers: { "content-type": "text/plain" } });
        }
        return new Response("forbidden", { status: 403 });
      },

      // Meta Cloud API inbound messages → chat engine → reply in the same Cloud API format
      POST: async ({ request, context }) => {
        let payload;
        try {
          payload = await request.json();
        } catch {
          return Response.json({ error: "invalid payload" }, { status: 400 });
        }

        const svc = context.getBase44().asServiceRole;
        const inbound = extractInbound(payload);

        for (const msg of inbound) {
          if (!msg.text) {
            await logInbound(svc, { phone: msg.from, body: `[${msg.type}]`, intent: "unsupported" });
            await deliverMessage(svc, {
              phone: msg.from,
              body: "أعتذر، أقدر أساعدك بالرسائل النصية فقط. اكتب لي طلبك وأنا في الخدمة.",
              intent: "unsupported",
            });
            continue;
          }
          await runEngine(svc, { phone: msg.from, body: msg.text, name: msg.name });
        }

        return Response.json({ messaging_product: "whatsapp", received: inbound.length });
      },
    },
  },
});