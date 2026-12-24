import { openaiCompatibleText } from "@tanstack/ai-openai/compatible";

// A TanStack AI chat adapter on the Base44 AI gateway: OpenAI-compatible, no API
// key, billed to the app's AI credits. Pass `context.getBase44()`. The gateway is
// called as the app (service role) because an owner can restrict it to server-side
// calls, which refuses a visitor's token, so authenticate the caller first.
// "automatic" lets the platform pick the model; named models cost more credits.
export const gatewayModel = (base44, model = "automatic") => {
  const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
  return openaiCompatibleText(model, { name: "base44", baseURL, apiKey: token, defaultHeaders: headers });
};

// One-shot LLM call through the platform Core integration (Gemini by default).
// `svc` must be the service-role Base44 client (server-side only).
export async function askLLM(svc, { system = "", prompt, schema = null, model = "gemini_3_flash" }) {
  return svc.integrations.Core.InvokeLLM({
    prompt: system ? `${system}\n\n${prompt}` : prompt,
    ...(schema ? { response_json_schema: schema } : {}),
    model,
  });
}