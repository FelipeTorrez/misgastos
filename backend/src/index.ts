import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { categoryRoutes } from "./modules/categories/routes.js";
import { accountRoutes } from "./modules/accounts/routes.js";
import { transactionRoutes } from "./modules/transactions/routes.js";
import { budgetRoutes } from "./modules/budgets/routes.js";
import { balanceRoutes } from "./modules/balance/routes.js";
import { ingestionRoutes } from "./modules/ingestion/routes.js";
import { ruleRoutes } from "./modules/rules/routes.js";
import { settingsRoutes } from "./modules/settings/routes.js";
import { supabase, isMockMode } from "./lib/supabase.js";
import { checkSchema, type SchemaCheckResult } from "./lib/schemaCheck.js";
import { checkEnv } from "./lib/env.js";
import { DEFAULT_GROQ_MODEL } from "./ai/providers/GroqProvider.js";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

// Una key rotada o mal copiada debe tumbar el deploy, no arrancar "sano".
// En dev/test checkEnv() es vacío a propósito (mock / credencial de ejemplo).
const configStatus = checkEnv();
const configOk = configStatus.missing.length === 0 && configStatus.placeholder.length === 0;
if (!configOk) {
  const detail = `faltan: [${configStatus.missing.join(", ")}] placeholder: [${configStatus.placeholder.join(", ")}]`;
  if (process.env.NODE_ENV === "production") {
    app.log.fatal(`config: entorno inválido → ${detail}`);
    process.exit(1);
  }
  app.log.warn(`config: entorno incompleto (sólo bloqueante en production) → ${detail}`);
}

// Mismo criterio que la ingesta (ingestion/routes.ts): sin key el provider es
// mock, GroqProvider también cae a mock. Se publica en /health para que un
// deploy sin key no parezca sano con la clasificación IA apagada.
const aiStatus = {
  provider: process.env.GROQ_API_KEY ? "groq" : "mock",
  model: process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL,
} as const;
if (aiStatus.provider === "mock") {
  app.log.warn(`ai: proveedor mock (GROQ_API_KEY ausente) → clasificación IA desactivada (modelo ${aiStatus.model})`);
}

// Verificación única al arrancar: /health no consulta la base por request.
// No aborta el boot (los devs sin Supabase tienen que poder levantar la app).
// En la suite no se corre: igual que el listen, un test no tiene que bootear.
let schemaStatus: SchemaCheckResult = { ok: true, missing: [] };
if (!isMockMode && process.env.NODE_ENV !== "test") {
  schemaStatus = await checkSchema(supabase, app.log);
  if (!schemaStatus.ok) {
    const parts: string[] = [];
    if (schemaStatus.missing.length > 0) {
      parts.push(`faltan columnas → ${schemaStatus.missing.join(", ")}`);
    }
    if (schemaStatus.unchecked?.length) {
      parts.push(`no se pudieron verificar → ${schemaStatus.unchecked.join(", ")}`);
    }
    app.log.error(`schemaCheck: ${parts.join("; ")}`);
  }
}

app.get("/health", async () => ({
  status: schemaStatus.ok && configOk && configStatus.warnings.length === 0 ? "ok" : "degraded",
  version: "0.4.1-finan",
  phase: "Agente Financiero Finan (promo-hardening)",
  // Modo de conexión efectivo. Mobile no puede inferirlo de `phase` (ese texto
  // nunca dice "mock"): sin este campo la pantalla Config mentía.
  mode: isMockMode ? "mock" : "supabase",
  schema: schemaStatus,
  config: configStatus,
  ai: aiStatus,
}));

await app.register(categoryRoutes);
await app.register(accountRoutes);
await app.register(transactionRoutes);
await app.register(budgetRoutes);
await app.register(balanceRoutes);
await app.register(ingestionRoutes);
await app.register(ruleRoutes);
await app.register(settingsRoutes);

// 404
app.setNotFoundHandler((_req, reply) => reply.status(404).send({ error: "not found" }));

const port = Number(process.env.PORT || 3000);
if (process.env.NODE_ENV !== "test") {
  app.listen({ port, host: "0.0.0.0" }).then(() => console.log(`MisGastos backend Phase 3 on ${port}`));
}
export default app;
