import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { runClinicAgent, normalizePhone } from "@/lib/clinic-agent.server";

function verifyToken() {
  try {
    return secrets.get("WHATSAPP_VERIFY_TOKEN") || "";
  } catch {
    return "";
  }
}

// Accepts Meta Cloud API payloads (entry[].changes[].value.messages[])
// or a simple JSON body { phone, message, name } from Make / ManyChat.
function extractMessages(payload) {
  const out = [];
  const entries = Array.isArray(payload?.entry) ? payload.entry : [];
  for (const entry of entries) {
    for (const change of Array.isArray(entry?.changes) ? entry.changes : []) {
      const value = change?.value || {};
      const names = {};
      for (const contact of Array.isArray(value.contacts) ? value.contacts : []) {
        if (contact?.wa_id) names[normalizePhone(contact.wa_id)] = contact?.profile?.name || "";
      }
      for (const msg of Array.isArray(value.messages) ? value.messages : []) {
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
  if (!out.length && (payload?.phone || payload?.from) && (payload?.message || payload?.body)) {
    out.push({
      from: normalizePhone(payload.phone || payload.from),
      text: String(payload.message || payload.body).trim(),
      name: payload.name || "",
      type: "text",
    });
  }
  return out;
}

export const Route = createFileRoute("/api/public-routes/clinic-webhook")({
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

      // Inbound message → AI clinic agent → reply
      POST: async ({ request, context }) => {
        let payload;
        try {
          payload = await request.json();
        } catch {
          return Response.json({ ok: false, error: "invalid payload" }, { status: 400 });
        }

        const svc = context.getBase44().asServiceRole;
        const messages = extractMessages(payload);
        const replies = [];

        for (const msg of messages) {
          if (!msg.text) continue;
          const result = await runClinicAgent(svc, { phone: msg.from, body: msg.text, name: msg.name });
          replies.push(...(result.replies || []));
        }

        const isMeta = Array.isArray(payload?.entry);
        return Response.json(
          isMeta
            ? { messaging_product: "whatsapp", received: messages.length }
            : { ok: true, received: messages.length, replies },
        );
      },
    },
  },
});