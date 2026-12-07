import { FastifyInstance } from "fastify";
import { z } from "zod";
import { supabase, getUserId } from "../../lib/supabase.js";
import { UuidParam } from "../../lib/queryDates.js";
import { replyDbError } from "../../lib/http.js";

const CreateAccount = z.object({
  name: z.string().min(1).max(50),
  type: z.enum(["checking","vista","savings","credit_card","cash","digital_wallet"]),
  currency: z.string().default("CLP"),
  include_in_balance: z.boolean().default(true),
  last4: z.string().optional(),
  credit_limit: z.number().int().optional(),
  color: z.string().optional(),
  icon: z.string().optional()
});

// Whitelist del PATCH: mismos campos que Create pero sin defaults (un default
// pisaría columnas que el usuario no envió) y .strict() para que user_id u
// otros campos desconocidos no lleguen a la DB.
const UpdateAccount = z.object({
  name: z.string().min(1).max(50).optional(),
  type: z.enum(["checking","vista","savings","credit_card","cash","digital_wallet"]).optional(),
  currency: z.string().optional(),
  include_in_balance: z.boolean().optional(),
  last4: z.string().optional(),
  credit_limit: z.number().int().optional(),
  color: z.string().optional(),
  icon: z.string().optional()
}).strict();

export async function accountRoutes(app: FastifyInstance) {
  app.get("/v1/accounts", async (req, reply) => {
    const userId = getUserId(req);
    const { data, error } = await supabase.from("accounts").select("*").eq("user_id", userId).order("created_at");
    if (error) return reply.status(503).send({ error: error.message, code: "db_unavailable" });
    return data ?? [];
  });

  app.post("/v1/accounts", async (req, reply) => {
    const userId = getUserId(req);
    const parsed = CreateAccount.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const { data, error } = await supabase.from("accounts").insert({ ...parsed.data, user_id: userId }).select().single();
    if (error) return reply.status(400).send({ error: error.message });
    return reply.status(201).send(data);
  });

  app.patch("/v1/accounts/:id", async (req: any, reply) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const userId = getUserId(req);
    const parsed = UpdateAccount.safeParse(req.body ?? {});
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    // Zod ya validó la whitelist; sacamos undefined para no pisar columnas
    // que el cliente no envió.
    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) patch[key] = value;
    }
    // PATCH {} = no-op: se devuelve la cuenta tal cual (evita un UPDATE sin SET).
    // Se lee con limit(1) en vez de .single(): una cuenta inexistente es 404, no
    // el 400 con el texto crudo de PostgREST (PGRST116).
    if (Object.keys(patch).length === 0) {
      const { data, error } = await supabase.from("accounts").select("*").eq("id", parsedId.data).eq("user_id", userId).limit(1);
      if (error) return replyDbError(reply, error);
      const account = ((data ?? []) as any[])[0];
      if (!account) return reply.status(404).send({ error: "account not found" });
      return account;
    }
    const { data, error } = await supabase.from("accounts").update(patch).eq("id", parsedId.data).eq("user_id", userId).select();
    if (error) return replyDbError(reply, error);
    const account = ((data ?? []) as any[])[0];
    if (!account) return reply.status(404).send({ error: "account not found" });
    return account;
  });

  app.delete("/v1/accounts/:id", async (req: any, reply) => {
    const userId = getUserId(req);
    // .select("id") para distinguir "borrado" de "no tocó nada": PostgREST
    // responde 204 sin error aunque el id sea de otro usuario o lo bloquee RLS.
    const { data, error } = await supabase.from("accounts").delete().eq("id", req.params.id).eq("user_id", userId).select("id");
    if (error) return reply.status(400).send({ error: error.message });
    if (!data || data.length === 0) return reply.status(404).send({ error: "account not found" });
    return { ok: true, deleted: data.length };
  });
}
