import { FastifyInstance } from "fastify";
import { z } from "zod";
import { supabase, getUserId, isMockMode } from "../../lib/supabase.js";
import { mockStore } from "../../lib/mockStore.js";
import { replyDbError } from "../../lib/http.js";

const UpdateSettings = z.object({
  billing_cycle_day: z.number().int().min(1).max(28).optional(),
  billing_cycle_enabled: z.boolean().nullable().optional(),
});

export async function settingsRoutes(app: FastifyInstance) {
  app.get("/v1/settings", async (req: any, reply) => {
    const userId = getUserId(req);
    if (isMockMode) return mockStore.getSettings(userId);
    const { data, error } = await supabase.from("user_settings").select("*").eq("user_id", userId).limit(1);
    // Sin fila => null (usuario nuevo). Con error de DB => 503: null haría creer
    // que no hay configuración y la UI la mostraría por defecto.
    if (error) return replyDbError(reply, error);
    const row = (data ?? [])[0];
    if (!row) return null;
    return { user_id: row.user_id, billing_cycle_day: row.billing_cycle_day, billing_cycle_enabled: row.billing_cycle_enabled };
  });

  app.put("/v1/settings", async (req: any, reply) => {
    const userId = getUserId(req);
    const parsed = UpdateSettings.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());

    if (isMockMode) return mockStore.upsertSettings(userId, parsed.data as any);

    const { data: existing, error: readError } = await supabase.from("user_settings").select("id").eq("user_id", userId).limit(1);
    // Si no sabemos si ya hay fila, insertar crearía una segunda user_settings.
    if (readError) return replyDbError(reply, readError);
    const row = (existing ?? [])[0];
    const payload: any = {
      ...parsed.data,
      updated_at: new Date().toISOString(),
    };
    if (row) {
      const { data, error } = await supabase.from("user_settings").update(payload).eq("id", row.id).select().single();
      if (error) return reply.status(400).send({ error: error.message });
      return data;
    }
    const { data, error } = await supabase.from("user_settings")
      .insert({ user_id: userId, ...parsed.data })
      .select().single();
    if (error) return reply.status(400).send({ error: error.message });
    return reply.status(201).send(data);
  });
}
