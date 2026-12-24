import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { CLINIC_PASSWORD } from "@/lib/clinicAuth";
import { LEVANTALO_PASSWORD } from "@/lib/levantaloAuth";

function unauthorized() {
  const err = new Error("unauthorized");
  err.status = 401;
  return err;
}

export const saveSiteContent = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), key: z.string().max(40), value: z.any() }))
  .handler(async ({ data, context }) => {
    if (data.password !== CLINIC_PASSWORD) {
      const err = new Error("unauthorized");
      err.status = 401;
      throw err;
    }
    const svc = context.getBase44().asServiceRole;
    const found = await svc.entities.SiteContent.filter({ key: data.key });
    const existing = Array.isArray(found) ? found[0] : found?.items?.[0];
    if (existing) return svc.entities.SiteContent.update(existing.id, { value: data.value });
    return svc.entities.SiteContent.create({ key: data.key, value: data.value });
  });

export const saveLevantaloContent = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(80), key: z.string().max(60), value: z.any() }))
  .handler(async ({ data, context }) => {
    if (data.password !== LEVANTALO_PASSWORD) throw unauthorized();
    if (!data.key.startsWith("levantalo")) {
      const err = new Error("forbidden");
      err.status = 403;
      throw err;
    }
    const svc = context.getBase44().asServiceRole;
    const found = await svc.entities.SiteContent.filter({ key: data.key });
    const existing = Array.isArray(found) ? found[0] : found?.items?.[0];
    if (existing) return svc.entities.SiteContent.update(existing.id, { value: data.value });
    return svc.entities.SiteContent.create({ key: data.key, value: data.value });
  });

// Agency brain assistant (signed-in agency user only).
export const askAgencyAssistant = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ question: z.string().min(2).max(600) }))
  .handler(async ({ data, context }) => {
    const { askAgencyBrain } = await import("@/lib/agency-ai.server");
    const answer = await askAgencyBrain(context.getBase44().asServiceRole, data.question);
    return { answer: String(answer || "").trim() };
  });