import { FastifyInstance } from "fastify";
import { z } from "zod";
import { supabase, getUserId, isMockMode } from "../../lib/supabase.js";
import { mockStore } from "../../lib/mockStore.js";
import { normalizeMerchant, findBestRuleMatch, isPlaceholderMerchant } from "../../lib/merchantNorm.js";
import { del as classifyCacheDel, scopedKey } from "../../lib/classifyCache.js";
import { monthBounds } from "../../lib/dateRange.js";
import { TransactionsQuery, DateTimeQuery, UuidParam } from "../../lib/queryDates.js";
import { replyDbError } from "../../lib/http.js";

export const CreateTx = z.object({
  account_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  merchant: z.string().min(1).max(100),
  amount: z.number().int().positive(),
  currency: z.string().default("CLP"),
  type: z.enum(["expense","income","transfer"]),
  payment_method: z.enum(["debit_card","credit_card","transfer","cash","unknown"]).default("unknown"),
  date: DateTimeQuery,
  from_account_id: z.string().uuid().nullable().optional(),
  to_account_id: z.string().uuid().nullable().optional(),
  status: z.enum(["pending_ai","pending_review","confirmed","corrected","ignored","duplicate"]).default("confirmed"),
  confidence: z.number().min(0).max(1).default(1)
}).refine(v => {
  if (v.type === "transfer") return !!v.from_account_id && !!v.to_account_id && v.from_account_id !== v.to_account_id;
  return true;
}, { message: "transfer requiere from_account_id y to_account_id distintos" });

