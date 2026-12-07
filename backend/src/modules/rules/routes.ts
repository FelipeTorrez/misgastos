import { FastifyInstance } from "fastify";
import { z } from "zod";
import { isMockMode } from "../../lib/supabase.js";
import { supabase, getUserId } from "../../lib/supabase.js";
import { mockStore } from "../../lib/mockStore.js";
import { normalizeMerchant, isPlaceholderMerchant } from "../../lib/merchantNorm.js";
import { UuidParam } from "../../lib/queryDates.js";
import { replyDbError } from "../../lib/http.js";

const CreateRule = z.object({
  merchant_normalized: z.string().min(1).max(100).transform(v => normalizeMerchant(v))
    // Un placeholder ("Desconocido") como regla capturaría todas las compras
    // sin comercio: la app lo manda al elegir "solo preferencia".
    .refine(v => !isPlaceholderMerchant(v), { message: "comercio generico" }),
  preferred_category_id: z.string().uuid(),
  preferred_merchant_alias: z.string().max(100).optional(),
});

const UpdateRule = z.object({
  preferred_category_id: z.string().uuid().optional(),
  preferred_merchant_alias: z.string().max(100).optional(),
});

export async function ruleRoutes(app: FastifyInstance) {
  app.get("/v1/rules", async (req: any, reply) => {
    const userId = getUserId(req);
    if (isMockMode) return mockStore.listRules(userId);
    const { data, error } = await supabase.from("rules").select("*").eq("user_id", userId).order("hits_count", { ascending: false }).order("created_at", { ascending: false });
    // Un fallo de lectura no es "no hay reglas": la UI diría "No hay reglas aún"
    // aunque existan. 503 para que el cliente muestre error, no lista vacía.
    if (error) return replyDbError(reply, error);
    return data ?? [];
  });

  app.post("/v1/rules", async (req: any, reply) => {
    const userId = getUserId(req);
    const parsed = CreateRule.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    if (isMockMode) {
      const rule = mockStore.upsertRule(userId, parsed.data);
      return reply.status(201).send({ ...rule, mocked: true });
    }
    const { data, error } = await supabase.from("rules").upsert(
      { user_id: userId, ...parsed.data },
      { onConflict: "user_id,merchant_normalized" }
    ).select().single();
    if (error) return reply.status(400).send({ error: error.message });
    return reply.status(201).send(data);
  });

  app.patch("/v1/rules/:id", async (req: any, reply) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const id = parsedId.data;
    const userId = getUserId(req);
    const parsed = UpdateRule.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    if (isMockMode) {
      const rule = mockStore.updateRule(userId, id, parsed.data);
      if (!rule) return reply.status(404).send({ error: "rule not found" });
      return { ...rule, mocked: true };
    }
    // .select() sin .single(): 0 filas actualizadas (regla borrada en otro
    // dispositivo / RLS) debe ser 404, no el 400 con PGRST116 de PostgREST.
    const { data, error } = await supabase.from("rules").update({ ...parsed.data, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", userId).select();
    if (error) return replyDbError(reply, error);
    const rule = ((data ?? []) as any[])[0];
    if (!rule) return reply.status(404).send({ error: "rule not found" });
    return rule;
  });

  app.delete("/v1/rules/:id", async (req: any, reply) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const id = parsedId.data;
    const userId = getUserId(req);
    if (isMockMode) {
      const deleted = mockStore.deleteRule(userId, id);
      if (!deleted) return reply.status(404).send({ error: "rule not found" });
      return { ok: true, deleted: 1 };
    }
    // .select("id") para distinguir "borrado" de "no tocó nada": PostgREST
    // responde 204 sin error aunque el id sea de otro usuario o lo bloquee RLS.
    const { data, error } = await supabase.from("rules").delete().eq("id", id).eq("user_id", userId).select("id");
    if (error) return reply.status(400).send({ error: error.message });
    if (!data || data.length === 0) return reply.status(404).send({ error: "rule not found" });
    return { ok: true, deleted: data.length };
  });
}
