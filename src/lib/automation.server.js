import { secrets } from "base44:runtime";

// Optional outbound webhook for automation tools (Make, n8n, Zapier...).
// Set MAKE_WEBHOOK_URL in the app secrets to receive clinic events.
export async function notifyAutomation(event, payload = {}) {
  let url = "";
  try {
    url = secrets.get("MAKE_WEBHOOK_URL") || "";
  } catch {
    url = "";
  }
  if (!url) return { skipped: true };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, ...payload, at: new Date().toISOString() }),
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false };
  }
}