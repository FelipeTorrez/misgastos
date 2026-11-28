# Roadmap (§35)

## Phase 0 — Product Spec (ACTUAL) ✅
- Manifiesto v0.1 + /spec v0.1 completo
- Decisiones §40 cerradas con propuestas (ver docs/decisions/*)

## Phase 1 — Core Finance (PRÓXIMO, 2-3 semanas)
Sin IA. Usuarios, cuentas, categorías, transacciones, balance, presupuestos. Supabase + RLS + API + Mobile CRUD. Criterio: balance correcto con datos manuales.

## Phase 2 — Manual + Fake Data (1 semana)
Dataset 100 fixtures, valida UX y reglas. Test RLS.

## Phase 3 — Email Ingestion (1-2 semanas)
Reenvío email -> RawEvent -> Parser -> Transaction. Idempotencia.

## Phase 4 — AI Classification (1-2 semanas)
Agent #1 con Groq, JSON Schema, validación, fallback. Parser primero reduce costos.

## Phase 5 — Deduplication (1 semana)
Email + notificación sin duplicados. Ventana 10min, fuzzy merchant.

## Phase 6 — Android Notification (1 semana)
NotificationListenerService + POST ingestion.

## Phase 7 — iOS Experience (1 semana)
Share extension + PDF picker, paridad funcional.

## Phase 8 — Personal Rules (3 días)
Corrección -> Rule -> auto-apply.

## Phase 9 — Financial Advisor (post-MVP)
Agent #2 insights.

## Phase 10 — Hardening
Seguridad, performance, backups, analytics, publicación TestFlight/Play Internal.

## Feature transversal — Ciclo de facturación (20→20) ✅ (2026-09-03)
- `GET/PUT /v1/settings` + tabla `user_settings` (migración 006). `balance`/`transactions`/`budgets` aceptan `from`/`to`; presupuestos **prorrateados por días** en rango. UI: `PeriodPager` (chevrons por ciclo + toggle `Ciclo|Mes` para volver a la vista mensual), `DateRangePicker` (calendario custom, sin deps nativas, header con nombre de mes), `CyclePrompt` (onboarding). Default: ciclo activo → ciclo actual; inactivo → mes; nunca configurado → prompt una vez. (UX toggle 2026-09-04).
- **Lectura honesta (2026-11-28)**: si falla cualquiera de las 5 lecturas de `GET /v1/budgets`, responde **503 `{code:'db_unavailable'}`** (`readOr503` en `backend/src/modules/budgets/routes.ts`) en vez de 200 `[]`; la app muestra error y no ofrece copiar/heredar sobre límites que sí existen.

## Hito crítico §37
INPUT "Compra $32.990 Lider tarjeta 1234" -> NORMALIZED -> AI/PARSER -> VALIDATED -> DB -> UI. Si esto funciona, el resto es agregar fuentes.