function toTitleCase(s: string): string {
  return s.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

export const PatchTx = z.object({
  merchant: z.string().min(1).max(100).optional(),
  amount: z.number().int().positive().optional(),
  category_id: z.string().uuid().nullable().optional(),
  status: z.enum(["pending_ai","pending_review","confirmed","corrected","ignored","duplicate"]).optional(),
  payment_method: z.enum(["debit_card","credit_card","transfer","cash","unknown"]).optional(),
  direction: z.enum(["in","out","internal","none"]).optional(),
  counterparty: z.string().max(100).nullable().optional(),
  confidence: z.number().min(0).max(1).optional(),
  account_id: z.string().uuid().nullable().optional(),
  date: DateTimeQuery.optional(),
  duplicate_of: z.string().nullable().optional(),
}).strict();

export async function transactionRoutes(app: FastifyInstance) {
  // review_reason vive en metadata.review_reason (cola de revisión: procesadores
  // de pago, fallback IA). Se expone top-level para que la app lo muestre.
  const withReviewReason = (rows: any[]) =>
    rows.map((t: any) => ({ ...t, review_reason: t?.metadata?.review_reason ?? null }));

  // Al corregir la categoría a mano el origen deja de ser IA/regla y pasa a
  // 'manual' (confidence 1). La clasificación anterior se congela en
  // metadata.classification_before_correction y se borra matched_rule, para que
  // la app no siga mostrando "IA 95%" ni "Clasificado por tu regla: X".
  const applyCorrectionAudit = (
    current: any,
    patchData: any,
    opts: { clearsReviewReason: boolean; categoryProvided: boolean; categoryId: string | null | undefined },
  ) => {
    if (!current) return;
    const nextMeta: any = { ...((current as any).metadata ?? {}) };
    let metadataChanged = false;
    if (opts.clearsReviewReason) {
      nextMeta.review_reason = null;
      metadataChanged = true;
    }
    const categoryChanged = opts.categoryProvided && (opts.categoryId ?? null) !== ((current as any).category_id ?? null);
    if (categoryChanged) {
      patchData.source = "manual";
      patchData.confidence = 1;
      nextMeta.classification_before_correction = {
        source: (current as any).source ?? null,
        confidence: (current as any).confidence ?? null,
        matched_rule: nextMeta.matched_rule ?? null,
      };
      delete nextMeta.matched_rule;
      metadataChanged = true;
    }
    if (metadataChanged) patchData.metadata = nextMeta;
  };

  app.get("/v1/transactions", async (req: any, reply: any) => {
    const parsed = TransactionsQuery.safeParse(req.query ?? {});
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const userId = getUserId(req);
    const { month, category_id, account_id, from, to } = parsed.data;
    const limit = parsed.data.limit ?? 200;
    if (isMockMode) {
      const rows = mockStore.listTransactions(userId, { month, category_id, account_id, from, to, limit });
      reply.header("x-transactions-limit", String(limit));
      if (rows.length >= limit) reply.header("x-transactions-truncated", "1");
      return withReviewReason(rows);
    }
    let q = supabase.from("transactions").select("*").eq("user_id", userId).order("date", { ascending: false }).limit(limit);
    if (from || to) {
      if (from) q = q.gte("date", from);
      if (to) {
        const toExcl = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);
        q = q.lt("date", toExcl);
      }
    } else if (month) {
      const { start, endExcl: end } = monthBounds(month);
      q = q.gte("date", start).lt("date", end);
    }
    if (category_id) q = q.eq("category_id", category_id);
    if (account_id) q = q.eq("account_id", account_id);
    const { data, error } = await q;
    if (error) return replyDbError(reply, error);
    const rows = withReviewReason(data ?? []);
    reply.header("x-transactions-limit", String(limit));
    if (rows.length >= limit) reply.header("x-transactions-truncated", "1");
    return rows;
  });

  app.post("/v1/transactions", async (req, reply) => {
    const userId = getUserId(req);
    const parsed = CreateTx.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const payload: any = { ...parsed.data, user_id: userId };
    // Movimiento creado a mano por el usuario: origen 'manual' (no 'IA').
    // Sin esto la DB aplica su default 'ai' y la app lo muestra como "IA 100%".
    payload.source = "manual";
    // Normaliza merchant para display
    if (payload.merchant) payload.merchant = toTitleCase(payload.merchant.trim());
    // Si no trae categoría, intenta aplicar regla existente (ej: Jumbo → Supermercado)
    if (!payload.category_id && payload.merchant) {
      const norm = normalizeMerchant(payload.merchant);
      let rule: any = null;
      if (isMockMode) rule = mockStore.findRule(userId, norm) ?? findBestRuleMatch(norm, mockStore.listRules(userId));
      else {
        const { data } = await supabase.from("rules").select("id, preferred_category_id, merchant_normalized").eq("user_id", userId).eq("merchant_normalized", norm).limit(1);
        rule = ((data ?? []) as any[])[0] ?? null;
        if (!rule) {
          const { data: all } = await supabase.from("rules").select("id, preferred_category_id, merchant_normalized").eq("user_id", userId).limit(200);
          rule = findBestRuleMatch(norm, ((all ?? []) as any[]));
        }
      }
      if (rule) {
        payload.category_id = rule.preferred_category_id;
        // Huella de auditoría: misma forma que la ingesta (metadata.matched_rule),
        // para que el detalle explique "Clasificado por tu regla: Jumbo".
        payload.metadata = {
          ...(payload.metadata ?? {}),
          matched_rule: {
            id: rule.id,
            merchant_normalized: rule.merchant_normalized ?? null,
          },
        };
      }
    }
    if (isMockMode) return reply.status(201).send(mockStore.insertTransaction(userId, payload));
    if (payload.type === "transfer") payload.transfer_group_id = crypto.randomUUID();
    const { data, error } = await supabase.from("transactions").insert(payload).select().single();
    if (error) return reply.status(400).send({ error: error.message });
    return reply.status(201).send(data);
  });

  app.get("/v1/transactions/:id", async (req: any, reply: any) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const userId = getUserId(req);
    const id = parsedId.data;
    if (isMockMode) {
      const tx = mockStore.getTransaction(userId, id);
      if (!tx) return reply.status(404).send({ error: "transaction not found" });
      let raw_event: any = null;
      if (tx.raw_event_id) {
        const re = mockStore.getRawEvent(tx.raw_event_id, userId);
        if (re) raw_event = { id: re.id, source: re.source, sender: re.sender, subject: re.subject, received_at: re.received_at, raw_content: re.raw_content };
      }
      return { ...tx, review_reason: tx?.metadata?.review_reason ?? null, raw_event };
    }
    const { data: txData, error: txError } = await supabase.from("transactions").select("*").eq("id", id).eq("user_id", userId).limit(1);
    if (txError) return replyDbError(reply, txError);
    const tx = ((txData ?? []) as any[])[0] ?? null;
    if (!tx) return reply.status(404).send({ error: "transaction not found" });
    let raw_event: any = null;
    if (tx.raw_event_id) {
      const { data: reData, error: reError } = await supabase.from("raw_events").select("id, source, sender, subject, received_at, raw_content").eq("id", tx.raw_event_id).eq("user_id", userId).limit(1);
      if (reError) return replyDbError(reply, reError);
      raw_event = ((reData ?? []) as any[])[0] ?? null;
    }
    return { ...tx, review_reason: tx?.metadata?.review_reason ?? null, raw_event };
  });

  app.patch("/v1/transactions/:id", async (req: any, reply) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const id = parsedId.data;
    const userId = getUserId(req);
    const body = { ...((req.body ?? {}) as any) };
    const updateRule = body.update_rule !== false;
    delete body.update_rule;
    const parsed = PatchTx.safeParse(body);
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const patchData: any = { ...parsed.data };
    patchData.status = patchData.status ?? "corrected";
    // Restaurar un falso duplicado: si vuelve a confirmed/corrected deja de
    // apuntar a otro movimiento (la dedup lo había ocultado del balance).
    if (patchData.status === "confirmed" || patchData.status === "corrected") {
      patchData.duplicate_of = null;
    }
    // Al corregir (categoría y/o status 'corrected') el motivo de revisión deja
    // de aplicar: la cola no debe seguir mostrando "Pagaste a un procesador".
    // PostgREST reemplaza el jsonb completo, así que se hace merge local para
    // conservar dedup_key/merged_from.
    const clearsReviewReason = !!parsed.data.category_id || patchData.status === "corrected";
    // category_id: null también es una corrección (desclasificar), por eso se mira
    // la presencia y no el valor truthy.
    const categoryProvided = parsed.data.category_id !== undefined;
    if (isMockMode) {
      const existing = mockStore.getTransaction(userId, id);
      applyCorrectionAudit(existing, patchData, { clearsReviewReason, categoryProvided, categoryId: parsed.data.category_id });
      const tx = mockStore.updateTransaction(userId, id, patchData);
      if (!tx) return reply.status(404).send({ error: "transaction not found" });
      // Al corregir categoría, una clasificación cacheada mala queda congelada:
      // invalidar para que la próxima ingesta de este comercio reclasifique.
      // Se borran las dos claves: la canónica (tx.merchant) y la del parser.
      if (parsed.data.category_id && tx.merchant) {
        classifyCacheDel(scopedKey(userId, tx.merchant));
        const parserMerchant = (tx as any)?.metadata?.parser_merchant;
        if (typeof parserMerchant === "string" && parserMerchant) {
          classifyCacheDel(scopedKey(userId, parserMerchant));
        }
      }
      // Learn rule on category correction (solo si update_rule !== false)
      let ruleSaved: boolean | undefined;
      let ruleError: string | undefined;
      if (updateRule && parsed.data.category_id && tx.merchant) {
        const norm = normalizeMerchant(tx.merchant);
        if (isPlaceholderMerchant(norm)) {
          // Sin comercio real: una regla "desconocido" capturaría todas las
          // compras sin comercio. La transacción igual queda corregida.
          ruleSaved = false;
          ruleError = "placeholder";
        } else {
          const existing = mockStore.findRule(userId, norm);
          if (existing) {
            mockStore.updateRule(userId, existing.id, { preferred_category_id: parsed.data.category_id });
            mockStore.incrementRuleHits(existing.id);
          } else {
            mockStore.upsertRule(userId, { merchant_normalized: norm, preferred_category_id: parsed.data.category_id });
          }
          ruleSaved = true;
        }
      }
      return {
        ...tx,
        review_reason: (tx as any)?.metadata?.review_reason ?? null,
        mocked: true,
        ...(ruleSaved === undefined ? {} : { rule_saved: ruleSaved }),
        ...(ruleError ? { rule_error: ruleError } : {}),
      };
    }
    if (clearsReviewReason || categoryProvided) {
      const { data: currentRows, error: currentError } = await supabase
        .from("transactions")
        .select("category_id, source, confidence, metadata")
        .eq("id", id)
        .eq("user_id", userId)
        .limit(1);
      if (currentError) return replyDbError(reply, currentError);
      const current = ((currentRows ?? []) as any[])[0] ?? null;
      applyCorrectionAudit(current, patchData, { clearsReviewReason, categoryProvided, categoryId: parsed.data.category_id });
    }
    // .select() sin .single(): con 0 filas PostgREST responde PGRST116 (406) y el
    // handler lo mostraba como 400 con el texto crudo de la base. Con el array se
    // distingue "no actualizó" (404) de un error real (replyDbError).
    const { data, error } = await supabase.from("transactions").update({ ...patchData, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", userId).select();
    if (error) return replyDbError(reply, error);
    const updated = ((data ?? []) as any[])[0];
    if (!updated) return reply.status(404).send({ error: "transaction not found" });
    // Al corregir categoría, invalidar el cache de este comercio (ver rama mock):
    // clave canónica y clave del parser.
    if (parsed.data.category_id && updated.merchant) {
      classifyCacheDel(scopedKey(userId, updated.merchant));
      const parserMerchant = updated?.metadata?.parser_merchant;
      if (typeof parserMerchant === "string" && parserMerchant) {
        classifyCacheDel(scopedKey(userId, parserMerchant));
      }
    }
    // supabase-js NO lanza: un fallo de RLS/FK/red vuelve como { error }. La
    // transacción ya quedó guardada (no se revierte), pero hay que avisar que la
    // regla no se guardó: si no, la próxima ingesta vuelve a clasificar con IA.
    let ruleSaved: boolean | undefined;
    let ruleError: string | undefined;
    if (updateRule && parsed.data.category_id && updated.merchant) {
      const norm = normalizeMerchant(updated.merchant);
      if (isPlaceholderMerchant(norm)) {
        // Sin comercio real: una regla "desconocido" capturaría todas las
        // compras sin comercio (riesgo medido en prod). La tx ya quedó guardada.
        ruleSaved = false;
        ruleError = "placeholder";
      } else {
        const { error: upsertError } = await supabase.from("rules").upsert({ user_id: userId, merchant_normalized: norm, preferred_category_id: parsed.data.category_id }, { onConflict: "user_id,merchant_normalized" });
        if (upsertError) {
          ruleSaved = false;
          ruleError = upsertError.message;
          req.log?.warn?.({ err: upsertError, userId, transactionId: id, merchant: norm }, "no se pudo guardar regla del comercio");
        } else {
          ruleSaved = true;
        }
      }
    }
    return {
      ...updated,
      review_reason: updated?.metadata?.review_reason ?? null,
      ...(ruleSaved === undefined ? {} : { rule_saved: ruleSaved }),
      ...(ruleError ? { rule_error: ruleError } : {}),
    };
  });

  app.delete("/v1/transactions/:id", async (req: any, reply) => {
    const parsedId = UuidParam.safeParse(req.params.id);
    if (!parsedId.success) return reply.status(400).send(parsedId.error.flatten());
    const id = parsedId.data;
    const userId = getUserId(req);
    if (isMockMode) {
      const deleted = mockStore.deleteTransaction(userId, id);
      if (!deleted) return reply.status(404).send({ error: "transaction not found" });
      return { ok: true, deleted: 1 };
    }
    // PostgREST devuelve 204 sin error aunque no borre ninguna fila (id inexistente
    // o bloqueado por RLS). Con .select("id") se distingue "borrado" de "no tocó nada".
    const { data, error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id");
    if (error) return reply.status(400).send({ error: error.message });
    if (!data || data.length === 0) return reply.status(404).send({ error: "transaction not found" });
    return { ok: true, deleted: data.length };
  });
}
