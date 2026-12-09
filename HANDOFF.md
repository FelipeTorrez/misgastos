# HANDOFF — Contexto completo para continuar desarrollo

> Última actualización: 2026-12-09 — **Config solo dice "Conectado" si `/health` responde `status:"ok"`; un backend degradado se ve en rojo con el detalle** ✅ — mobile `187/187` (22 files) · `tsc --noEmit` 0 · **en el árbol de trabajo, sin commit ni push** — falta la comprobación en device. Ver §4 (-50).
>
> Anterior (2026-12-09) — **Categorías: "Últimos movimientos" ya usa el día de pared (`shortDate`) y coincide con Movimientos** ✅ — mobile `180/180` (21 files) · `tsc --noEmit` 0 · **en el árbol de trabajo, sin commit ni push** — falta la comprobación en device. Ver §4 (-49).
>
> Anterior (2026-12-08) — **Corregir la categoría a mano deja el origen en `manual` (auditoría honesta)** ✅ — backend `486/486` (46 files) · `tsc --noEmit` 0 · mobile sin cambios · **en el árbol de trabajo, sin commit ni push**. Ver §4 (-48).
>
> Anterior (2026-12-03) — **Config: el ciclo ya no dice "Ciclo actualizado" si el PUT falla (MG-133) + el modal "Agregar movimiento" muestra las 14 categorías con scroll (MG-134)** ✅ — backend `447/447` (45 files) · `tsc --noEmit` 0 · mobile `150/150` (17 files) · `tsc --noEmit` 0 · **mergeado en `main` local, sin push** (`origin/main` 2 merges atrás: Railway y el APK siguen con MG-132) — **sin verificación en device de ninguno de los dos (layout del modal y switch del ciclo)**. Ver §4 (-46 y -47).
>
> Anterior (2026-12-02) — **La cola de revisión ya cuenta los `pending_review` que cuenta la tarjeta (MG-130) + `/v1/rules` y `/v1/settings` responden 503 si la base falla (MG-129)** ✅ — backend `447/447` (45 files) · `tsc --noEmit` 0 · mobile `136/136` (15 files) · `tsc --noEmit` 0 · **mergeado en `main` local, sin push** (`origin/main` 5 commits atrás tras este commit de docs: Railway y el APK siguen con la versión anterior). Ver §4 (-45).
>
> Anterior (2026-12-01) — **Reglas cortas (Uber, Copec) ya aplican a comercios con sucursal (MG-127) + corregir un gasto baja el contador "Revisar" (MG-126)** ✅ — backend `443/443` (45 files) · `tsc --noEmit` 0 · mobile `131/131` (15 files) · `tsc --noEmit` 0 · **mergeado en `main` local, sin push** (`origin/main` 4 commits atrás: Railway y el APK siguen con la versión anterior). Ver §4 (-43 y -42), que también deja el hallazgo de la revisión de API del 01-12.
>
> Anterior (2026-11-30) — **Cache de clasificación y auditoría: dos números que mentían (MG-121/MG-123)** ✅ — backend `424/424` (45 files) · `tsc --noEmit` 0 · mobile `130/130` (15 files) · `tsc --noEmit` 0 · **mergeado en `main` local, sin push** (`origin/main` 4 commits atrás: Railway y el APK siguen con la versión anterior). Ver §4 (-41), que también deja los dos hallazgos de la revisión de ingesta (MG-124/MG-125).
>
> Anterior (2026-11-26) — **Pendientes: el filtro de vinculados ya no cuenta 237 eventos que sí tienen transacción** ✅ — backend `391/391` (43 files) · `tsc --noEmit` 0 · mobile sin cambios · **en el árbol de trabajo, sin commit ni push** (no se verificó prod: prohibido salir a la red/base en esta tarea). Ver §4 (-34).
>
> Anterior (2026-11-25 noche) — **Pendientes: los headers `x-pending-*` resumen la cola completa, no la página** ✅ — backend `386/386` (43 files) · `tsc --noEmit` 0 · mobile sin cambios · **en el árbol de trabajo, sin commit ni push**. Ver §4 (-33).
>
> Anterior (2026-11-25) — **Gasto manual = `manual` (no "IA 100%") y corregir cierra la revisión (MG-093/094)** ✅ — backend `374/374` (42 files) · mobile `111/111` (13 files) · `tsc --noEmit` 0 en ambos · **mergeado en `main` local, sin push** (`origin/main` 7 commits atrás: Railway y el APK siguen con la versión anterior). Ver §4 (-32).
>
> Anterior (2026-11-24) — **Ingesta sin fecha guarda el día de Chile, no el UTC (MG-087)** ✅ — backend `369/369` (42 files) · mobile `107/107` (13 files) · `tsc --noEmit` 0 en ambos · `dateRange.test.ts` 15/15 con `TZ=UTC`, `America/Santiago` y `Asia/Tokyo` · **mergeado en `main` local, sin push**. Ver §4 (-31).
>
> Anterior (2026-11-14) — **Orquestador automático: MG-001 / MG-003 / MG-004 mergeados a main** ✅ — `185/185` tests (24 files), `tsc --noEmit` 0. El pipeline (hermes brain + opencode coder) propone ideas, las implementa en rama aislada y mergea solo con tests verdes. MG-003 dejó `tsc` roto (`path` readonly en zod) → corregido, y `npx tsc --noEmit` quedó como gate obligatorio del pipeline. Ver §4 (-20).
>
> Anterior (2026-09-04) — **UX ciclo: toggle Ciclo|Mes + nombre del mes en el calendario** ✅ — `171/171` tests (22 files), `tsc --noEmit` 0. `PeriodPager` añade segmented `Ciclo|Mes` (permite volver a la vista mensual con el ciclo activo), `DateRangePicker` header usa `monthLabel(month)` → "Septiembre 2026". Version `0.4.1-finan`. Ver §4 (-19).
> Siguiente: **Cierre verificado OK** — quedó una app que apunta a Railway (`https://misgastos-production-b8c6.up.railway.app`); APK release instalado. **Nuevo (2026-09-04)**: UX del ciclo — toggle `Ciclo|Mes` en `PeriodPager` (volver a vista mensual con ciclo activo) + nombre del mes en el `DateRangePicker`; `171/171`, `tsc` 0, APK release instalado y verificado on-device (`uiautomator`: toggle + label `20 ago — 19 sep 2026` + header `Septiembre 2026`). Pendiente opcional: normalizar a mediodía los `date` de los gastos ya creados por ingesta (ver §4 -16) y evaluar `.limit(100)` si un mes supera 100 movimientos.

> ⚠️ Cambió la arquitectura de navegación: ahora hay un **shell persistente** (mes + balance hero + sub-tabs anidados + FAB global). Detalle abajo en §6.

---

## 1. Qué es este proyecto

**MisGastos** — App chilena de inteligencia financiera personal/familiar.
- Moneda: **CLP**, locale: **es-CL**
- 2 usuarios iniciales, 100% aislados entre sí (ADR-005)
- Basado en un manifest PDF de producto de 25 páginas (fases progresivas)

### Stack
| Capa | Tecnología |
|------|-----------|
| Mobile | Expo SDK 53, React Native 0.79.6, React 19, TypeScript |
| Backend | Node.js + Fastify + tsx (watch) + Node 22 en Railway (prod), Zod para validación |
| DB | Supabase (Postgres + RLS) — **conectada en cloud (proyecto bqnktrfwoxetbirrodmo), modo real activo** |
| AI | Groq API (`qwen/qwen3.8-27b` actual, antes `llama-3.1-70b`) con fallback mock — **Groq real activo** |
| Tests | Vitest — **486/486 passing** (46 files) · mobile `180/180` (21 files) · `mobile: tsc --noEmit` **0 errores** · `tests/ingestion.guard.test.ts` + `tests/agent-financiero.test.ts` + `src/modules/{settings,ranges}` |

### Estado de fases
- ✅ Phase 0: Spec + ADRs 001–007 (`spec/`, `docs/decisions/`)
- ✅ Phase 1: Core CRUD (transacciones, cuentas, presupuestos, balance)
- ✅ Phase 2: Dataset 100 transacciones determinísticas chilenas
- ✅ Phase 3: Ingestión email → RawEvent §12 → Parser determinístico §14
- ✅ Phase 4: AI Agent #1 (Transaction Intelligence)
- ✅ Phase 5: Deduplicación §15
- ✅ Phase 6: Notification Listener Android
- ⏸️ **Phase 7 (iOS build): DEFERIDA por el usuario** — quiere iterar más antes
- ✅ Phase 8: Personal Rules (reglas merchant→categoría) — **completada esta sesión**
- ⬜ Phase 9: Financial Advisor (Agente #2) — pendiente

---

## 2. Entorno Windows del usuario (CRÍTICO)

```powershell
# Paths exactos
JAVA_HOME    = C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot   # JDK 17, NUNCA 25
ANDROID_HOME = C:\Users\pipen\AppData\Local\Android\Sdk
PC IP        = 192.168.1.88   # teléfono accede al backend vía LAN
```

### Comandos clave (siempre con ExecutionPolicy Bypass)
```powershell
# Tests backend
powershell -ExecutionPolicy Bypass -Command "cd backend; npx vitest run"

# Backend dev (auto-reload)
npx tsx --watch src/index.ts     # desde backend/

# Prebuild Android (REGENERAR newArchEnabled después!)
npx expo prebuild --clean --platform android   # desde mobile/
# LUEGO: cambiar newArchEnabled=true → false en mobile/android/gradle.properties

# Build para instalar en teléfono: usar SIEMPRE RELEASE (incrusta el bundle JS).
# Debug NO incrusta bundle → la app buscaría Metro en :8081 y fallaría offline.
.\gradlew.bat assembleRelease     # desde mobile/android/  → app-release.apk

# Instalar en device (USB debugging conectado)
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r mobile\android\app\build\outputs\apk\release\app-release.apk
```

### Gotchas aprendidos a sangre (NO repetir)
1. **`expo-asset` y `expo-constants` deben ser dependencias top-level** en `mobile/package.json`. Si quedan anidadas en `expo/node_modules/`, el generador `ExpoModulesPackageList.java` falla → runtime error `Cannot find native module 'ExpoAsset'`. Fix: `npx expo install expo-asset expo-constants`.
2. **`expo prebuild --clean` regenera `newArchEnabled=true`** cada vez → hay que volver a ponerlo en `false` tras CADA prebuild, sino el build falla con el plugin deshabilitado.
3. **Plugin custom `withNotificationListener` está DESHABILITADO** (`plugins: []` en `mobile/app.json`). Usaba `modifyingApplicationManifest` que sobrescribía atributos `<application>` y rompía autolinking. El NotificationListener se registra manualmente en el AndroidManifest ya parcheado.
4. **PowerShell 5.1**: no soporta `&&`; usar `cmd1; if ($?) { cmd2 }`. Para JSON con caracteres especiales usar `[System.Text.Encoding]::UTF8.GetBytes($body)` como body.
5. **tsx --watch reinicia el proceso al editar archivos** → la memoria de `mockStore` se PIERDE. No confundir con bug: los datos mock desaparecen al recargar.
6. **Tras prebuild --clean verificar `usesCleartextTraffic`**: sin él la app release no puede llamar APIs HTTP LAN ("Network request failed" aunque el navegador del teléfono sí llegue). Fix permanente en app.json + AndroidManifest.
7. **Iconos: usar SIEMPRE `MIcon.tsx`** (texto crudo + fontFamily + fromCodePoint). El componente oficial de @expo/vector-icons trunca codepoints >0xFFFF → glifos invisibles en release sin errores en logcat.
8. **Instalar en device SOLO con assembleRelease** (debug no incrusta bundle JS y exige Metro :8081).
9. **Editar package.json solo con `npm pkg set`** (PowerShell ConvertTo-Json mete BOM y rompe Gradle/Expo).
10. **`expo prebuild --clean` también BORRA assets/código nativo COMMITEADO** además de `newArchEnabled` y `usesCleartextTraffic`: elimina `android/app/src/main/assets/fonts/*.ttf` (MaterialCommunityIcons/Ionicons → TODOS los iconos `MIcon` se ven vacíos), los `.kt` custom (`NotificationListener*.kt`) y su registro en `MainApplication.kt` + el `<service>` en `AndroidManifest.xml`. Tras un `prebuild --clean` hay que restaurar: `git checkout HEAD -- mobile/android/app/src/main/assets/fonts mobile/android/app/src/main/java/com/misgastos/app/NotificationListener.kt .../NotificationListenerModule.kt .../NotificationListenerPackage.kt .../MainApplication.kt AndroidManifest.xml` y luego re-parchear `newArchEnabled=false` + `usesCleartextTraffic`. (Solo correr `prebuild` cuando haya deps nativas nuevas; verificar `git status` antes/después.)

---

## 3. Arquitectura actual

### Modo Mock vs Supabase
**El proyecto corre en MODO MOCK** (no hay Supabase real conectado). Esta sesión introdujo el flag definitivo:

```ts
// backend/src/lib/supabase.ts
export const isMockMode = !process.env.SUPABASE_URL || process.env.SUPABASE_URL === "http://localhost:54321";
```

- `isMockMode === true` → las rutas usan `mockStore` (memoria) DIRECTAMENTE, sin intentar Supabase jamás.
- `isMockMode === false` → Supabase real.
- Los tests mockean el módulo supabase.js con `isMockMode: false` para ejercitar el camino Supabase con mocks de query chains (ver patrón en `backend/tests/phase3.ingestion.test.ts`).

### mockStore (`backend/src/lib/mockStore.ts`)
Store **persistido a disco** (`backend/.mockstore.json`) + memoria:
- `rules[]`, `transactions[]`, `budgets[]`, `rawEvents{}` (para idempotencia), `settings{}` (config ciclo facturación por `user_id`)
- Métodos: list/find/upsert/update/delete/incrementHits + `_persist()` tras cada mutación; `reset()`; loadFromDisk() al arrancar (skip en NODE_ENV=test). `listTransactions` soporta filtro `from`/`to` (además de `month`/`category_id`/`account_id`/`limit`).

### Flujo de ingesta (Guard IA) — `backend/src/modules/ingestion/routes.ts` + `spec/sdd-notification-guard.md`
```
POST /v1/ingestion/email | notification  (source=android_notification para notifs)
  ├─ allowlistHit(sender) → metadata.allowlist_hit (no bloquea, audita)
  ├─ external_id existe? → idempotente
  ├─ parseEmail() §14 (amount con CLP1,250/ $1.300 / $750.000) + normalizeForAI
  ├─ if p.amount==null → solo raw_events (no_amount, sin IA) — no crea tx
  ├─ STEP 1: findRule(parser.merchant) si matchea → rule, skip AI
  ├─ STEP 2: AI classify Guard obligatorio si p.amount!=null y no rule
  │    GroqProvider.ts → is_transaction? false (promo "cupo aprobado 750k") → 200 ignored, transaction:null
  │    si true → amount/merchant/category/transaction_type (none/expense/transfer)
  ├─ STEP 3: findRule(ai.merchant) si is_transaction true y merchant ≠ Desconocido
  ├─ dedup §15 (solo si type!="none") → duplicate?
  └─ insert transaction solo si is_transaction true y type!="none" (pending_ai|pending_review|duplicate)
```

### Provider Guard (`backend/src/ai/providers/GroqProvider.ts` + `AIProvider.ts`)
`AgentOutputSchema` extendido: `is_transaction:boolean`, `transaction_type: expense|income|transfer|none`, `amount: nonnegative` (0 si guard bloquea).
Sin `GROQ_API_KEY` → `mock()`:
- **Guard primero**: si texto contiene `cupo.*aprobado|preaprobado|oferta|simula.*crédito` → `is_transaction=false, type=none, amount=0, reason=promo_cupo_aprobado, confidence 0.95` — evita gasto fantasma `$750.000`.
- Si is_transaction true → extrae merchant KNOWN (Lider/Jumbo/Spotify...) + categorías regex + reglas prioridad
- confidence: 0.88 conocido / 0.5 desconocido; needs_review acorde
Prompt system: `Transaction Intelligence + Guard` con few-shot promo vs compra real, CLP1,250=1250.

### Rutas backend (version 0.4.1-finan, puerto 3000)
| Ruta | Método | Notas mock mode |
|------|--------|-----------------|
| `/v1/rules` | GET/POST | mockStore directo; POST upsert por `(user_id, merchant_normalized)` |
| `/v1/rules/:id` | PATCH/DELETE | mockStore |
| `/v1/transactions` | GET/POST/PATCH/DELETE | PATCH corrige categoría → auto-crea/actualiza regla (aprendizaje UX §19) |
| `/v1/ingestion/email` | POST | flujo completo arriba |
| `/v1/ingestion/notification` | POST | igual con source=android_notification |
| `/v1/settings` | GET/PUT | config ciclo de facturación (`user_settings`: `billing_cycle_day` 1-28, `billing_cycle_enabled` null/false/true) |
| `/health` | GET | `{"status":"ok","version":"0.4.1-finan","phase":"Agente Financiero Finan (promo-hardening)"}` |

> Filtro por rango: `GET /v1/balance|transactions|budgets` aceptan `from`/`to` (ISO `YYYY-MM-DD`, inclusive) como alternativa a `month`. `budgets` prorratea montos por día de solape; `transactions` acepta `limit` (máx 500). Ver `lib/dateRange.ts`.

### Mobile
- `mobile/App.tsx`: **shell persistente** (ver §6) — header global (logo, chip 🤖IA agrandado, cog→Sheet "Más" con Reglas/Config/(dev)Probar/Galería) + **PeriodPager** global (chevrons mueven por mes **o por ciclo 20→20**, botón calendario → DateRangePicker, `×` para volver al default) + hero "Total Gastos" + chip filtro + sub-tabs + FAB `FabMenu` Gasto/Ingreso + `filterCategory`/`period`(month|range)/`subTab`/`secondary` + `AppState` resend cada 30s. Carga `/v1/settings` al abrir (ciclo default si activo, mes si no, `CyclePrompt` si nunca configurado)
- `mobile/src/lib/useShellData.ts`: **fuente única** — en paralelo `/v1/balance` (con `by_category` desde U3), `/v1/transactions`, `/v1/budgets` con query por `month` o `from`/`to` (range); expone `{balance, txs, budgets, cats, byCat, byCategory, loading, reload}` + `fetchSettings`/`saveSettings`. Si `balance.by_category` viene, `byCat` se deriva de ahí con fallback cliente. `Period = {type:"month"} | {type:"range",from,to}`
- `mobile/src/lib/billingCycle.ts`: `currentCycle(day)`, `shiftCycle(range,delta)`, `rangeLabel(range)`, `shiftMonthStable`, `shiftDays`, `rangeMonths` — ciclo 20→20, todo UTC
- `mobile/src/lib/categories.ts`: `Category` con `type`; `mobile/src/lib/supabase.ts` simplificado a solo `API_URL` (cliente Supabase sin uso, se quitó `createClient`)
- `mobile/src/theme/tokens.ts` + `categoryIcons.tsx`: paleta #0C1322/#182238/#223052 + 14 categorías MCI es-CL
- `mobile/src/components/ui/`: `MIcon` (siempre), `BalanceHero`, `AddMoveModal`, `IASheet` (4 prompts locales del mes), `SwipeRow` (Pressable opaco, encuadre corregido), Card, Progress (+ `color` para tinte categoría), CategoryCircle/Tag, Amount (fix `color:string`), MonthPager, EmptyState, StatusBadge es, ListRow (fix `s.day`), Sheet, ScreenHeader, **PeriodPager**, **DateRangePicker** (calendario custom sin deps nativas), **CyclePrompt** (onboarding ciclo)
- `mobile/src/screens/`: **Categorias** (distribución con `byCat` + últimos 5, `Progress` con `catIcon.color`; la fecha de la fila usa `shortDate` → día de pared, igual que Movimientos), **Movimientos** (sub-tab con `SwipeRow` compartido), **Presupuesto** (metas, `CopyPrev`, `deleteBudget`, `editBudget` al tocar, `SwipeRow` con `Pressable`), `IngestionTest` (+ `onReload`), `Config` (+ `Notificaciones` con `simulate`/`resendActive`/`postTestVisible` + `onReload`), `GaleriaUI` sin sonda; `Dashboard`/`BalanceCard`/`BudgetBar`/`demoData`/`dataset100` (mobile) **eliminados** (código muerto)
- `mobile/src/native/allowlist.json` (15 prefijos, fuente única) + `backend/src/modules/ingestion/allowlist.ts` espejo server-side `isAllowlisted()`; `mobile/src/native/NotificationListener.ts` + `android/.../NotificationListener*.kt` sincronizados v2: `cl.android`=Falabella, `com.google.android.gms`=Wallet via GMS (Billetera de Google), `cl.bancochile/bci/santander/bancoestado/scotiabank/itau`, `walletnfcrel`, `mercadopago`, `mach/tenpo` (`DEBUG_SELF` tests, `postTestNotification`, `setApiUrl` en `SharedPreferences`)
- `mobile/.env.local`: `EXPO_PUBLIC_API_URL=https://misgastos-production-b8c6.up.railway.app` (fuera de LAN, Railway Node 22) — `EXPO_PUBLIC_SUPABASE_URL` aún en LAN pero sin uso
- APK **release** INSTALADA (bundle embebido, contiene URL Railway); debug NO se usa

---

## ⚠️ SESIÓN PARALELA — LEER ANTES DE TOCAR NADA

Durante la sesión del 25/08 hubo **OTRA IA/sesión editando este mismo repo simultáneamente** (sincronizado por OneDrive). Evidencia concreta:
- Creó `screens/GalleryUI.tsx` + `theme/icons.tsx` (ya ELIMINADOS tras fusión) y añadió un tab duplicado en App.tsx
- Puso BOM en `package.json` (rompió Gradle)
- A mitad de build insertó experimentos de fuentes en `GaleriaUI.tsx` (tarjeta "A) B) C) D)" — sigue ahí, es inofensiva pero NO es nuestra)
- Sus archivos usaban convención `colors.x` / `type.x` → se agregaron aliases en tokens para compatibilidad

**Reglas mientras exista riesgo de edición paralela:**
1. Antes de editar, verificar `LastWriteTime` del archivo objetivo; si cambió hace minutos, releerlo completo.
2. NUNCA reescribir package.json con `ConvertTo-Json` de PowerShell (mete BOM). Usar `npm pkg set`.
3. Tras cualquier npm install con deps nativas nuevas → `npx expo prebuild --clean --platform android` + re-parche `newArchEnabled=false` + rebuild. (Sin esto: módulos nativos faltan en el APK.)
4. Confirmar con el usuario que la otra sesión está cerrada antes de refactors grandes.

---

## 4. Cambios de la última sesión (lo más reciente primero)

-50. **Config decía "● Conectado" en verde aunque `/health` respondiera `degraded`** — 2026-12-09 — `mobile/src/lib/healthBadge.ts`, `mobile/src/lib/healthBadge.test.ts`, `mobile/src/screens/Config.tsx`:
    - **El defecto.** La Card "Conexión" (`Config.tsx:118-124`) pintaba `Estado: ● Conectado` con `C.positive` **siempre** que el `fetch` devolviera JSON, e imprimía solo `version`/`phase`: no leía `status`, ni `schema.ok`/`schema.missing`, ni `config.missing`. `/health` ya devuelve `status: "ok"|"degraded"` con `schema:{ok,missing,unchecked?}` y `config:{missing,placeholder}` desde MG-084/MG-106. Hoy prod está `ok` (impacto 0), pero el escenario ocurrió: cuando faltaba `transactions.metadata`, `/health` decía `degraded` con `missing:["transactions.metadata"]` y la pantalla seguía verde — es la única superficie de diagnóstico del backend desde el celular.
    - **El fix.** Helper puro `healthBadge(h)` → `{label, tone:'ok'|'degraded'|'unknown', detail}`: sin `h` o sin `status` string → `unknown` ("Verificando..."); `status === "ok"` → "Conectado"/`ok`/sin detalle; cualquier otro status → "Degradado"/`degraded` con los primeros 3 nombres de `schema.missing` → `config.missing` → `config.placeholder` → `schema.unchecked` unidos por `, `. `Config.tsx` usa el label con `C.positive`/`C.negative`/`C.dim` según tone y añade `Detalle: …` en rojo solo si no es null; `version`/`phase`/`Modo` quedan igual.
    - **Por qué `unchecked` también es degradado.** `checkSchema` marca `ok:false` (y `/health` `status:"degraded"`) cuando no pudo verificar una columna: no verificar no es estar sano (pitfall 54). El helper no re-interpreta `ok`, solo obedece `status`.
    - **Verificación.** `cd mobile; npm test` → **22 files / 187 tests** (nuevo `healthBadge.test.ts`, 7 casos: ok; degraded por `schema.missing` con el caso histórico `transactions.metadata`; por `config.placeholder`; por `schema.unchecked`; tope de 3 nombres; objeto vacío → unknown; `null`/`undefined` → unknown). `npx tsc --noEmit` → **0**. Falta device: levantar el backend local en `:3999` con `SUPABASE_SERVICE_ROLE_KEY` inválida y ver "Degradado" en rojo. Sin red, base ni deploy.

-49. **Categorías mostraba un día distinto que Movimientos (5 de 32 filas del mes)** — 2026-12-09 — `mobile/src/screens/Categorias.tsx`, `mobile/src/lib/format.test.ts`:
    - **El defecto.** `Categorias.tsx:178` formateaba `new Date(t.date).toLocaleDateString("es-CL")` (día del TZ del proceso), mientras Movimientos usa `shortDate` → `wallYMD`. Las filas de ingesta son hora de pared `${date}T${time}:00Z`, así que una compra entre 00:00 y 02:59 se dibujaba el día anterior: medido 2026-12-09 sobre `GET /v1/transactions?month=2026-12&limit=500` (32 filas), **5 de 32 (15,6 %)** diferían — 'Easy Las Condes $22.760' y 'Parking Costanera $2.600' (`2026-12-01T01:05:00Z`) salían como 30-11, 'Uber $16.604' como 03-12 y 2× 'Labaliza $2.000' como 08-12. En el histórico son 5 de 403 (1,2 %) porque el formato hora-de-pared empieza en diciembre. Es el resto de MG-059: el fix quedó en `lib/format`, esta pantalla se quedó con el naive.
    - **El fix.** `import { fmtCLP, shortDate }` y solo la expresión de fecha de esa línea pasa a `shortDate(t.date)`. Ni el `.sort` por `new Date(...).getTime()` (ordenar por instante es correcto), ni el resto de la fila cambian.
    - **Verificación.** `cd mobile; npm test` → **21 files / 180 tests** (nuevo caso `shortDate("2026-12-01T01:05:00Z", new Date(2026, 11, 5)) === "01-12"`, el string exacto del productor que antes daba 30-11); `npx tsc --noEmit` → **0**. Falta device: abrir Categorías y ver 'Easy Las Condes' en 01-12, no 30-11. Sin red, base ni deploy.

-48. **Corregir la categoría a mano deja el origen en `manual` (la auditoría ya no miente)** — 2026-12-08 — `backend/src/modules/transactions/routes.ts`, `backend/src/modules/transactions/routes.test.ts`:
    - **El defecto.** `PATCH /v1/transactions/:id` guardaba `category_id`/`status` pero no tocaba `source` ni `metadata.matched_rule`: una tx `source:'ai'` con `confidence:0.92` seguía mostrando "IA 95%" en el chip (`provenanceLabel`) y "Clasificado por tu regla: X" en el detalle (`Movimientos.tsx:336`) aunque el usuario hubiera elegido la categoría.
    - **El fix.** `applyCorrectionAudit()` (`routes.ts:57`, usado por la rama Supabase y la mock) lee `category_id, source, confidence, metadata` de la fila actual; si viene `category_id` y difiere de la actual escribe `source:'manual'`, `confidence:1`, `metadata.classification_before_correction = {source, confidence, matched_rule}` y borra `metadata.matched_rule`, con merge del resto del metadata (`parser_merchant`, `merged_from`, `dedup_key`). No toca `source` si solo se guarda preferencia (`update_rule` sin categoría) ni al restaurar un duplicado.
    - **Verificación.** `cd backend; npx vitest run src/modules/transactions/routes.test.ts` → **36/36** (2 casos nuevos: AI 0.92 + PATCH de categoría → `manual`/1/`matched_rule` null/clasificación previa preservada; PATCH de merchant → `source:'ai'` intacto). Gate completo: **46 files / 486 tests** passed, `tsc --noEmit` 0. Sin red, base ni deploy.

-47. **El modal "Agregar movimiento" mostraba 8 de las 14 categorías** — 2026-12-03 — `mobile/src/components/ui/AddMoveModal.tsx`, `mobile/src/lib/categoryPicker.ts` (+`.test.ts`):
    - **El defecto.** `AddMoveModal.tsx:76` hacía `cats.slice(0, 8)` con los chips en `flexWrap`. `GET /v1/categories` devuelve 14 filas en orden alfabético (medido hoy en prod con `curl`), así que el selector cortaba **Salud, Servicios, Suscripciones, Transferencias, Transporte y Vivienda**: al crear un gasto a mano no se podía asignar la categoría correcta.
    - **El fix.** `pickerCats(cats)` (dedupe por `id` + orden `es-CL` estable) reemplaza el `slice` y los 14 chips van dentro de un `ScrollView` con `maxHeight: 180` y `contentContainerStyle` con el `flexWrap` anterior. No toca el POST, ni el tipo, ni el backend.
    - **Verificación.** `cd mobile; npm test` → **17 files / 150 tests passed** (incluye `categoryPicker.test.ts`, +14 casos); `npx tsc --noEmit` → 0. **Falta la prueba en device**: el modal crece y el `ScrollView` debe cortar en 180 dp sin empujar los botones Cancelar/Guardar fuera de pantalla en 360 dp.

-46. **Config: el ciclo decía "Ciclo actualizado" aunque el PUT fallara** — 2026-12-03 — `mobile/src/screens/Config.tsx`:
    - **El defecto.** `saveCycle` (`Config.tsx:41`) ignoraba el retorno de `saveSettings`, que devuelve `null` ante `!r.ok` o excepción (`lib/useShellData.ts:197-202`). Con la base caída el PUT ya responde **503** (MG-129), pero la pantalla aplicaba igual `cycleDay`/`cycleEnabled` con los valores pedidos, mostraba "Ciclo actualizado" en verde, llamaba `onCycleChange` y el switch quedaba prendido: al reabrir la app volvía al mes y el usuario creía haber perdido la configuración. Medido: 1 de 1 escrituras de settings ignoraba el `null`.
    - **El fix.** Se guardan `prevDay`/`prevEnabled` antes del `await`; si `saved === null` se revierten ambos estados, se muestra **"No se pudo guardar el ciclo"** con `C.negative` (sin `setTimeout`, queda visible) y se retorna antes de `onCycleChange`. En éxito se aplican los valores **normalizados del backend** (`saved.billing_cycle_day`/`billing_cycle_enabled`, no los pedidos), así el Switch y los +/- muestran el estado del backend. `cycleMsg` pasa de `string` a `{text, ok}` (mismo patrón que `cleanMsg`) para elegir color. Backend y cálculo del ciclo (`billingCycle.ts`) intactos.
    - **Verificación.** `cd mobile; npm test` → **17 files / 150 tests passed**; `npx tsc --noEmit` → **0 errores**. Sin runner de componentes en mobile, así que `saveCycle` sigue sin test propio; falta la prueba en device con modo avión (apagar la red → Config → prender el switch: debe salir el error en rojo y el switch volver atrás). Sin red/base/prod.

-45. **La cola de revisión ya cuenta los `pending_review` que cuenta la tarjeta** — 2026-12-02 — `mobile/src/lib/audit.ts`, `mobile/src/lib/audit.test.ts`:
    - **El defecto.** `classificationAudit` sumaba `status === 'pending_review'` a `requierenRevision` desde MG-123 (`audit.ts:70`), pero `reviewQueue` no: un gasto que la ingesta mandó a revisión con `source:'ai'` y confianza 0.95 (caso `payment_processor`) salía en la tarjeta "Revisar" de Categorías y **no** en la cola "Revisar" de Movimientos. Mismo "dos números que se contradicen" de MG-121/123/126.
    - **El fix.** Predicado único `entraEnRevision(tx)` (`audit.ts:44`) — `needsAudit` ∪ confianza baja ∪ `pending_review`, menos `duplicate`/`ignored` y `corrected`/`confirmed` — usado por `requierenRevision` (`audit.ts:86`) y por `reviewQueue()` (`audit.ts:140`). Así no pueden volver a divergir.
    - **Verificación.** `cd mobile; npx vitest run src/lib/audit.test.ts` → **16/16**: caso nuevo `{source:'ai',confidence:0.95,status:'pending_review'}` → tarjeta 1 y cola 1 (antes 1 y 0), control `{...status:'confirmed'}` → 0 y 0; casos `corrected`/`confirmed` y lista vacía intactos. Gate: backend **447/447** (45 files) + `tsc` 0, mobile **136/136** (15 files) + `tsc` 0.
    - **Tanda del 02-12, segunda idea: MG-129 — `/v1/rules` y `/v1/settings` responden 503 si falla la base.** Antes, un error de lectura devolvía `200 []` / `200 null`, así que la pantalla Reglas decía "No hay reglas aún" con 136 reglas existiendo en prod. Ahora `rules/routes.ts`, `settings/routes.ts` (GET y el SELECT del PUT) y el branch no-pendiente de `raw-events` usan `replyDbError`; sin fila sigue siendo `200 null`. 6 archivos, tests: 3 suites con stub `{data:null,error}`. **Ojo:** el cambio es de backend; la pantalla Reglas todavía muestra la lista vacía ante un 503 hasta que se implemente MG-097 (estado de error en `Reglas.tsx`).

-44. **Revisión de API (martes) — dos mediciones, ningún fix propuesto** — 2026-12-01:
    - **`lib/evalClassifier.ts` (161 líneas) + `lib/evalCache.ts` (133 líneas) no tienen consumidor.** El único import es su propio test (`evalClassifier.test.ts:2`, `evalCache.test.ts:15`) y `backend/package.json` no tiene script que los invoque (`dev`, `build`, `start`, `test`, `test:watch`, `setup-supabase`). Decisión de Felipe: son la herramienta con la que se mide la calidad del clasificador → falta el runner (`npm run eval`); si no, son 4 archivos / 294 líneas muertas.
    - **Borde mes/ciclo contra `timestamptz`: medido $0, por eso NO se propone fix.** `transactions.date` es `timestamptz` (001_initial.sql:82) y `/v1/balance`, `/v1/budgets` y `/v1/transactions` filtran con strings `YYYY-MM-DD`, que PostgREST castea a **medianoche UTC**; la app en cambio lee el día con `wallYMD` (hora de pared). El desfase solo alcanza a compras hechas **21:00–23:59 Chile del último día** del mes/ciclo. Medición contra la API real (417 filas, 29-08 → 30-11): ciclo 20-10→19-11 expense **$1.525.170** y ciclo 20-11→19-12 **$651.965**, delta **$0** contra la suma por día local en ambos; 0 filas en el día 19 después de las 21:00. Se reevalúa solo si aparece una compra en esa franja (un fix con offset de -03:00 rompería las filas que guarda `chileWallStamp`).

-43. **Reglas cortas ya aplican a comercios con sucursal (MG-127)** — 2026-12-01 — `backend/src/lib/merchantNorm.ts`, `merchantNorm.test.ts`:
    - **El defecto.** `findBestRuleMatch` hacía `if (rn.length < 6) continue`, así que una regla escrita a mano como `uber` no matcheaba `UBER TRIP       Las Condes    CHL` ni `copec` matcheaba `COPEC 1234 Providencia`: el usuario corregía la categoría, la regla se guardaba y la siguiente compra del mismo comercio volvía a la cola de revisión. Medido en la revisión de hoy: 0 reglas cortas llegan a matchear por esa rama.
    - **El fix.** Las reglas de ≥6 caracteres conservan la rama prefix/includes (sin cambios); las cortas solo matchean si son un **token completo** del merchant normalizado (`norm.split(" ")` → `tokens.includes(rn)`), con el desempate por regla más larga. `santa` vs `santander` sigue devolviendo null (test negativo conservado).
    - **Verificación.** `npx vitest run src/lib/merchantNorm.test.ts` — nuevos casos `uber`/`UBER TRIP` y `copec`/`COPEC 1234`; negativos `<6` no-token intactos. Gate completo en `main`: backend **443/443** (45 files), `tsc` 0; mobile **131/131** (15 files), `tsc` 0.

-42. **Corregir un gasto ya no sigue sumando en "Revisar" (auditoría)** — 2026-12-01 — `mobile/src/lib/audit.ts`, `mobile/src/lib/audit.test.ts`:
    - **El defecto.** `classificationAudit` excluía de `requierenRevision` solo `duplicate`/`ignored` (`audit.ts:25`), mientras `reviewQueue` ya excluía `corrected`/`confirmed` desde MG-094. Medido: 1 `fallback` corregido + 1 pendiente → la tarjeta "Calidad de la clasificación" (`Categorias.tsx`) decía **Revisar 2** y la cola de Movimientos **1**. El usuario corregía el gasto y el número no bajaba: el mismo "número que miente" de MG-121/MG-123.
    - **El fix.** Helper `resueltaPorUsuario()` con el criterio de `reviewQueue` (sin set nuevo) usado por ambas funciones; `requierenRevision` deja fuera `corrected` y `confirmed` además de las terminales. Los buckets ai/rule/fallback/sinClasificar **no cambian** (el reparto histórico sigue igual) y `pending_review` con `source:'ai'` sigue contando.
    - **Verificación.** `cd mobile; npx vitest run src/lib/audit.test.ts` → **15/15**: caso nuevo `{source:'fallback',status:'corrected'}` → `requierenRevision 0`, `reviewQueue` del mismo array 0, buckets cierran; el caso `pending_review` + `ai` sigue verde. Suite mobile completa **15 files / 131 tests**, `npx tsc --noEmit` 0. Sin commit/push.

-41. **Cache de clasificación y auditoría: dos números que mentían (MG-121/MG-123)** — 2026-11-30:
    - **MG-121 — el cache se escribía con una clave que nadie leía.** La lectura usa el merchant del **parser** (`ingestion/routes.ts:163`, "Uber Trip") y la escritura usaba el que devuelve la **IA** (`:250`, "Uber"). Con texto de banco real ("UBER TRIP LAS CONDES CHL") la clave no coincidía nunca, así que el cache casi no acertaba y cada compra repetida volvía a gastar cupo Groq — que es justo el límite que produce los 429 y manda compras a `pending_review`. Ahora se siembran las **dos** claves, `metadata.parser_merchant` guarda la del parser, y al corregir la categoría se borran ambas (`transactions/routes.ts`, ramas real y mock). Test: con "en UBER TRIP LAS CONDES CHL" la 2ª ingesta debe salir `ai_cache` y `classifyMock` llamado **una** vez.
    - **MG-123 — la tarjeta de auditoría no contaba los `pending_review`.** `classificationAudit` calculaba `requierenRevision` solo con `needsAudit`, así que una tx en `pending_review` con `source:'ai'` y confianza 0.95 contaba como IA buena: dos números contradiciéndose sobre los mismos datos. Ahora suma `status === 'pending_review'` y excluye `duplicate`/`ignored` (ya resueltas solas). Los buckets siguen cerrando (`pctIA + reglas + manual + resto = total`).
    - **Verificación.** Gate corrido en `main` al cerrar la tanda: backend **45 archivos / 424 tests** + `tsc` 0, mobile **15 / 130** + `tsc` 0. Mergeado en `main` local; **`origin` queda 4 commits atrás** (sin push): Railway y el APK siguen con el build anterior.
    - **Revisión rotativa de lunes (backend/ingesta): 2 hallazgos medidos, sin mergear.** **MG-124** — las compras por MercadoPago que llegan por Google Wallet pierden el comercio: `parser.ts:116-122` retorna antes de `splitProcessorPrefix`, así que 16 de 16 muestras de Wallet dan `merchant "Merpago Labaliza"` + `processor null` (el formato del banco, 62/62, ya sale bien desde MG-030). En la base: **63 de 416 transacciones** (15%, $319.385) con "Merpago \<comercio\>", **0** con `metadata.processor`, 26 corregidas a mano; y **44 de 135 reglas** guardadas con el nombre del procesador. **MG-125** — de 47 lecturas de Supabase en `backend/src`, **15 (32%)** descartan el `error`; 5 están en `ingestion/routes.ts`, y dos tocan datos: el guard del reproceso (`:704`) puede crear una segunda transacción para el mismo `raw_event` (no hay unique en `transactions.raw_event_id`) y la resolución de categoría (`:329`) deja el gasto **sin categoría** con `source` 'rule'/'ai'.

-40. **"Copiar del ciclo anterior" ya copia al ciclo correcto, y cuentas con whitelist (MG-096/MG-117)** — 2026-11-29:
    - **MG-096 — el botón escribía en el ciclo pasado.** Verificado en el código antes de tocarlo: `Presupuesto.tsx:126` posteaba cada límite copiado con `month: prev.from` (el inicio del ciclo **anterior**), mientras `save()` (L87) usa `range.from` y "Heredar" (L162) usa el endpoint `carry-over`. Resultado: la app decía "N límites importados del ciclo 20 oct — 19 nov", reescribía el ciclo pasado y **la lista del ciclo actual seguía vacía**. Ahora la rama de ciclo usa `POST /v1/budgets/carry-over` con `range.from` (el endpoint ya existía y tiene `carry.test.ts`); la rama mensual quedó igual con `${month}-01`. El comentario en L114 deja escrito por qué.
    - **MG-117 — el último CRUD sin whitelist.** `accounts/routes.ts:35` hacía `update(req.body)` sin zod: un body con `user_id` reasignaba la cuenta a otro usuario, y un `type` o `credit_limit` inválido dejaba el update a medias (con `service_role` no hay RLS que lo frene). Ahora `UpdateAccount` (zod) + `UuidParam` en el `:id`, se descartan los `undefined` para no pisar columnas no enviadas, y `PATCH {}` se resuelve como no-op devolviendo la cuenta. Medido: `mobile/src` no llama a `/v1/accounts` (0 usos), así que era superficie de API, no bug visible.
    - **Verificación.** Backend **45 archivos / 418 tests**, mobile **13 / 116**, `tsc --noEmit` 0 en ambos. MG-096 es UI: falta verlo en device cuando se despliegue.
    - **Sigue abierto (MG-115).** Confirmado contra producción: `SYSTEM_CATEGORIES` (`categories/routes.ts:6`) declara 6 ids fijos `000…001`–`006` y **ninguno existe en la base** (producción tiene UUID aleatorios: `alimentacion` = `04258d5d…`). El comentario del archivo dice "coinciden con migración 001", pero la 001 usa `gen_random_uuid()`. Si se sirve ese fallback y el usuario elige categoría, el `PATCH` choca con FK. Riesgo medio: hay que cambiar el 200 con datos inventados por 503 y hacer que mobile cachee la última lista buena.

-39. **La preferencia de comercio ya no finge guardarse (MG-116)** — 2026-11-29:
    - **El defecto.** `transactions/routes.ts` hacía `await supabase.from("rules").upsert(...)` sin mirar `error` (misma clase que MG-114: supabase-js **no lanza**, resuelve `{data,error}`). Un fallo de RLS/FK/red dejaba la categoría guardada, el toggle "Guardar para este comercio" aplicado, y la próxima ingesta volvía a clasificar con IA — sin rastro de que la regla nunca existió.
    - **El fix.** Se captura `{error: upsertError}`; si falla, la transacción queda guardada igual (no se revierte) y la respuesta es `200` con `rule_saved:false` + `rule_error` + `req.log.warn`. Si funciona, `rule_saved:true`. La rama mock responde la misma forma. En `Movimientos.tsx`, `rule_saved === false` → toast **"No se pudo guardar la preferencia del comercio"** en vez de "Categoría y preferencia guardadas".
    - **Test nuevo.** `transactions/routes.test.ts` (+2 casos, stub de `rules.upsert` que devuelve `{error}`): `rule_saved=false` con error, `rule_saved=true` en el camino feliz.
    - **Gate:** backend **45 archivos / 412 tests**, mobile **13 / 116**, `tsc --noEmit` 0 en ambos. **Mergeado en `main` local, sin push.**

-38. **La auditoría de la ingesta fallaba en silencio (MG-114)** — 2026-11-28:
    - **Cómo apareció.** No por un test, por una línea en el log del gate de MG-112: `raw_events metadata: supabase.from(...).update is not a function`. Venía de un stub de test sin `.update`, pero al abrir el helper apareció el problema real: `writeRawMetadata` hacía `await supabase.from("raw_events").update({ metadata }).eq(...)` **sin desestructurar `error`**, y **supabase-js no lanza**: resuelve con `{data, error}`. El `try/catch` solo cubría el caso en que la llamada tirara, que en producción no pasa nunca.
    - **Por qué importa.** Si el update falla (permiso, red, columna, rate limit), `metadata` queda solo en memoria: se pierden `guard.reason`, `ai_error` y `allowlist_hit`, o sea **la única evidencia de por qué una compra no se clasificó**. Es la misma clase de defecto que el resto de la semana (error descartado → dato que miente), ahora en el camino de auditoría que MG-112 vino a arreglar.
    - **El fix.** `const { error } = await …; if (error) console.error("raw_events metadata:", error.message)`. Se mantiene *best effort* (no tira, no tumba la ingesta) pero deja rastro. El stub de los tests ahora implementa `.update()` y guarda el cambio, así que el caso "sin monto → `ai_error`" verifica de verdad la escritura en vez de pasar sobre un no-op.
    - **Test nuevo:** stub que devuelve `{error:{message:'rls denied'}}` → la ingesta responde igual y el `console.error` queda registrado; y el caso con éxito deja el metadata legible en la lectura posterior.
    - **Gate:** backend **45 archivos / 410 tests**, mobile **13 / 116**, `tsc` 0.

-37. **La compra que desaparecía cuando la IA fallaba, y la causa detrás (MG-112/MG-110)** — 2026-11-28:
    - **El defecto, con caso real.** `9d1b6937`, 21-nov 17:30: "Compraste $2.490 en MERPAGO PRODUCTOSSANC Las Condes CHL…". El `raw_event` existe, la transacción **no**, y el endpoint respondió **200**. Cuando `classify` lanzaba, el `catch` devolvía `transaction: null` sin dejar marca: la compra se perdía en silencio, sin fila, sin motivo y sin forma de saber que existió. El dato ni siquiera dice *por qué* se perdió.
    - **El fix (MG-112).** El `catch` ahora escribe `metadata.ai_error` + `guard.reason='ai_error'` en el `raw_event` y **crea la transacción con lo que el parser sí sabe** (monto, comercio, fecha, tipo) como `status='pending_review'`, `source='fallback'`, `review_reason='ai_error'`. Si el parser no trae monto, mantiene el comportamiento anterior pero deja el `raw_event` marcado para que aparezca con motivo en la cola. El error residual pasa a **sobrecontar** (fila visible y borrable), nunca a perder plata.
    - **La causa (MG-110).** `GroqProvider` no mandaba `reasoning_effort`, y `qwen/qwen3.8-27b` es de razonamiento: el *thinking* se comía los 400 tokens y el JSON volvía truncado → excepción → fallback. Ahora `reasoning_effort:'none'` (modo instruct) y `max_tokens:600`.
    - **Verificación.** `backend/tests/ingestion.ai-error.test.ts` (nuevo, 3 casos): provider que lanza → `pending_review` con el monto del parser y `metadata.review_reason='ai_error'`; sin monto → transacción null pero `raw_event.metadata.ai_error` presente; camino feliz → no se escribe `ai_error`. Gate: backend **45 archivos / 408 tests**, mobile **116**, `tsc` 0.
    - **Corrección de la medición de datos (importante).** La revisión del sábado reportó "64 compras huérfanas, $1.635.597". Recontado con el criterio **monto + ventana de 3 días**: son **48 compras distintas, $659.141**. Los otros 43 eventos son la MISMA compra llegando por dos canales (ej.: "$45.200 en Jumbo" aparece **5 veces** entre el 25 y el 27-ago, entre Santander y "Compra realizada"), y además la cifra original incluía $3.519.888 de pagos de tarjeta, transferencias y devoluciones, que no son gasto. MG-113 quedó corregida: sin esa agrupación, el lote habría creado 43 gastos duplicados por $879.914.
    - **Desbloqueada MG-030 (MercadoPago / MercadoLibre).** Ya hay 12 muestras reales: 11 compras `Compraste $X en MERCADOPAGO  LABALIZA…` / `MERPAGO MERCADOLIBRE…` / `MERPAGO FUSIONMARICAR…` y 1 de MercadoLibre. El parser se queda con el **procesador** como comercio y por eso esas compras caen en revisión como "comercio desconocido" aunque el nombre real está en el texto.

-36. **Presupuesto: un fallo de lectura ya no se disfraza de "sin límites" (eje 20→20 de MG-106)** — 2026-11-28:
    - **El defecto.** `GET /v1/budgets` hacía sus cinco lecturas (`budgets` de ciclo, `transactions` del rango, `budgets` mensuales por tramo, `budgets` y `transactions` del mes) desestructurando solo `{ data }` (`routes.ts:43,61,115,190,193`). Con la base caída o la credencial rechazada, Supabase devolvía `{data:null,error}` y la ruta respondía **200 `[]`**: la pestaña Presupuesto decía "Aún no has definido límites" con los límites existiendo y ofrecía copiar/heredar encima. Misma clase de mentira que MG-106, ahora en el camino de lectura de presupuestos.
    - **El fix.** Nuevo helper `readOr503()` en `backend/src/modules/budgets/routes.ts`: ejecuta la consulta, y si viene `error` responde con `replyDbError(reply, error)` → **503 `{code:'db_unavailable'}`** (y `22P02` sigue siendo 400) devolviendo `undefined` para cortar el handler. Las cinco lecturas del GET lo usan; el resto de la ruta (POST, carry-over, DELETE) no cambió. Mobile no se tocó: `useShellData.ts` ya convierte 503 en `error` sin pisar los datos previos (MG-008/MG-055).
    - **Fuera de alcance (sigue abierto).** MG-091 también incluía `rules` y `settings`, que todavía devuelven 200 vacío ante un fallo de lectura; esta tarea solo cubrió `budgets`.
    - **Verificación.** `backend/src/modules/budgets/routes.test.ts` +2 casos con el stub `db.error`: `?from=2026-10-20&to=2026-11-19` → **503** `{code:'db_unavailable'}` y `?month=2026-11` → **503** (antes 200 `[]`). Gate: backend **404/404** (44 files), `tsc --noEmit` 0. Sin red/base/prod.

-35. **El health que mentía, el gate que podía pasar en vacío y dos hallazgos de auditoría** — 2026-11-27:
    - **MG-106 — `/health` decía `ok` con la base rechazando la credencial.** Reproducido por mí: con `SUPABASE_SERVICE_ROLE_KEY` inválida, `/health` respondía `{"status":"ok","schema":{"ok":true}}` mientras `/v1/budgets`, `/v1/rules` y `/v1/settings` devolvían **200 vacío** (transactions y balance sí daban 503). Dos causas: `supabase.ts:7` sustituía la key ausente por el literal `"service_role_key"` (arranca con credencial falsa en vez de fallar) y `schemaCheck.ts` devolvía `{ok:true}` ante *cualquier* error no-esquema, o sea "no pude verificar" se reportaba como "está bien". Ahora `SchemaCheckResult` tiene `unchecked[]`, `/health` pasa a `status:"degraded"` con la lista, y un `checkEnv()` puro aborta el **arranque en producción** solo si falta `SUPABASE_URL` o la key, o si vale el placeholder. Verificado: con key inválida `/health` → `degraded` + `unchecked: [3 columnas]`; con el placeholder → `config: entorno inválido` y exit 1 sin escuchar.
    - **MG-108 — una key vacía moría por stack trace.** Con `SUPABASE_SERVICE_ROLE_KEY=''` (el caso realista: una variable borrada en Railway) el proceso moría, pero dentro de `createClient()` al importar, mostrando 20 líneas de stack en vez del mensaje del guard. Fix de un carácter (`??` → `||` en `supabase.ts`): ahora imprime `config: entorno inválido → faltan: [SUPABASE_SERVICE_ROLE_KEY]` y sale con 1.
    - **MG-107 — el gate de mobile podía dar verde sin correr un solo test.** `"test": "vitest run --passWithNoTests"`: con un glob roto (mover tests a `test/`, renombrar a `.tsx`) devolvía exit 0 y el pipeline reportaba "tests verdes". Ahora `vitest run` a secas + `vitest.config.ts` con `include` de `.ts` y `.tsx`. Verificado: 13 archivos / 116 tests OK, y `npx vitest run zzz_no_existe` → `No test files found, exiting with code 1`.
    - **MG-103 — la calidad de la clasificación ahora ve reglas y manuales.** La tarjeta de Categorías tenía 3 columnas (`21% Por IA · 1 Sin IA · 1 Revisar`) y los 25 movimientos clasificados por regla no aparecían en ninguna parte. Ahora son 4: `Por IA · Regla · Manual · Revisar`, y cualquier `source` desconocido cae en un bucket en vez de desaparecer. **No verificado en device**: el celular no estaba conectado (`adb devices` vacío) y la fila pasó de 3 a 4 columnas con `numberOfLines={1}`, así que hay que mirar que "Revisar" no se corte.
    - **MG-104 — el cache de clasificación se comparte entre usuarios.** Con un solo usuario no se nota; con login (MG-052) el usuario B heredaría la categoría calculada para A. Ahora `scopedKey(userId, merchant)`. Detalle: el separador `|` lo elimina `normalizeMerchant`, así que la clave real queda `"<uuid> <comercio>"`; funciona por consistencia, pero si algún día el id no es UUID podría colisionar.
    - **MG-105 (aprobada, en cola)** — un gasto cargado a mano que matchea una regla aplica la categoría pero **no guarda `metadata.matched_rule`**: el detalle dice "Manual" y nunca "Clasificado por tu regla". La misma regla produce procedencias distintas según entre por ingesta o a mano.
    - **Deuda confirmada en vivo (MG-091, sigue sin aprobar):** con credencial inválida, `budgets`, `rules` y `settings` responden **200 con lista/objeto vacío** en vez de 503. Si la base falla, Presupuesto dice "no hay límites" y el usuario los vuelve a crear.
    - **Gate:** backend **43 archivos / 392+ tests**, mobile **13 / 116**, `tsc --noEmit` 0 en ambos.
    - **Limpieza:** había un proceso `node` huérfano escuchando en `:3999` (servidor de prueba de la revisión de infra). Se mató.

-34. **Pendientes: el filtro de vinculados fallaba en silencio y contaba 237 eventos ya convertidos** — 2026-11-26:
    - **El defecto (medido en prod el 26-nov, tras desplegar MG-092).** El header decía **645** pendientes cuando la misma definición en SQL daba **408**; de las 500 filas que la API devolvía como pendientes, **237 ya tenían una transacción** apuntando a su `raw_event_id` ("Recibiste una devolución de $3.331 a tu CMR", "Compraste $16.980 en MERPAGO PAPAJOHNS"…). Causa: `linkedRawEventIds()` mandaba `.in("raw_event_id", ids)` con los 500 UUIDs de **una página**, generando una URL de ~18 KB que PostgREST rechaza. El error de Supabase vuelve en `res.error` (no se lanza), el código solo miraba `res.data` y el `try/catch` devolvía un `Set` vacío → filtro desactivado y todo contado como pendiente.
    - **El fix.** Nuevo `loadLinkedIds(userId)` que pagina `transactions.raw_event_id` con `.eq(user_id).not(raw_event_id is null).range()` en páginas de 500 (tope 10.000), se llama **una vez** en `listAllPendingReal` antes del `while` y se reusa; menos queries y sin URL gigante. `linkedRawEventIds(userId, ids)` queda como compatibilidad troceando en lotes de 100. **Ambas LANZAN** con `linkedRawEventIds: <message>` si `error` no es null; `listAllPendingReal` también valida el `error` del listado de `raw_events`. El endpoint `?pending=1` atrapa el fallo y responde **503**, nunca 200 con la cola inflada.
    - **Verificación.** `backend/tests/ingestion.pending.test.ts` ahora tiene 6 casos (3 previos + 3 nuevos): 10 pendientes con 4 transacciones vinculadas → `x-pending-count 6` y las 4 fuera del body; mock que devuelve `{data:null,error}` → **503** sin `x-pending-count`; `linkedRawEventIds` con 250 ids → lotes `[100,100,50]` y 125 vinculados sin perder ninguno. Gate: backend **391/391** (43 files), `tsc --noEmit` 0.
    - **Pendiente humano:** desplegar y comparar `x-pending-count` contra `select count(*) from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id) and coalesce(metadata->'guard'->>'is_transaction','') <> 'false'` (medido: 645 vs 408). No se ejecutó nada contra la base ni prod desde esta sesión.
    - **DESPLEGADO Y VERIFICADO (26-nov, 13:00).** Felipe conectó el celular y pidió desplegar. Se pushearon los 15 commits pendientes (`fc1c05b`) y Railway autodesplegó en ~1 min. Verificación por comportamiento: `abc123 → 400`, uuid válido inexistente → **404**, `x-pending-count` igual con `limit=50/100/500`, `schema:{ok:true,missing:[]}`. Con MG-102 ya arriba: `x-pending-count: 408` = el conteo SQL exacto, y **0 de las 408 filas devueltas tiene transacción** (antes 237 de 500). Los 27 de diferencia entre 408 y los 435 eventos sin transacción son las promos que el guard marcó `is_transaction:false`.
    - **APK recompilado e instalado** (63.845.533 B, TECNO CM7). Verificado en pantalla con captura, no con `uiautomator dump`: un gasto manual muestra el chip **"Manual"** y **no** suma en `Pendientes (N)`; un gasto clasificado por regla muestra en el detalle **"Clasificado por tu regla: Jumbo"** (MG-095). Las dos filas de prueba se borraron y el gasto del ciclo volvió a **$472.657**, igual que antes de las sondas.
    - **Backfill de los gastos manuales viejos (72 filas).** Felipe reportó que "Arreglo Parlante" y "Tottus", cargados a mano anoche, seguían mostrando **"IA 100%"**. Causa: el `default 'ai'` de la columna y el `POST /v1/transactions` que no seteaba `source`; MG-093 arregla las filas **nuevas**, no reescribe las existentes. Identificación inequívoca: un gasto manual **nunca crea `raw_event`**, así que `raw_event_id IS NULL AND source='ai'` = creado a mano. Eran **72 filas** (incluye Sueldo, Arriendo, Kiosko, Uber…), $8.501.216. Se respaldaron los 72 ids en `scratch/backfill-manual-backup.json` y se actualizaron a `source='manual'` dentro de una transacción: 72/72, 0 restantes, total de filas sin cambios (400). Verificado en device: los tres movimientos ahora dicen **Manual**. Nota para el futuro: el par `raw_event_id IS NULL` + `source` es el marcador fiable de "entrada manual", y sirve también para que la dedup no pise esas filas (`sourceRank('manual')=3`).

-33. **Pendientes con la cola completa (MG-092) y un id malformado que ya no finge caída (MG-090)** — 2026-11-25:
    - **El defecto (medición de la tarea en prod).** Con el mismo endpoint y solo cambiando `limit`: `?pending=1` → `x-pending-count: 50`, `x-pending-total: 1.402.502`; `limit=100` → `100`, `1.660.326`; `limit=500` → `483`, `146.418.428`. `enrichPending()` solo veía las filas de la página (`ingestion/routes.ts` armaba los headers con `enriched.summary`), así que MG-083 habría mostrado "50 correos, $1.402.502" cuando la cola real son 483 y $6,3M de movimientos reales. Encima, el nombre `x-pending-total` invitaba a usar la suma con promos.
    - **El fix.** `GET /v1/raw-events?pending=1` ahora lee **toda** la cola pendiente (paginando `mockStore.listRawEvents` en mock y `.range` en modo real, tope 2000) y calcula `enrichPending()` una vez sobre el set completo; el body sigue siendo el slice `limit/offset`. Headers: `x-pending-count` = filas de la cola completa, `x-pending-returned` = filas del body, `x-pending-total` = `summary.total_transactions` (ya NO suma promos), `x-pending-total-con-promos` = la suma vieja con promos. `x-pending-total-transactions` y `x-pending-promos` se mantienen. Ningún consumidor en `mobile/src` (grep `x-pending` = 0).
    - **Verificación.** `backend/tests/ingestion.pending.test.ts` (nuevo, 3 casos): 120 pendientes de $1.000 con `limit=20` → body 20 filas, `x-pending-count 120`, `x-pending-returned 20`, `x-pending-total 120000`; `offset=100` pagina el body sin mover los headers; 2 compras + 1 promo de $500.000 → `x-pending-total 20000` vs `x-pending-total-con-promos 520000`, `x-pending-promos 1`. Gate: backend `386/386` (43 files), `tsc --noEmit` 0.
    - **MG-090 — un id malformado devolvía 503 `db_unavailable`.** Reproducido en prod antes de tocarlo: `GET /v1/transactions/abc123`, `?category_id=abc` y `?account_id=abc` devolvían **503** con el texto crudo de Postgres (`invalid input syntax for type uuid: "abc123"`). La app trata 503 como "no hay conexión" y ofrece reintentar un error del cliente, y de paso se filtraba el mensaje interno. Causa: `queryDates.ts:57-58` declaraba `category_id`/`account_id` como `z.string()` y los `:id` de ruta no se validaban. Ahora `UuidParam = z.string().uuid()` valida los `:id` (transactions GET/PATCH/DELETE, budgets DELETE, rules PATCH/DELETE), los dos query params son `.uuid()`, y `replyDbError()` traduce `22P02` a **400 `{error:"id invalido"}`** dejando el 503 para una base realmente caída. Aserciones nuevas: `abc123 → 400`, uuid inexistente → **404**, `22P02 → 400` (no 503).
    - **Verificación de los merges del cron (no le creí el reporte).** MG-093: `payload.source = "manual"` y `sourceRank()` con manual=3 > rule=2 > ai/ai_cache=1, así que una clasificación humana ya no se sobrescribe al deduplicar. MG-094: el PATCH hace read-merge-write de `metadata` con `review_reason: null` conservando `dedup_key`/`merged_from`, y `audit.ts:78` excluye `corrected` y `confirmed` de la cola. Los dos bien hechos.
    - **Los dos bugs de pantalla siguen sin arreglar a propósito:** MG-096 y MG-097 tocan UI y el gate no ve pantalla (23 `fetch` y 7 `catch` sueltos ya están en MG-072). Se verifican en device antes de mergear.
    - **Estado:** `main` local **12 commits** adelante de `origin/main`; Railway sirve el código de MG-084 y el APK del celular es del 22-nov.

-32. **El gasto manual ya no dice "IA 100%" y corregir cierra la revisión (MG-093/094)** — 2026-11-25:
    - **MG-093 — origen `manual` explícito.** `POST /v1/transactions` no seteaba `source` y la columna tiene `default 'ai'` (003): todo gasto escrito a mano se mostraba como **"IA 100%"**; en modo mock salía `Sin clasificar` y entraba a la pestaña Revisar. Ahora la ruta escribe `source='manual'`, `dedup.sourceRank('manual')=3` (una clasificación humana no se pisa al deduplicar) y mobile agrega `Manual` a `SOURCE_LABELS`, lo saca de `needsAudit` y omite el porcentaje en `provenanceLabel` igual que `rule`.
    - **MG-094 — el motivo de revisión se limpia al corregir.** `PATCH /v1/transactions/:id` cambiaba `status` a `corrected` pero dejaba `metadata.review_reason` y `reviewQueue` no miraba el status: un movimiento ya arreglado seguía sumando en "Revisar (N)" y mostrando el motivo viejo para siempre. Ahora el PATCH hace read-merge-write del jsonb (`review_reason: null`, conserva `dedup_key`/`merged_from`) y `reviewQueue` excluye `corrected` y `confirmed`.
    - **Revisión rotativa de pantallas (miércoles) — 2 hallazgos medidos, sin mergear:** **MG-096** `Presupuesto.tsx:126` postea el presupuesto copiado con `month: prev.from`, así que "Copiar del ciclo anterior" reescribe el ciclo **pasado** y avisa "N límites importados" mientras el ciclo actual sigue vacío (comparar con `save()`, línea 87, que usa `range.from`). **MG-097** `Reglas.tsx:21/24` convierten cualquier fallo de red en lista vacía y la pantalla afirma "No hay reglas aún": con la API caída el usuario cree que perdió sus reglas (ya existe `components/ui/ErrorState.tsx` desde MG-055).
    - **Gate:** backend **42 archivos / 374 tests**, mobile **13 / 111**, `tsc --noEmit` 0 en ambos. Árbol limpio.
    - **Estado:** mergeado en `main` local (`dc8698e`, `eb4bf61`), **sin push** (`push: false`). `origin/main` queda 7 commits atrás y Railway/APK siguen con la versión anterior.

-31. **Ingesta sin fecha: el día guardado ahora es el de Chile (MG-087)** — 2026-11-24:
    - **El defecto.** Cuando el correo/notificación no traía fecha, `ingestion/routes.ts` guardaba `new Date().toISOString()` (instante UTC real) y **todo el backend agrupa por `date.slice(0,10)`**. Una compra a las 22:30 del 19-08 quedaba guardada como **20-08** y saltaba al ciclo siguiente (borde 20→20), mientras la app la mostraba el **19-08** porque `wallYMD` (mobile) sí distingue instante de hora de pared. La base y la pantalla decían días distintos.
    - **El fix.** `chileWallStamp()` en `lib/dateRange.ts` (Intl + `APP_TZ`, nunca `toISOString()` ni `getHours()`) devuelve `YYYY-MM-DDTHH:mm:00Z`, la misma forma de hora de pared que ya reconoce `wallYMD`. Se usa en los 3 caminos de `ingestFromRaw` (fallback del payload, fallback del cache de clasificación y `effectiveDate` de la dedup) y en los 2 fallbacks de fecha de `GroqProvider`.
    - **Medición sobre datos reales (382 filas, jun–nov 2026):** 341 (89%) venían por el fallback con milisegundos y 41 con hora de pared. **64 filas (17%) tienen día Chile ≠ día UTC**: el backend las tiene en el día corrido y la app las muestra bien; **$742.723** de gastos están en el día equivocado. En este corte **0** cruzaban el borde 20→20, así que hoy el daño visible es la inconsistencia día-base/día-pantalla; el fix llega antes del primer caso que sí saltaría de ciclo. El número honesto es ese: previene, no arregla filas viejas (eso requeriría un backfill aparte).
    - **Riesgo de transición declarado:** una notificación duplicada que llegue *después* del deploy, de una compra ingerida *antes* del deploy, dentro de la ventana de dedup (60 min), ya no se reconocería: `sameDay` compara el día y el candidato pasó de 20-08 (UTC) a 19-08 (pared). Ventana angosta, alrededor del deploy.
    - **Gate:** backend **42 archivos / 369 tests**, mobile **13 / 107**, `tsc --noEmit` 0 en ambos. `dateRange.test.ts` 15/15 con `TZ=UTC`, `TZ=America/Santiago` y `TZ=Asia/Tokyo` → el helper no depende del TZ del proceso (el test compara contra literales `2026-08-19T22:30:00Z` y `2026-11-23T23:00:00Z`, no contra la misma función).
    - **Alcance:** el coder tocó `src/ai/providers/GroqProvider.ts`, que no estaba en la lista de archivos de la idea. Es consistente (los 2 fallbacks de fecha del provider tenían el mismo defecto), pero es más de lo pedido.
    - **Estado:** mergeado en `main` local (`31f9175`), **sin push** (`push: false` en el pipeline). Railway y el APK del celular siguen con la versión anterior.

-30. **Pendientes con monto (MG-078/084) y la corrección del número (MG-086) + limpieza de la decisión de estado (MG-085)** — 2026-11-23:
    - **MG-084 — health chequea el esquema al arrancar.** Respuesta directa al incidente de ayer: `GET /health` ahora devuelve `schema: { ok, missing[] }` con 3 verificaciones (`transactions.metadata`, `transactions.dedup_key`, `raw_events.metadata`) que corren **una vez al boot**, nunca bloquean el arranque ni se repiten por request. Si falta una columna, `status: "degraded"` y el nombre exacto en `missing`. No arregla el esquema: avisa.
    - **MG-078 — pendientes enriquecidos en la API.** `GET /v1/raw-events?pending=1` ahora agrega `parsed_amount`, `parsed_merchant` y `parsed_date` a cada fila, más los headers `x-pending-count` y `x-pending-total`. Puro (`pending.ts`), sin tocar la base ni el contrato del array. **Ninguna pantalla cambió**: la UI quedó para MG-083.
    - **El defecto de MG-078, que llegó mergeado.** `summary.total` suma el `parsed_amount` de **todo** evento pendiente, incluidas ofertas de crédito: daba **$154M** cuando las compras reales pendientes son una fracción de eso. Es el mismo patrón de MG-059 —un número que se ve bien y no significa nada— y lo delató la revisión del cron, no un test: el test del coder probaba una promo **sin cifra**, y las promos reales siempre traen cifra.
    - **MG-086 — filtro de promos.** `looksLikeTransaction()` con el **default invertido** respecto del borrador: una fila cuenta como transacción salvo que traiga marcadores (`preaprobad`, `referencial`, `cuotas`, `cae`, `simula`, `aprovecha`…). El borrador exigía que el texto **empezara** con "Compraste", lo que descartaba el formato de Google Wallet (`RedGloba*BREAK CLP 1,300…`) — subcontar plata es peor que sobrecontar, así que el default es `true`. Medido sobre los 421 pendientes reales: el total pasa de **$154.289.641 a $10.530.495**.
    - **Aviso importante sobre ese número:** sigue siendo un **techo, no la verdad**. Los montos más grandes que MG-086 todavía cuenta son promos de vacaciones sin marcador ("Compra tus vacaciones en Travel Usa el cupón…"), **pagos de tarjeta** ("Pagaste $1.108.934 a tu CMR Mastercard" es una transferencia, no un gasto) y una **transferencia recibida** de $250.000 (ingreso). El número honesto solo puede salir del pipeline real —parseo + guard + dedup—, o sea del `dry_run` de **MG-082**. Conclusión operativa: **MG-083 (la Card de Config) no debe usar `parsed_amount` como fuente de verdad**; debe mostrar el plan del dry-run.
    - **MG-085 — la decisión del chip sale de la ruta.** `ingestFromRaw` tenía **371 líneas** (L86-457, 8 salidas tempranas), la precedencia de estado eran **7 ramas if/else inline** y el ternario que resuelve `type` estaba **escrito dos veces idéntico** (L299 para la dedup, L320 para el insert) con **0 tests**. Ahora vive en `ingestion/classify.ts` como `resolveType()` / `resolveStatus()` puros, con **12 casos** de test (7 de precedencia, 5 de tipo). Comportamiento observable idéntico; `grep -c` del ternario duplicado pasó de 2 a 0.
    - **El cron se equivocó en un dato y por eso hay que medir siempre.** Reportó "**0 de 482** pendientes con `metadata.guard`"; la medición real es **25 de 421**. También dijo 482 pendientes cuando son 421. Los merges que reportó sí eran reales (`8cd0d5a`, `303cf42`).
    - **Gate:** backend **42 archivos / 366 tests**, mobile **13 / 107**, `tsc --noEmit` 0 en ambos. Árbol limpio.
    - **Lección:** un resumen agregado (`total`) sobre datos sucios es una mentira con formato de número. Si el dato no viene del mismo camino que crea las transacciones, es una estimación y hay que rotularla como tal.

-29. **Dedup concurrente, clasificación honesta y una columna que faltaba desde 001 (MG-079/080/081)** — 2026-11-22/23:
    - **El incidente primero.** Al desplegar MG-080, **toda la ingesta empezó a devolver 500**: `dedup query: column transactions.metadata does not exist`. `transactions` **nunca tuvo** columna `metadata` (001 no la crea), pero el código la usaba en tres lugares desde hace meses: la ingesta escribe `metadata.review_reason` cuando el comercio es un procesador de pago (MG-013) o cuando la IA cae a fallback (MG-015); `transactions/routes.ts` la lee para exponer `review_reason`; y MG-080 agregó `metadata.merged_from` a la query de dedup. Las dos primeras fallaban en **silencio** —el insert revienta con 500 y la transacción no se crea, o el `review_reason` sale siempre null— y la tercera lo hizo visible porque la lectura es en el camino crítico. **Eso explica dos síntomas viejos**: `review_reason` vacío en el 100% de las filas (MG-076 traducía un campo que nunca llegaba) y parte de los ~$202.136 en compras que no aparecían (las que tenían procesador de pago o fallback de IA). Fix: migración `009_transactions_metadata.sql` (`metadata jsonb not null default '{}'`), aplicada **antes** de que el código nuevo la necesitara; verificado que las 377 filas quedan con objeto vacío y la ingesta vuelve a 201.
    - **Dedup atómica (MG-079).** Caso real del 22-nov 23:27: la compra de $1.300 en RedGloba BREAK entró dos veces desde Wallet y Falabella con **38 ms** de diferencia. La dedup era `leer → comparar → insertar` sin serialización: cada petición leyó antes de que la otra insertara. Ahora `transactions.dedup_key` = `md5(amount|type|merchant_normalizado|YYYY-MM-DD HH:MM)` con **índice único parcial** `(user_id, dedup_key) where dedup_key is not null`; en colisión (23505) se relee el original y se responde `duplicate`. Ventana de 1 minuto, más estricta que los 60 min de la dedup en memoria, así que dos compras legítimas del mismo monto a horas distintas no colisionan. Las filas `duplicate` se insertan con `dedup_key` null para no chocar con su propio original.
    - **Verificación real en producción:** dos POST **simultáneos** del mismo texto (vía regla JUMBO, sin IA) → `1 confirmed + 1 duplicate (duplicate_of apunta al original)`. Ese es exactamente el escenario que falló. Además, texto con regla conocida → `status=confirmed`, `source=rule`, `matched_rule=true`. Las 6 transacciones de prueba se borraron y el gasto del ciclo volvió a $135.746.
    - **Estados honestos (MG-081).** Precedencia nueva en `ingestion/routes.ts`: `duplicate` > `pending_review` (procesador / fallback / needsReview) > `confirmed` (regla, o IA con confianza ≥ 0.85) > `pending_ai` (IA con duda). Antes, **toda** fila clasificada por regla nacía `pending_ai`: la app mostraba "Pendiente IA" en movimientos donde la IA nunca corrió (caso real: `Isidora 2`, regla `isidora santiago`, confianza 1). No toca filas históricas.
    - **Mejor clasificación al deduplicar (MG-080).** Cuando la dedup une dos filas, ahora compara calidad (`rule` > `ai`, y a igual fuente mayor confianza) y **actualiza la superviviente** si la descartada era mejor, guardando `metadata.merged_from`. Caso real: Frida Kahlo $32.620 llegó por Wallet (IA 0.90 → Otros) y por Falabella (IA 0.95 → Compras); sobrevivía la peor. Nunca pisa una fila `corrected`.
    - **Gate:** backend **39 archivos / 337 tests**, mobile **13 archivos / 107 tests**, `tsc --noEmit` 0 en ambos.
    - **Lección operativa:** una idea que cambia el contrato de la base **no puede desplegarse antes de su migración**. El orden es: mergear → aplicar migración → push. Y cuando el código lee una columna opcional en el camino crítico, un schema incompleto no falla en un borde: tumba toda la ingesta.

-28. **Buscar por monto, ritmo del ciclo y cuatro arreglos de layout (MG-066/067/069/070/071)** — 2026-11-21 noche:
    - **Buscar por monto (MG-066).** `filterTxs` ahora indexa también el importe: `46899` encuentra el Jumbo de $46.899 y acepta `12.990` o `12990` igual. La regla es **prefijo de los dígitos**, no "contiene", para que `99` no matchee `$12.990`. Placeholder cambiado a "Buscar comercio o monto". Verificado en device: query `46899` → contador `1 movimientos`.
    - **Ritmo del ciclo (MG-067).** Tercera línea por fila en Presupuesto: `Quedan $343.891 · $11.859/día por 29 días`, con `cyclePace` en módulo puro (`lib/pace.ts`, 10 tests). Excedido → `Excedido en $X` en rojo; ciclo cerrado o futuro → no dibuja nada.
    - **Un solo $/día (MG-069).** MG-067 dejó **dos** cifras por día contradictorias en la misma fila: la estática (`límite ÷ días`, ignora lo gastado) y la real (`(límite−gastado) ÷ días restantes`). `budgetDetailLabel` acepta `{perDay:false}` y la pantalla lo apaga cuando hay línea de ritmo.
    - **Chips de filtro: tres pasadas.** MG-058 agregó el cuarto chip y en 360 dp saltaba solo a una segunda fila (~35 px de lista); MG-070 lo pasó a `ScrollView` horizontal pero el cuarto quedaba cortado en el borde (`Revisa…`); MG-071 lo cerró mostrando el contador **solo con N > 0**.
    - **Tarjeta de auditoría (MG-070).** La tercera columna decía `Por rev…` porque `Por revisar` no entraba en 160 px; ahora dice `Revisar`, igual que el chip.
    - **Nota de método:** `uiautomator dump` devuelve el texto completo aunque esté elipsado (`Por revisar` cuando en pantalla se leía `Por rev…`). La única verificación válida de layout es la captura con `vision_analyze`. Cuarta vez en la semana que un cambio de UI pasa el gate en verde y falla en pantalla: **ningún test ve layout**.
    - **MG-071, en detalle** — `mobile/src/screens/Movimientos.tsx:171`, `mobile/src/screens/Movimientos.tsx:356`:
        - **Problema**: MG-070 dejó los 4 chips en una sola fila, pero en 360 dp el cuarto se cortaba (`Revisa…`) porque los textos llevaban el contador entre paréntesis **también cuando valía 0** (`Pendientes (0)`, `Revisar (0)`), el caso en que el dato no aporta nada.
        - **Fix**: el contador se muestra solo con `N > 0` (`Pendientes` / `Pendientes (N)`, `Revisar` / `Revisar (N)`; `Todas` y `Confirmadas` nunca lo tuvieron) y `filterBtn.paddingHorizontal` baja de 14 a 10. Orden, colores, `activeFilterChip` y la lógica de filtrado no cambian; el `ScrollView horizontal` de MG-070 queda como red de seguridad.
        - **Verificación**: `mobile npm test` **101/101** (12 files), `npx tsc --noEmit` **0**, backend `vitest run` **309/309** (36 files), `gradlew assembleRelease` OK + `adb install -r` Success. On-device (`uiautomator`, 1080 px de ancho): `Todas` `[74..169]`, `Pendientes` `[252..433]`, `Confirmadas` `[515..718]`, `Revisar` `[801..918]` — los 4 completos y sin deslizar. No había movimientos pendientes en el ciclo, así que el formato `(N)` se validó por código: no se sembraron datos porque la app apunta a la Supabase de producción.

-27. **Herencia de presupuestos, parser de Wallet y diagnóstico de lo que no entró (MG-048/062/064/065)** — 2026-11-20:
    - **Un GET que escribía en la base (corregido).** MG-062 hizo que `GET /v1/budgets?from&to` heredara los límites del ciclo anterior cuando lo encontraba vacío. Funcionaba, pero convertía un GET en un WRITE: cada carga de Presupuestos podía insertar filas, los `insert` no revisaban `error`, y **borrar los tres límites los resucitaba** en el siguiente GET (el comentario decía lo contrario). MG-065 lo movió a `POST /v1/budgets/carry-over {from,to}`: el GET volvió a ser solo lectura —comparado con el comportamiento previo a MG-062, que ya estaba probado en producción—, el POST valida con zod, revisa el error de cada insert y devuelve `{created, skipped}`; la app ofrece "Heredar N límites del ciclo anterior" en el estado vacío. `planCarryOver` (función pura, `budgets/carry.ts`) se conserva con sus tests.
    - **Parser de Google Wallet (MG-048), tras un IMPOSSIBLE honesto.** El primer intento fue declarado inviable porque la idea no citaba muestras y el coder solo veía 2 en el repo, contradictorias. Se reescribió el spec con **6 muestras reales de producción** sacadas de `raw_events` (32 eventos de Wallet en total, todos con el mismo formato) y el dato que nadie había visto: **el espacio después de `CLP` es NO SEPARABLE (`\u00a0`)**. La rama va ANTES de `en <comercio>` para no capturar el "en" del texto de la tarjeta, convierte `*` en espacio, title-casea y devuelve `null` si el comercio queda vacío o es solo dígitos. Verificado con sonda contra el parser compilado (`Comercializadora Mundo $1.000`, `Redgloba Break $5.200`, `Beaumont Y Osorio Spa $21.890`) y con controles negativos: Falabella sigue devolviendo `RedGloba BREAK` y un correo de marketing devuelve `null`.
    - **Diagnóstico de lo que no entró (MG-064).** `GET /v1/raw-events?pending=1` lista los eventos sin transacción y `POST /v1/raw-events/:id/reprocess` reintenta (200 con la tx, `{already:true}` si ya existía, 422 con la razón si sigue sin poder). Nace de una medición: cruzando `raw_events` contra `transactions` por monto (±6 h, ±3 h en Wallet) hay **~$202.136 en compras que la app no muestra** — 10 casos verificados a mano, entre ellos `Tottus $77.688` del 10-nov (existe la de `$78.136`, no esa) y 7 compras de Wallet sin transacción (~$24.480). Es una herramienta de diagnóstico, **no arregla la causa**: primero hay que ver por qué fallaron, después tocar el parser/guard.
    - **Ciclo nuevo sin límites, resuelto de otra forma.** El ciclo 20-nov→19-dic arrancó vacío (los tres límites del ciclo anterior: Vivienda $500.000, Alimentación $400.000, Compras $40.000). La herencia NO es automática por abrir la pantalla; pasa por el POST explícito, que es idempotente.
    - **Gate:** backend **36 archivos / 309 tests**, mobile **11 archivos / 81 tests**, `tsc --noEmit` 0 en ambos.

-26. **Fechas, filtro de revisión y cimientos de producción (MG-053/055/058/059/060)** — 2026-11-19:
    - **Una regresión que pasó el gate en verde (MG-059 → revertida).** El objetivo era que un gasto a las 00:30 no se dibujara el día anterior. La premisa era falsa: medido en prod, **115 de 127** filas traen `date` con milisegundos y a <1 s de `created_at`, o sea son **instante UTC real** escrito por `ingestion/routes.ts:331` (`new Date().toISOString()` cuando la notificación no trae fecha). Solo 12 usan `T12:00:00Z` (las escribe la app). MG-059 cortaba el string y **corría el día +1 en 20 de 127** movimientos (compras entre 21:00 y 00:00 Chile) sin arreglar ninguno. El test nuevo congelaba la premisa equivocada (`shortDate("2026-11-19T00:30:00Z") === "19-11"`): verde y erróneo. Revert con `git revert -m 1 2ee1647` → `cea25f8`, 2 minutos, no llegó a origin ni al APK. **Cuarta vez que un fix de TZ pasa en verde estando mal**: la regla es leer quién ESCRIBE el dato antes de tocar el comparador.
    - **El fix correcto (MG-060).** `wallYMD()` en `format.ts` decide por la **forma** del string, no por el TZ del proceso: fecha pelada (`YYYY-MM-DD`) → ese día · `T HH:MM:00Z` sin milisegundos (hora de pared) → el día escrito · con milisegundos u otro offset (instante real) → `Intl.DateTimeFormat('en-CA', {timeZone:'America/Santiago'})`. La lista y la ficha de detalle ahora usan el mismo helper (`fmtWallDate`), así que dicen lo mismo con el mismo formato. Verificado contra los 127 movimientos reales: **0 discrepancias**.
    - **Filtro `Revisar (N)` (MG-058).** Cuarto chip en Movimientos que filtra lo que la IA clasificó con confianza baja. Con los datos del ciclo mostraba `Revisar (5)`, los 5 con comercio `Desconocido`. Riesgo conocido: la fila de filtros pasa a 4 chips y en 360 dp salta a dos líneas (~35 px menos de lista); hay que mirarlo en device.
    - **CI mínimo (MG-053).** `.github/workflows/ci.yml` con dos jobs (backend, mobile), node 22, caché npm: `npm ci` + `npm test` + `npx tsc --noEmit`, en push a main y en PR. Hasta ahora el único gate era la máquina local o el pipeline del orquestador; ya había pasado un push con error de `tsc`.
    - **La app deja de mentir cuando la API falla (MG-055).** `useShellData` distingue error real (`!r.ok` o fetch rechazado) y expone `error`/`errorMessage` sin pisar los datos previos con ceros; `ErrorState` muestra "No se pudieron cargar los datos · Reintentar". Cierra la ironía de MG-008: el backend ya devolvía 503 y el cliente lo tapaba con `.catch(() => null)`.
    - **Bug del orquestador arreglado.** `cmd_implement` hacía `idea["test"]` en vez de `idea.get("test")` (línea 633) y **crasheaba con cualquier idea escrita a mano sin ese campo**. Corregido también `files` con `.get()`. Las ideas de auditoría MG-052…056 ya tienen su campo `test`.
    - **Datos del mock (decisión pendiente):** 49 de 127 movimientos del ciclo llevan `confidence` 0,88/0,5 (firma del mock), todos anteriores al 15-nov 05:37 y **28 de ellos corregidos a mano por Felipe**. Tienen categoría asignada; lo falso es la confianza. No se re-clasificaron: las 28 correcciones son el ground truth del harness de evaluación (MG-014), no datos a sobrescribir.

-25. **Tandas MG-032…MG-051 del orquestador — presupuestos por ciclo, límite 200, dedup por tiempo, hero con Δ% y proyección** — 2026-11-18:
    - **Presupuestos por ciclo (lo más grande).** El schema `budgets(user_id, category_id, amount, period, month date)` era por MES y en ciclo la pestaña era solo lectura: Felipe no podía configurar ni borrar. `period` ya existía (`default 'monthly'`, nada lo leía), así que **no hubo migración**: `period='cycle'` guarda la fecha de **inicio del ciclo** en `month` y se devuelve **sin prorratear** contra el gasto del rango completo (MG-038). En ciclo la app ahora muestra `Configurar`, guarda `{month: range.from, period:'cycle'}` y `Copiar` apunta al ciclo anterior vía `prevRange()`.
    - **Dos bugs propios, encontrados en device.** (a) MG-038 hacía `if (cycleBs.length > 0) return cycleBs`: un presupuesto de ciclo **borraba de la respuesta todos los mensuales** → "solo veo el último". Fix (MG-039): merge cycle + monthly con dedupe por categoría (gana el de ciclo) y campo `period` por fila. (b) En ciclo no se podía borrar: `onPress={() => !rangeActive && editBudget(b)}` + `View` estático en vez de `SwipeRow` → sin swipe, sin sheet. Fix (MG-039): ambas interacciones siempre activas.
    - **Prorrateo engañoso.** Con un presupuesto solo en octubre, el ciclo 20-oct→19-nov mostraba límite $27.097 (12/31 días) contra **gasto de 31 días** → 168 % de sobregiro falso. El fallback ahora cuenta el gasto **solo de los tramos con presupuesto** y devuelve `partial` + `coveredDays`/`totalDays` (MG-038). Y el `$/día` de la etiqueta dividía por los días del ciclo aunque el límite cubriera 12: ahora divide por `coveredDays` vía `budgetDetailLabel()` puro con tests (MG-046).
    - **Límite de movimientos.** `GET /v1/transactions` cortaba en 100 y la app no avisaba: medido con datos reales, sus ciclos tienen **126 / 99 / ~133** movimientos (4,3 tx/día y subiendo), o sea el corte ya mordía. MG-040 agregó `x-transactions-truncated` + banner; MG-043 subió el default a **200** y expone `x-transactions-limit` para que el banner muestre el número real (el texto ya no está hardcodeado). Verificado en prod: `x-transactions-limit: 200` y el ciclo completo de 124 filas sin aviso.
    - **Hero.** MG-041: Δ % vs ciclo anterior (`▼ 19% vs 20 sep – 19 oct 2026`, verde al bajar) con `deltaPct()` puro en `format.ts`. MG-049: proyección al cierre; MG-051 la oculta con `elapsedDays < 3` (con 1-2 días es ruido) y la deja en `numberOfLines={1}`.
    - **Movimientos: layout y ruido.** Tres pasadas para el mismo síntoma — un chip de origen (`IA 88%` / `Regla 100%`) en la fila del nombre truncaba el comercio. Resultado: nombre con ancho completo, badges en la línea meta, `Regla` sin el `100%` redundante, fecha `dd-mm` cuando es el año en curso, y **un solo chip por fila** (estado solo si requiere acción: `pending_review`/`pending_ai`; si requiere acción, se muestra el estado **y se oculta el origen** — MG-045 cerró el caso de las filas con dos chips). Buscador por comercio con `normText()`/`filterTxs()` sin tildes (MG-042).
    - **Dedup con evidencia real (MG-047).** Compra única de $5.200 en RedGloba BREAK entró **dos veces**: Wallet (`com.google.android.apps.walletnfcrel`, "RedGloba*BREAK CLP 5,200… ••6592") y Falabella (`cl.android`, "Compraste $5.200 en RedGloba BREAK… 6592"), 3 segundos de diferencia. `dedup.ts` exigía merchant exacto o contenido mutuo y `"red global"` vs `"redgloba break"` no se contienen. Se agregaron dos capas: **T2** merchant "squasheado" (sin espacios/puntuación, len ≥5) con ventana 15 min y **T3** monto + mismo día + Δt ≤ **90 s** sin mirar merchant. Tests con los fixtures reales + controles negativos (`Uber` vs `Cabify` a 5 min → **no** duplicado). Verificado end-to-end en prod: reingestar la notificación de Wallet devuelve `status: duplicate`.
    - **Pendiente bloqueado.** MG-048 (parser de Google Wallet): `extractMerchant` solo entiende `en <comercio>` y `comercio:`, así que el texto de Wallet deja merchant `null` y **la IA inventa el nombre** ("Red Global"), rompiendo dedup y reglas. Bloqueada a propósito hasta tener 2-3 notificaciones reales de Wallet — no se programa contra formatos inventados.
    - **Gate y despliegue.** `npm test` + `npx tsc --noEmit` en **backend y mobile** (el gate solo-backend deja pasar UI sin verificar). `push` manual tras cada tanda: Railway autodeploya con cada push a `main`. **Mergear no actualiza la app del celu**: hay que `bash mobile/scripts/build-apk.sh release` + `adb install -r`.
    - **Lección transversal.** Casi todos estos bugs pasaron tests verdes porque **ningún test ve layout ni datos reales de producción**: se detectaron mirando el celular (`vision_analyze` sobre la captura, no `uiautomator`, que devuelve el texto completo aunque esté elipsado) y midiendo con la API real. Un test único del camino feliz en un helper de fechas tampoco es cobertura: hacen falta los bordes (cruce de año, febrero, rango de un día).

-24. **La IA nunca había clasificado en producción (429 + Zod) — arreglado** — 2026-11-16:
    - **Síntoma reportado por Felipe**: "cuando no hay regla, la IA deja todo en `otros`". Real: el 100% de las clasificaciones caía al **mock heurístico**, no al LLM.
    - **Prueba**: en la base, 130 tx con `confidence = 0.88` y 11 con `0.5` — son los valores hardcodeados de `mock()` en `GroqProvider.ts`. Ninguna confianza intermedia de LLM. El mock solo conoce 5 listas de regex (`lider|jumbo|santa|unimarc|tottus`, `uber|cabify|copec|shell|metro`, `spotify|netflix|chatgpt…`, `pedidos|rappi|starbucks|domino|restaurant`, `enel|aguas|movistar|vtr|wom|entel|gasco`) y devuelve `otros` para todo lo demás.
    - **Causa 1 (MG-015)**: el request a Groq no mandaba `max_tokens`, así que la API asumía 2048 de salida y devolvía **429 OTPM** (`Limit 1000, Requested 2048`) en toda llamada. El `catch` degradaba al mock en silencio. Fix: `max_tokens: 400`, reintento único ante 429 respetando `retry-after`, y campo **`provider_fallback`** en el output — la ingesta ahora marca `source='fallback'` + `pending_review` en vez de fingir que la IA clasificó.
    - **Causa 2 (MG-016)**: con el 429 resuelto, el JSON del modelo se descartaba en Zod (`date: Expected string, received null`). Fix: `date`, `account_hint`, `installment`, `merchant`, `reason`, `confidence` y `needs_review` toleran null/ausencia con defaults; `transaction_type`, `amount`, `category`, `payment_method`, `direction` e `is_transaction` siguen estrictos.
    - **Verificación**: probe con Groq real → **5/6 aciertos** (Lider Express→alimentacion, Cinemark→entretenimiento, Farmacia Cruz Verde→salud, Uber→transporte, Spotify→suscripciones, todas conf 0.95 sin fallback). En **producción**: ingesta de prueba (`FARMACIA CRUZ VERDE`, sin regla) → `source='ai'`, `category='salud'`, `conf=0.95`, `provider_fallback=null`; transacción de prueba borrada después.
    - **Límite vigente**: el tier permite ~8.000 tokens/min, así que el prompt grande aguanta ~5 clasificaciones por minuto; en ráfagas se verá `source='fallback'` (visible, no silencioso). Siguiente paso natural: cachear por comercio y adelgazar el prompt.

-23. **Categorías: toggle Barras | Dona + contexto de mercado en el orquestador** — 2026-11-15:
    - **MG-010** (`mobile/src/lib/donut.ts`, `components/ui/DonutChart.tsx`, `screens/Categorias.tsx`): nuevo toggle **Barras | Dona** en "Distribución por Categoría" (default sigue en barras). La geometría vive en un módulo puro: `percentParts()` reparte 100 enteros por largest remainder (Hamilton), `arcPath()` genera el arco SVG partiendo el caso degenerado de 360°, y `buildDonutSegments()` ignora valores ≤0/NaN y aplica separación entre segmentos. Los segmentos y la leyenda son tappables y siguen llamando `onSelectCategory` igual que antes. Verificado: 7 categorías reales de prod → 32/27/13/8/6/5/9 = **100 % exacto**, sin NaN, un solo ítem = 360°.
    - **Tests mobile nuevos** (`mobile/src/lib/donut.test.ts`, **6 tests**) con `vitest` — se instaló vitest como devDependency y el script `test` quedó en `vitest run --passWithNoTests`.
    - **Gate del pipeline ampliado**: `test_cmds` ahora corre también `npm test` + `npx tsc --noEmit` en **mobile** (antes solo backend, así que un cambio de UI se mergeaba sin verificación).
    - **Contexto de mercado** (`orquestador.py` + `state/misgastos/mercado.md`): el brain recibe un dossier con Kuanto/SaveMoney/Kane/Not Pato (precios, cómo ingieren movimientos, diferenciadores), los huecos donde MisGastos puede ganar (ciclo 20→20, auditoría de la clasificación IA, trazabilidad correo→transacción, subcategorías) y un anti-patrón explícito de no copiar (mapa de descuentos, conexión bancaria directa, push agresivo).
    - **MG-011** (`mobile/src/lib/distribution.ts` + `Categorias.tsx`): la distribución solo sumaba transacciones **con** categoría, así que el total del gráfico no cuadraba con el hero (verificado en device: $1.269.365 vs $1.294.365 = un gasto sin `category_id` de $25.000, "Intercomunicador" 24-oct). Ahora se agrega un bucket **"Sin categoría"** (clave `__uncategorized__`, color neutro) tanto en barras como en la dona, y los porcentajes se calculan sobre el total completo. El backend no cambia (`/v1/balance` sigue devolviendo solo categorías reales porque `IASheet` y `Presupuesto` dependen de eso). Verificado en device: segmento "Sin categoría 2%" presente y centro de la dona en **$1.294.365** = TOTAL GASTOS.
    - **Verificación**: backend `198/198` (25 files) + `tsc` 0 · mobile `14/14` (2 files: donut + distribution) + `tsc` 0.

-22. **MG-009 / MG-007 / MG-008 — validación de `date`, arreglo de la regresión de dedup y 503 en GETs** — 2026-11-15:
    - **MG-009** (`transactions/routes.ts`, `lib/queryDates.ts`): `POST` y `PATCH /v1/transactions` validan `date` como fecha ISO real con zod (`DateTimeQuery`) → **400** en vez de insertar basura o romper en PostgREST.
    - **MG-007 — corrige una regresión de MG-002.** `ingestion/routes.ts:252` persiste `date` como **hora de pared de APP_TZ etiquetada Z** (`24/08 15:30` → `2026-08-24T15:30:00Z`); mobile hace lo mismo con `T12:00:00Z`. MG-002 le agregó a `dedup.ts` una conversión `Intl` a hora de Santiago, así que 15:30 guardado se leía 11:30 (diff 240 > ventana 60) y **email + notificación del mismo gasto volvían a crear dos transacciones**. Ahora `timeDiffMinutes` compara contra `getUTCHours()/getUTCMinutes()` del valor guardado (hora de pared), sin `Intl`/`APP_TZ`. Convención documentada en el header del archivo. Verificado con sonda: fila real `T15:30:00Z` + candidato `15:32` → duplicado con `APP_TZ` default, `APP_TZ=UTC` y `TZ=Asia/Tokyo`; control negativo `18:05` vs `15:30Z` → no duplicado (sin falsos positivos).
    - **MG-008** (`transactions`, `balance`, `accounts`): los GET descartaban el `error` de Supabase y devolvían `data ?? []`, así que con la DB caída la app mostraba "$0 / sin movimientos" en vez de error. Ahora **503** con `{ error, code: "db_unavailable" }`. `balance/routes.test.ts` nuevo. Pendiente en idea aparte: mismo patrón en `settings`, `rules` y `raw_events`.
    - **Verificación**: `vitest 198/198 (25 files)`, `tsc --noEmit` 0.

-21. **MG-002 / MG-005 / MG-006 (tercera tanda del orquestador)** — 2026-11-14 — `backend/src/modules/ingestion/dedup.ts`, `backend/src/modules/budgets/routes.ts`, `backend/src/modules/balance/routes.ts`, `backend/src/lib/dateRange.ts`:
    - **MG-005** (4/5, bajo): `/v1/budgets` calculaba el fin de mes con `new Date(month).setMonth(+1)` (zona local) → con `TZ=America/Santiago` el 2026-03 cortaba en el 29 y perdía 29/30/31. Ahora usa `monthBounds()`.
    - **MG-002** (4/5, medio): **la deduplicación no funcionaba en Chile**. `timeDiffMinutes` comparaba la hora de pared del correo/notificación contra `getUTCHours()` del timestamptz guardado: la diferencia es siempre 180–240 min, así que la ventana de 60 min nunca matcheaba y email + notificación del mismo gasto creaban dos transacciones. Nuevo `localParts(iso, tz)` con `Intl.DateTimeFormat` y `APP_TZ` (default `America/Santiago`); fixtures actualizados a hora local + caso DST verano (15:30 local 2026-01-10 = 18:30Z).
    - **MG-006** (3/5, medio): `/v1/balance` sin `month`/`from`/`to` sumaba **todo el histórico** pero leía presupuestos del mes en curso (incoherente, `weekly` vacío). Ahora defaultea al mes en curso con `currentMonthLocal()` (reloj local — **no** `toISOString()`, que en Chile devuelve el mes siguiente después de las 21:00 del último día).
    - **Verificación**: `vitest 188/188 (24 files)`, `tsc --noEmit` 0 en cada merge. Prod verificado: `/v1/balance` sin params → `expense 841299`, `weekly` con 2 semanas (antes vacío), igual a `?month=2026-11`.

-20. **Orquestador ideas→código: MG-001 / MG-003 / MG-004 + fix de tipos** — 2026-11-14 — `backend/src/lib/queryDates.ts`, `backend/src/modules/{transactions,balance}/routes.ts`, `backend/src/lib/dateRange.ts`, `mobile/scripts/build-apk.sh`, `.gitignore`:
    - **Pipeline** (`C:\Users\pipen\orchestrator`): brain hermes → ideas con score/risk/effort → coder OpenCode en rama `auto/<id>-<slug>` → `npm test` → merge a `main` solo si verde. Sin push (a propósito).
    - **MG-001** (5/5, bajo): fin de mes en `?month` con helper UTC (`monthBounds`). Antes `new Date('YYYY-MM-01').setMonth(+1)` daba `2026-03-29` y marzo perdía 29/30/31. 10 tests nuevos.
    - **MG-003** (3/5, bajo): `month`/`from`/`to` validados con zod en `queryDates.ts` → **400** con detalle en vez de lista vacía. `from>to` también 400.
    - **MG-004** (5/5, bajo): `PATCH /v1/transactions/:id` con whitelist zod (antes reenviaba el body completo → `user_id` inmutable provocaba `42703` de PostgREST). 7 tests nuevos.
    - **Bug introducido por MG-003 y corregido**: `path: ["to"] as const` → tuple `readonly` no asignable a `ZodCustomIssue.path`; `tsc` fallaba (los tests no lo detectaban). Fix: `path: ["to"]`.
    - **Gate nuevo en el pipeline**: `npx tsc --noEmit` agregado a `test_cmds` — nunca más un merge con tipos roto.
    - **Dev build en el celular** (`mobile/scripts/build-apk.sh dev|release`): `assembleDebug` + `adb install` + `adb reverse` 8081/3000 + Metro con `EXPO_PUBLIC_API_URL=http://localhost:3000`. Ojo OneDrive: el caché de Gradle crea hardlinks a `node_modules/*/android/build` y falla con `Cannot snapshot ...libfbjni.so: not a regular file` → borrar `~/.gradle/caches/8.13/transforms/<hash>` y `expo-modules-core/android/build/intermediates/cxx`, rebuildear (`--no-watch-fs` no lo arregla).
    - **Verificación**: `vitest 185/185 (24 files)`, `tsc --noEmit` 0, `npm run build` OK. En device: balance idéntico a prod (`1.600.000 / 1.260.337 / 339.663`) y `?month=2026-13` → 400 en local.

-19. **UX ciclo: toggle Ciclo|Mes + nombre del mes en el calendario** — 2026-09-04 — `mobile/App.tsx`, `mobile/src/components/ui/{PeriodPager,DateRangePicker}.tsx`, `mobile/src/screens/Presupuesto.tsx`:
    - **Problema**: con el ciclo activo (`billing_cycle_enabled=true`), `defaultPeriod()` era un rango, así que en el ciclo por defecto `isDefault===true` → `showClear=false` → el botón `×` (volver al default) nunca se mostraba; y aunque apareciera (rango custom), `resetToDefault()` volvía al **ciclo**, nunca a la vista mensual. Solo `Config` (toggle ciclo) permitía volver a mes. Además el header del `DateRangePicker` mostraba el mes como número (`"9 2026"`) en vez del nombre.
    - **Fix**: `PeriodPager.tsx` añade segmented control **`Ciclo | Mes`** (solo cuando `cycleEnabled`): `Mes` → `{type:"month", month:currentMonth()}`, `Ciclo` → `{type:"range", ...currentCycle(day)}`. `App.tsx` pasa `cycleEnabled`/`cycleRange` y oculta el `×` (`showClear={!isDefault && !cycleEnabled}`) porque el toggle cubre ambos modos. `DateRangePicker.tsx` usa `monthLabel(month)` de `tokens.ts` (en vez de `${m} ${y}`) → `"Septiembre 2026"`. `Presupuesto.tsx:116` hint corregido a "usa el selector «Mes» arriba para editar".
    - **Verificación**: `vitest 171/171 (22 files)` (sin cambios backend), `tsc --noEmit` 0. `assembleRelease` + `adb install -r` Success. `uiautomator dump`: toggle `CICLO`/`MES` presente, tap `CICLO` → label `20 ago — 19 sep 2026` y balance `$590.559`/`$811.656` (igual al screenshot del usuario), header del calendario `Septiembre 2026` + `Limpiar`/`Aplicar`.
    - **Nota**: el toggle es visible solo si el ciclo está activo; con ciclo inactivo el pager mantiene la etiqueta `mes` y el `×` (reset a mes) funciona como antes. Sin cambios de schema ni de backend.

-18. **Filtro de ciclo de facturación (20→20) + rango de fechas custom** — 2026-09-03 — `backend/src/modules/settings/routes.ts`, `backend/src/lib/dateRange.ts`, `backend/src/modules/balance/routes.ts`, `backend/src/modules/transactions/routes.ts`, `backend/src/modules/budgets/routes.ts`, `backend/src/lib/mockStore.ts`, `backend/src/index.ts`, `mobile/App.tsx`, `mobile/src/lib/useShellData.ts`, `mobile/src/lib/billingCycle.ts`, `mobile/src/components/ui/{PeriodPager,DateRangePicker,CyclePrompt}.tsx`, `mobile/src/screens/{Presupuesto,Config}.tsx`, `supabase/migrations/006_user_settings.sql`:
    - **Problema**: el usuario factura del día 20 de un mes al 20 del siguiente; su "mes" real cruza dos meses calendario y no había manera de ver el balance/movimientos/presupuestos de ese ciclo, ni un rango de fechas arbitrario. El `useShellData` solo aceptaba `month=YYYY-MM` y los budgets están anclados a `YYYY-MM-01`.
    - **Fix backend**: tabla `user_settings` (`billing_cycle_day` 1-28 con check, `billing_cycle_enabled` tri-estado null=nunca preguntado / false=rechazado / true=activo) + RLS, migración `006_user_settings.sql` **aplicada a prod**. Nuevo módulo `settings/routes.ts` (`GET/PUT /v1/settings`, Zod day 1-28). `balance`/`transactions`/`budgets` aceptan `from`/`to` (ISO, inclusive) como alternativa a `month`; `transactions` suma `limit` (máx 500, default 100). `budgets` en modo rango **prorratea** el monto mensual por solape de días (`Σ amount × días_solape/días_mes`) y calcula `spent` real del rango, dedup por categoría, devuelve `range` + `effective`. Helper puro `lib/dateRange.ts` (`monthOverlaps`, `rangeDays`, `shiftMonthStable`, `addDays`, `fmt`). `balance` en rango: `weekly=[]`, `by_category` con `budget` prorrateado, `range:{from,to,days}`. mockStore: `settings{}` persistido + filter `from`/`to` en `listTransactions`.
    - **Fix mobile**: `useShellData(period)` con `Period = {type:"month"} | {type:"range",from,to}` + `fetchSettings`/`saveSettings`. `billingCycle.ts` (`currentCycle(day)`, `shiftCycle`, `rangeLabel`, `shiftMonthStable`, `shiftDays`). `App.tsx`: `PeriodPager` reemplaza a `MonthPager` (chevrons → `shiftCycle` en rango o mes), botón calendario para abrir `DateRangePicker`, `×` para volver al default; carga settings al abrir (default = ciclo si activo, mes si no, `CyclePrompt` si nunca configurado). `DateRangePicker` = calendario custom (Sheet, **sin dependencia nativa** → no requiere prebuild). `Presupuesto` en modo rango = **solo lectura** (límites prorrateados, sin Configurar/editar/copiar). `Config` card "Ciclo de facturación" (toggle + stepper día 1-28) → `PUT /v1/settings`.
    - **Verificación**: `vitest 171/171 (22 files)` — nuevos `lib/dateRange.test.ts` (6), `modules/settings/routes.test.ts` (5), `modules/ranges/routes.test.ts` (3, mock supabase funcional). `tsc --noEmit` 0 errores. `/health` local `0.4.1-finan`. Migración 006 aplicada a Supabase (`user_settings` con RLS ok, registrada en `_migrations`).
    - **Deploy Railway**: push `36ef84f` (+ `4b0291c` idempotencia migración) → autodeploy OK. Health prod `0.4.1-finan`. Verificado prod: `GET /v1/settings` → `null` (ruta nueva) y `GET /v1/balance?from=2026-08-20&to=2026-09-19` → `range:{from:"2026-08-20",to:"2026-09-19",days:31}` con balance correcto.
    - **Nota**: al abrir, `billing_cycle_enabled=true` → default = ciclo actual; `false` → mes calendario (sin prompt); `null` → prompt de onboarding (una vez). El filtro activo es in-memory (se resetea al cerrar la app). Sin cambios de schema AI ni guard.

-17. **Endurecimiento de Finan contra publicidad bancaria (promo-hardening)** — 2026-08-31 — `backend/src/ai/prompts/agente-financiero.ts`, `backend/src/ai/providers/GroqProvider.ts`, `backend/tests/agent-financiero.test.ts`, `backend/tests/ingestion.guard.test.ts`, `backend/src/index.ts` (+ `spec/sdd-financial-promo-hardening.md`):
    - **Problema**: anuncios bancarios como `"¡Despegó Travel Days! … canjea tus Dólares-Premio"` y `"Participa y gana hasta $500.000 …"` se ingerían como **gastos fantasma** (`-$1.000.000` / `-$500.000`). El parser extrae la cifra (`$500.000`→500000) y el prompt anclaba `amount` a `parser_hints` → la IA lo trataba como movimiento real.
    - **Fix prompt** (`agente-financiero.ts`): PASO 1 expande el bloque `is_transaction=false` con la taxonomía **Publicidad / Marketing** (lealtad/canje: `canjea`/`Dólares-Premio`/puntos/millas; sorteo: `participa y gana`/`concurso`/`hasta $X`; oferta: `descuento`/`beneficio`/CTA; informativo). Nuevas **REGLA ANTI-ANCLA** (`parser_hints.amount` es pista, no prueba) y **REGLA DE MONEDA DE LEALTAD** (Dólares-Premio/puntos/millas ≠ CLP). PASO 3 ya no ancla `amount` a `parser_hints` a ciegas. +4 few-shot (Travel Days/Dólares-Premio→false, sorteo $500.000→false, 50% descuento→false, y contraejemplo `"Compraste $120.000 en Travel Viajes"`→expense para no sobre-bloquear "travel").
    - **Fix mock** (`GroqProvider.ts`): `isPromoPattern` replica las señales (`canjea`, `d[oó]lares[ -]?premio`, `travel days`, `ofertas imperdibles`, `sorteo`, `participa y gana`, `hasta $X`, `descuento`, `premio`, `beneficio`, `acumula`, `millas`, `puntos`) **manteniendo** `hasRealConsumptionVerb` para no bloquear compras reales.
    - **Verificación**: `vitest 157/157 (19 files)` (+8 tests), `tsc --noEmit` 0. Version `index.ts:15` → `0.4.1-finan`.
    - **Nota**: sin cambio de schema (`AgentOutputSchema`) ni de `routes.ts`; el guard sigue siendo el único punto de bloqueo (`is_transaction===false`). Pre-guard determinista pre-Groq queda como hardening futuro (ahorro de costo).

-16. **Fix borde de mes en `/v1/transactions` + fecha local en gasto manual + deploy Railway** — 2026-08-31 — `backend/src/modules/transactions/routes.ts:34`, `mobile/src/components/ui/AddMoveModal.tsx:40`, `mobile/App.tsx:39`:
    - **Problema**: el usuario veía un total de gastos ($946.226, luego $1.956.226) mayor que la suma de los movimientos listados. Los gastos del **31/08** (p.ej. el $500.000 en `otros` + un $1.000.000 recién agregado) no aparecían en Movimientos, pero sí sumaban al balance y a la distribución por categoría. No era un límite (solo 45/46 registros/mes): era el **borde de mes**.
    - **Causa**: `GET /v1/transactions` filtraba con `date < "YYYY-MM-31"`. Como la columna `date` es `timestamptz`, `lt "2026-08-31"` = `< 31-08 00:00` → **excluía todo el día 31** (y rompía en meses con <31 días). `/v1/balance` sí usaba el borde correcto (`< 1ro del mes siguiente`) → por eso el total y la distribución sumaban los gastos del 31 y el listado no.
    - **Fix borde de mes**: `transactions/routes.ts:34` calcula el límite exclusivo como el **1er día del mes siguiente** (`new Date(start).setMonth(+1)`), igual que `/v1/balance`. Verificado en prod: antes 41 filas, después 46 (incluye los del 31/08).
    - **Fix zona horaria (latente)**: `AddMoveModal.tsx:40` guardaba `date: new Date().toISOString()` (UTC real). Con Chile a UTC-4, entre 20:00–24:00 el `toISOString()` caía al día siguiente → un "gasto de hoy" se atribuía al mes siguiente. Ahora normaliza a **mediodía UTC del día local** (`${localDate}T12:00:00Z`), igual que la ingesta (`ingestion/routes.ts:251`). `App.tsx:39` además toma el mes inicial con `getFullYear/getMonth` (local) en vez de `toISOString().slice(0,7)` (UTC).
    - **Verificación**: `vitest 149/149 (19 files)`, `tsc --noEmit` 0 errores, `tsc` build backend OK, `/health` local + prod `0.4.0-finan`. APK release reconstruido (hubo que forzar `createBundleReleaseJsAndAssets` + borrar `app-release.apk` por up-to-date de Gradle) + `adb install -r` Success. Commit `1daad0c` → push main → **Railway autodeploy OK**: `https://misgastos-production-b8c6.up.railway.app/v1/transactions?month=2026-08` devuelve 46 con los del 31/08, y el gasto agregado manualmente ("hoy", 31/08) ya se ve.
    - **Nota**: quedó el `.limit(100)` (con 46/mes no se alcanza; evaluar paginación si algún mes supera 100). Pendiente opcional: normalizar a mediodía los `date` de los gastos creados por ingesta con hora real.

-15. **Rename `supermercado`→`alimentacion`** — 2026-08-29:
    - **Objetivo**: renombrar la categoría de supermercado a "Alimentación" manteniendo su iconografía actual (icono `cart`/`ShoppingCart`, verde #4ADE80).
    - **Alcance**: renombrar el slug en TODO el sistema (no solo la etiqueta): `mobile/src/theme/categoryIcons.tsx`, `categoryIconsV2.ts`, `lib/categories.ts`, `GaleriaUI.tsx`, `backend/src/modules/categories/routes.ts`, `modules/ingestion/routes.ts`, `ai/providers/GroqProvider.ts`, `ai/prompts/agente-financiero.ts`, tests (`phase1`, `phase2.*`, `phase3`, `phase4.*`, `phase5`, `ingestion.guard`, `agent-financiero`, `GroqProvider.test`, `budgets/logic.test`), fixtures (`tests/fixtures/{fixtures,dataset100,generate}.ts`) y `supabase/seed_phase2.sql`.
    - **Migración** `supabase/migrations/005_rename_supermercado_to_alimentacion.sql` — ✅ **aplicada a prod** (28/08 vía `npm run setup-supabase`): `update categories set slug='alimentacion', name='Alimentación' where slug='supermercado' and is_system=true and user_id is null`. No remapea transactions/budgets/rules porque referencian `category_id` (UUID) — solo cambian slug+name de la misma fila. Idempotente.
    - **Deploy Railway** — ✅ **completado** (push `eed6c12` → autodeploy). Verificado prod: `/v1/categories` = 14 cats con `alimentacion` (sin `supermercado`); health OK; filtro IA activo (POST `CLP1,250` → `ai.category=otros`, no `ahorro`).
    - **Dependencia**: si ya corriste `004` en prod, `supermercado` es la fila viva; 005 la renombra. Al estar `004` aplicada, `alimentacion` ya no existe → no hay conflicto de `unique(slug,user_id)`.

-14. **14 categorías personales + migración producción + fix FAB** — 2026-08-29:
    - **Objetivo**: adaptar las 14 categorías genéricas a las del Excel personal del usuario (`LUZ/AguaBidones/INTERNET→servicios`, `Diversion/Baile/VACACIONES→entretenimiento`, `Aseo→hogar`, separar `Ahorro` manual de `Transferencias` IA).
    - **14 finales** (slugs = `mobile/src/theme/categoryIcons.tsx:14` y `categoryIconsV2.ts:21`): `vivienda`(#2DD4BF), `servicios`(#FBBF24), `alimentacion`(#4ADE80), `restaurantes`→"Restaurantes y Café"(#FB923C), `transporte`(#60A5FA), `salud`(#F87171, sin Gym), `entretenimiento`→"Diversión"(#E879F9), `compras`(#F472B6), `hogar`→"Hogar y Aseo" `spray-bottle`/`SprayBottle`(#A3E635), `suscripciones`(#C084FC), `deudas`(#FCA5A5), `ahorro` `piggy-bank`/`PiggyBank`(#22D3EE, **income**), `transferencias` `swap-horizontal`/`ArrowsLeftRight`(#38BDF8, **transfer**), `otros`(#94A3B8).
    - **Ahorro vs Transferencias**: `ahorro` es **income manual** (FAB → suma a balance). `transferencias` es **transfer** (IA internal, neutro al balance por ADR-002). `ahorro` se excluye de la lista que recibe la IA (`ingestion/routes.ts` `filter slug!=ahorro` + prompt `agente-financiero.ts` "NUNCA uses ahorro") → queda reservado a manual/regla. Una notif banco→banco entra como `transferencias` y se puede `PATCH` a `ahorro` (crea regla `merchant→ahorro`).
    - **Migración** `supabase/migrations/004_personal_14_categories.sql` (aplicada a prod vía `npm run setup-supabase`): rename `restaurantes`/`entretenimiento`, remap `alimentacion→supermercado` y `educacion→otros` (transactions+budgets+rules), delete `alimentacion`/`educacion`, insert `hogar`(expense) + `ahorro`(income). Verificado: 14 filas `is_system`, 0 huérfanas en transactions/budgets.
    - **Fix FAB/iconos**: un `expo prebuild --clean` de esta sesión borró `MaterialCommunityIcons.ttf`+`Ionicons.ttf` y el módulo nativo `NotificationListener` → iconos vacíos. Restaurado desde git + `gradlew clean` + `assembleRelease` (bundle fresco) + install OK. Ver gotcha 10.
    - **PENDIENTE (Railway)**: el backend en prod aún corre el código viejo. `GET /v1/categories` ya devuelve las 14 nuevas (lee BD), pero falta redeployar `backend/src/ai/prompts/agente-financiero.ts`, `backend/src/modules/ingestion/routes.ts` (filtro ahorro) y `backend/src/modules/categories/routes.ts` (fallback labels) para que la IA no auto-clasifique `ahorro`.

-13. **Movimientos Sheet — edición por fila táctil (SDD)** — 2026-08-28 noche — `spec/sdd-movimientos-sheet.md` + `design-system/misgastos/pages/movimientos.md` aplicados, skill `ui-ux-pro-max`:
   - **Problema**: `Modal` centrado 88% lista plana `Text` sin iconos + `✎` solo en `pending_*`/`confirmed` → `corrected` no re-editable.
   - **Fix** `mobile/src/screens/Movimientos.tsx:1`: `Sheet.tsx:4` inferior (no tapa pantalla) + `Pressable` fila entera (`corrected` incluido, `›` chevron) + `ScrollView` horizontal chips `92w` con `CategoryCircle.tsx:5`/`categoryIconsV2.ts:21` (14 slugs, phosphor) preseleccionado + toggle `Guardar para este comercio` (`savePref` → `PATCH update_rule`) reemplaza `Alert` + `ConfirmBtn` `✓` solo para `isPending`.
   - **DS**: `design-system/misgastos/MASTER.md` (Dark OLED) + `pages/movimientos.md` override tokens `C.bg #0C1322`/`C.primary #38BDF8`, checklist 9 puntos.
   - **Verificación**: `tsc TSC_OK`, `vitest 149 passed`, `gradlew assembleRelease 1m20s` + `adb 140932559G001137 install Success` + `uiautomator dump` Sheet `bounds [0,1076]` + toggle ON/OFF + chip `Alimentación/Compras` + save `Falabella Transferencias→Compras→Alimentación` OK (re-editable).

-12. **Notification Guard + Allowlist v2 + Parser CLP (Guard IA)** — 2026-08-27 tarde — `spec/sdd-notification-guard.md` aplicado:
   - **Problema**: notifs promo `cupo aprobado por $750.000` con monto eran creadas como `expense` fantasma; Wallet `CLP1,250` no parseaba (regex solo `$`) y `Billetera de Google` venía de `com.google.android.gms` no allowlistada → solo Falabella entraba fuera de LAN (validado por usuario, 2 compras Angaroa $1.300).
   - **Parser** `parser.ts:21` soporta `CLP` + `,` miles (`1,250→1250`), `Wallet` amount fix.
   - **Guard IA** `AIProvider.ts:3` `is_transaction`+`none` + `GroqProvider.ts:17` prompt Guard + `mock()` promo `cupo|oferta|preaprobado → is_transaction=false`. `routes.ts:34` pipeline con gate obligatorio: `p.amount==null → no_amount`, `is_transaction==false → 200 ignored (ai_guard, transaction:null)`, AI error no crea gasto. `allowlistHit(sender)` auditado en `raw_events.metadata`.
   - **Allowlist v2**: `mobile/src/native/allowlist.json` (15 entries) + `backend/src/modules/ingestion/allowlist.ts` + sync `NotificationListener.ts:15`/`NotificationListener.kt:36` añade `com.google.android.gms`, `cl.scotiabank/itau/tenpo`.
   - **Tests**: nuevo `backend/tests/ingestion.guard.test.ts` 9 tests (parser CLP, gms, promo guard, Falabella $1.300, no_amount). Vitest **125→134** (18 files). `mobile tsc --noEmit` 0.
   - **Pendiente**: `assembleRelease` + deploy Railway para re-probar Wallet gms en device.

-11. **U1 + U2 completadas y validadas por el usuario** (2026-08-26):
   - **Fix crítico de red**: el `prebuild --clean` borró `usesCleartextTraffic` → la app no podía llamar a `http://192.168.1.88:3000` (Android 9+ bloquea HTTP). Fix: `app.json → android.usesCleartextTraffic: true` + `android:usesCleartextTraffic="true"` en AndroidManifest. **Añadir a gotchas: tras prebuild verificar cleartext.**
   - **Iconos resueltos**: `MIcon.tsx` — componente propio que renderiza glifo como texto con `fontFamily:"MaterialCommunityIcons"` + `String.fromCodePoint(cp)`. El componente oficial `<MaterialCommunityIcons>` trunca codepoints >0xFFFF (`String.fromCharCode`). Migrados: CategoryCircle/Tag, FabMenu, MonthPager, ScreenHeader, EmptyState, Movimientos.
   - **U1**: navegación 4 tabs iconadas (Inicio/Movimientos/Presupuesto/Categorías) en App.tsx; header global (logo+chip 🤖IA+cog); Sheet "Más" con Reglas/Config/(dev)Probar/Galería; pantalla **Config real** (ping /health, versión, modo, toggle modo desarrollador); **Categorías** lista las 14 del sistema.
   - **U2 Inicio**: hero balance (disponible = ingresos−gastos, rojo si <0), **MonthPager** conectado a API `?month=`, **recuento gastos por categoría** (solo categorías con gasto>0, orden desc, barra proporcional al total), **últimos 5 movimientos** (icono categoría + nombre + monto coloreado).
   - **Filtro cruzado Categorías→Movimientos**: tap en categoría de Inicio activa filtro global (`filterCategory` vive en App.tsx); chip aparece **a la izquierda entre balance y recuento** en Inicio y arriba a la izquierda en Movimientos; `×` limpia. El balance NUNCA se filtra (decisión usuario).
   - **CRUD manual completo**: FAB expandible (Gasto/Ingreso — Transferencia deferida) → modal POST /v1/transactions; si no trae categoría y existe regla para ese merchant, se auto-aplica; PATCH acepta `update_rule:false` para corregir sin tocar regla; confirmación didáctica "¿Cambiar preferencia?" cuando ya existe regla distinta; swipe-izquierda borra SIN popup (optimista, tolera 400 de ids demo); fila muestra `Categoría · fecha` (ya no `expense ai`) y merchant en Title Case.
   - **Backend**: prompt Agente#1 mejorado (merchant Title Case sin preposiciones); parser stopwords +on/a/al; POST normaliza merchant Title Case y aplica regla si falta categoría.
   - Regla fantasma `jumbo on` borrada de Supabase. Toast rediseñado (tarjeta surface + borde). 125/125 tests.

-10. **Migración completa a MaterialCommunityIcons** (estado: instalado, PENDIENTE confirmación visual del usuario):
   - Síntoma persistente: glifos Ionicons invisibles en release aunque `Font.isLoaded('Ionicons')===true`. MaterialCommunityIcons SÍ renderiza (el robot 🤖 se veía).
   - Causa: desalineación TTF↔glyphmap del set Ionicons vendido en @expo/vector-icons@14.1.0 en este setup. NO es problema de carga (probe lo descartó).
   - FIX: todo el sistema usa MaterialCommunityIcons. Archivos migrados: `theme/categoryIcons.tsx` (14 categorías, nombres verificados contra glyphmap JSON), `components/ui/{CategoryCircle,EmptyState,FabMenu,MonthPager,ScreenHeader}`. Props renombrados: settings-outline→cog, receipt-outline→receipt, chevron-back/forward→chevron-left/right.
   - La sonda `probe:` sigue al tope de GaleriaUI (línea ámbar monospace) — QUITAR en U1.
   - **Verificación**: uiautomator dump lee TEXTO pero no glifos → la confirmación final de que los iconos se ven solo la puede dar el usuario mirando el teléfono.

-9. **CAUSA RAÍZ de iconos invisibles resuelta + prebuild obligatorio**:
   - Sonda de diagnóstico en GaleriaUI (texto ámbar "probe: ..." al tope) leyó vía `uiautomator dump`: `ExpoAsset.downloadAsync rejected → Module 'expo.modules.interfaces.filesystem.AppDirectories' not found` → el android/ generado por prebuild VIEJO no tenía los módulos nativos nuevos (expo-font/expo-asset/expo-file-system añadidos después).
   - **FIX definitivo**: `npx expo prebuild --clean --platform android` + re-parche `newArchEnabled=false` + copia manual de Ionicons.ttf/MaterialCommunityIcons.ttf a `android/app/src/main/assets/fonts/` + assembleRelease.
   - **REGLA DE ORO**: cada vez que se agregue/actualice un paquete con parte nativa → `expo prebuild --clean` + re-parche newArch. Añadido mentalmente al pipeline.
   - La sonda probe queda en la galería (línea ámbar) hasta U1; ahora dice "already loaded".
   - Pendiente del usuario: confirmar visualmente glifos, flechas blancas, FAB nuevo, chip 🤖.

-8. **U0 feedback ronda 1 — fixes visuales**:
   - **BUG raíz**: iconos Ionicons no renderizaban en release. PRIMER intento (useFonts gate) COLGÓ el arranque 3min en release → REVERTIDO: NO bloquear el launch por fuentes; el override de expo-font ya arregla la carga nativa de vector-icons. Verificar iconos vía logcat (ausencia de "Unrecognized font family"). Ruta TTF correcta en v14 si algún día se necesita precargar: `build/vendor/react-native-vector-icons/Fonts/` (mayúscula).
   - Paleta aclarada según gusto usuario: bg #0C1322, surface #182238, surfaceAlt #223052, border opacidad 0.16.
   - MonthPager: chevrons blancos (C.text) 20px, área táctil mayor.
   - Progress: prop opcional `slug` → icono de categoría al final + % numérico.
   - FabMenu rediseñado: FAB 62px, animación spring, "+" rota 135° al abrir, mini-FABs sólidos 48px con icono oscuro, labels pill 15px w700, backdrop más profundo, glow azul.
   - AiChip/HeaderChip ahora usan MaterialCommunityIcons `robot-happy` 🤖 con borde tintado.
   - GaleriaUI: demos de barras ahora con slug+gastado/total es-CL; sheet titulada "🤖 Asistente IA".
   - Verificado: sin crashes ni errores de fuente en logcat tras scrollear galería completa.

-7. **Unificación de implementaciones duplicadas** (post-conflicto OneDrive):
   - Fusionado lo mejor de `theme/icons.tsx` (sesión paralela) en `theme/categoryIcons.tsx`: labels es-CL por categoría + glifos Ionicons 7 correctos (ellipsis-horizontal, car-sport, flash, bag-handle) + helper con fallback.
   - ELIMINADOS: `src/screens/GalleryUI.tsx`, `src/theme/icons.tsx`, tab duplicado en App.tsx.
   - Queda UNA sola galería (tab "UI U0" → se moverá a Config en U1) y UN solo sistema de iconos/tokens.
   - Componentes `ui/` quedaron como superconjunto (aceptan props de ambas convenciones: showSign/signed, month/value, cta/ctaLabel, HeaderChip/AiChip, actions/onSelect).
   - Verificado: build + install + launch sin crashes.

-6. **Fix crash al abrir (release build) — 3 causas encadenadas**:
   1. **expo-font duplicado**: `@expo/vector-icons@14.1.0` arrastraba expo-font@57 (SDK54) junto al 13.3.2 del SDK53 → NoSuchMethodError nativo. Fix: `"overrides": {"expo-font": "~13.3.2"}` en mobile/package.json.
   2. **BOM en package.json**: una edición con PowerShell dejó BOM UTF-8; el lector JSON de Expo (@expo/json-file vía resolveAppEntry) falla con EJSONPARSE durante configuración de Gradle ("Cannot convert '' to File"). Fix: reescribir sin BOM. LECCIÓN: editar package.json solo con herramientas que no metan BOM.
   3. **Archivos de sesión paralela** (GalleryUI.tsx, theme/icons.tsx, tab extra en App.tsx, aparecieron por OneDrive): esperaban API distinta (`colors`/`type`, `textDim`, `HeaderChip`, MonthPager `value=`, Amount `showSign`, FabMenu `onSelect`). Fix: componentes hechos superconjunto compatibles con ambas APIs (aliases en tokens, props opcionales). NO borrar archivos del otro set sin coordinar.
   - Builds de instalación en device: **SIEMPRE assembleRelease** (debug no incrusta bundle JS y exige Metro :8081).
   - Verificado: app lanza sin FATAL EXCEPTION, MainActivity en foco.
   - ⚠️ ATENCIÓN: parece haber OTRA sesión/IA editando este repo vía OneDrive simultáneamente. Coordinar o cerrar para evitar conflicts.

-5. **UI Redesign U0 COMPLETADA — design system** (plan completo en `spec/ui-redesign-plan.md`):
   - Decisiones usuario: "Probar" tras modo dev en Config · fuentes nativas · gráfico barras primero.
   - `src/theme/tokens.ts` (paleta navy #070D1A/#111A2D, primary #38BDF8, estados ok/warn/over, helpers mes es-CL).
   - `src/theme/categoryIcons.tsx` (slug→icono Ionicons+tinte, 14 categorías).
   - Componentes base en `src/components/ui/`: Card+SectionHeader, Progress, CategoryCircle/Tag, Amount, MonthPager, EmptyState, StatusBadge (español), ListRow/RowText/DayHeader, FabMenu expandible, Sheet, ScreenHeader/Logo/AiChip.
   - `src/screens/GaleriaUI.tsx` con datos fake + tab temporal "UI U0" en App.tsx (se reubica a Config en U1).
   - Instalado `@expo/vector-icons@14.1.0` (sin deps nativas nuevas → no hizo falta prebuild).
   - Backend intacto: 125/125 tests. APK instalado. Checkpoint U0 pendiente de validación del usuario.

-4. **✅ MODO REAL ACTIVADO: Supabase cloud + Groq conectados y verificados**:
   - `.env` con credenciales reales → `isMockMode=false` globalmente.
   - Usuario demo en auth.users: `demo@misgastos.cl` / `Demo1234!`, id en `.env` como `DEFAULT_DEV_USER_ID`.
   - Migración nueva `003_add_transactions_source.sql`: columna `source text default 'ai'` (el schema 001 no la tenía; el mock la toleraba, Postgres no).
   - Fix migración 001: `enable extension` → `create extension` (nunca se había corrido contra Postgres).
   - setup-supabase.mjs: migraciones en transacción; fix chequeo HTTP 200 (Supabase Admin API devuelve 200 no 201).
   - **Ingestion routes reescritas sin trySupabase**: llamadas directas a Supabase con errores visibles (500 con mensaje). El patrón trySupabase ocultaba fallos de insert fingiendo éxito con objetos mock.
   - Parser: stopwords ampliadas ("por","para","del"...) → merchant ya no arrastra "por" ("Netflix por" → "Netflix").
   - Tests: mocks genéricos encadenables en phase5; store con tabla rules en phase3; patrón `.limit(1)` en vez de `.maybeSingle()` (compatibilidad mocks). 125/125.
   - E2E verificado contra DB real: regla netflix→entretenimiento aplica (source=rule, skip AI), Groq real clasifica Jumbo $45.200 con payment_method credit_card (conf 0.88), ambas tx persistidas con UUIDs/FKs reales, balance desde Supabase = 57.190.
   - Datos mock anteriores NO se migraron (categorías tienen otros UUIDs) — inicio limpio.
   - Pendiente menor: ruta /v1/accounts sigue sin modo mock (irrelevante con Supabase real activo).

-3. **Infra preparada para Supabase real + Groq** (esperando credenciales del usuario):
   - `backend/.env` creado con estructura completa (todo comentado → sigue en MOCK hasta llenar).
   - `index.ts` ahora hace `import "dotenv/config"` (tsx no carga .env solo).
   - `getUserId()` fallback a `process.env.DEFAULT_DEV_USER_ID` (necesario porque FKs apuntan a auth.users).
   - `npm i dotenv pg @types/pg`; script único `npm run setup-supabase`: aplica migraciones en orden (control vía tabla `_migrations`) + crea usuario demo@misgastos.cl vía Admin API e imprime el UUID para `.env`.
   - **OJO al activar Supabase**: se pierden datos del mock (categorías reales tienen UUIDs distintos); empezar limpio.
   - Creado `spec/ui-backlog.md` con ideas UI del usuario priorizadas (balance principal, gráfico categorías barra/circular elegible, presupuestos % con iconos).

-2. **Fix balance $0 en Inicio + Presupuesto vacío**:
   - **Causa**: `/v1/balance` y `/v1/budgets` nunca se migraron a modo mock (consultaban Supabase inexistente → devolvían vacío). Últimas rutas sin migrar: también `accounts` (sin impacto UI aún).
   - **Fix**: ambas rutas con `isMockMode` + `mockStore`; además ahora **excluyen transacciones `duplicate` e `ignored`** de balance/spent (§15) tanto en mock como en camino Supabase (filtro en JS, sin `.neq` para compatibilidad con mocks de tests).
   - mockStore: agregado `budgets[]` persistente (listBudgets/upsertBudget/deleteBudget).
   - Sembrado presupuesto global agosto 2026: $500.000 (spent real de pruebas ~$339.040 → 68%).
   - Sin cambios mobile → NO requirió rebuild APK.
   - Verificado curl: balance expense=339040, budgets pct=68%.

-1. **Fix pruebas B1-B3 fallando** (userId mismatch + UI sin campos):
   - **Causa raíz**: `IngestionTest.tsx` enviaba header `x-user-id: "demo"` pero Reglas/Movimientos no envían header (fallback `00000000-...`). Las reglas creadas en la app quedaban bajo `0000...` y la ingesta las buscaba bajo `demo` → nunca matcheaban → todo caía a AI. Además Movimientos no mostraba las transacciones de Probar por el mismo motivo.
   - **Fix**: removido el header de IngestionTest — ahora TODAS las pantallas usan el mismo usuario por defecto.
   - **Fix B1**: IngestionTest ahora renderiza banner prominente `classification_source` (📏 REGLA verde vs 🤖 AI azul) + `matched_rule` JSON. Antes esos campos del backend nunca se mostraban.
   - **Fix D1**: Movimientos solo usa demoTransactions si NO hay conexión (catch); con backend respondiendo `[]` muestra estado vacío real.
   - **Fix volatilidad**: mockStore persiste a `backend/.mockstore.json` (write-through en cada mutación, load al arrancar; skip en NODE_ENV=test). Los datos demo sobreviven reinicios de tsx --watch y del PC. Verificado matando el proceso: reglas sobrevivieron.
   - Reglas re-sembradas y persistentes: uber→transporte, lider→supermercado, spotify→suscripciones (hits uber=1, spotify=1 tras emails de verificación).
   - APK recompilado e instalado.

0. **Fix "el botón Nueva Regla no guarda"** (reportado por usuario, causa raíz encontrada):
   - **Causa**: `Reglas.tsx`/`Movimientos.tsx` mandaban slugs (`"supermercado"`) como `category_id`, el backend Zod exige UUID → 400 → los `catch {}` vacíos tragaban el error silenciosamente.
   - **Fix backend**: `GET /v1/categories` ahora tiene fallback mock con 6 categorías sistema y UUIDs estables `00000000-0000-0000-0000-00000000000X` (`backend/src/modules/categories/routes.ts`, constante exportada `SYSTEM_CATEGORIES`).
   - **Fix mobile**: nuevo módulo compartido `mobile/src/lib/categories.ts` (`fetchCategories()` con fallback offline a los MISMOS UUIDs). Ambas pantallas cargan categorías desde ahí.
   - `Reglas.tsx`: TextInput REAL para merchant libre (antes solo chips), chequeo `res.ok` + Alert con detalle del error del backend.
   - `Movimientos.tsx`: modal categorías usa categorías cargadas; errores visibles vía toast.
   - Reglas sembradas desde código para testing: `uber→transporte`, `lider→supermercado` (hits 0; uber ya consumida una vez por email de prueba → hits 1).
   - Verificación E2E curl: categories→create rule→email aplica regla (`source:"rule"`)→slug inválido da 400 correctamente.
   - APK recompilado e instalado en device.

1. **Fix raíz "las reglas no se guardan"**: reemplazado el patrón `trySupabase(promise, fallback)` (que evaluaba fallbacks eager y fallaba silencioso) por branching explícito con `isMockMode`.
2. **Reglas post-AI** (STEP 3): el caso reportado por el usuario era email tipo *"Tu suscripción Spotify se renovó $7.490"* sin patrón `en <merchant>` → parser devolvía merchant=null → regla nunca chequeada. Ahora si la IA extrae "Spotify", se busca regla y se aplica.
3. **Mock extrae merchants del texto** (lista KNOWN) en vez de depender solo de parser_hints.
4. **Dedup date fallback**: emails sin fecha usaban candidate.date=null → `sameDay()` siempre false → duplicados pasaban. Ahora fallback a hoy.
5. **Bug transferencia**: type estaba hardcodeado `"expense"` tras refactor → restaurado `ai?.transaction_type ?? (p.operation==="transfer" ? "transfer" : "expense")`.
6. **Tests**: todos los `vi.mock("../src/lib/supabase.js")` ahora exportan también `isMockMode: false` (6 archivos). Sin eso, las rutas tomaban camino mock y los mocks de Supabase nunca se ejercitaban → 19 tests fallaban.
7. **Verificación E2E con curl** (todo funcionando):
   - Crear regla spotify → suscripciones ✅
   - Email sin patrón "en Spotify" → `classification_source:"rule"`, `matched_rule:{...}`, hits:1 ✅
   - Reenvío → `dedup.is_duplicate:true` ✅
   - `GET /v1/transactions` lista la tx con `source:"rule"` ✅

---

## 5. Limitaciones conocidas (no bugs)

- **mockStore es volátil**: reiniciar backend borra reglas/transacciones. Para demo persistente real → configurar Supabase (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) y correr migraciones `supabase/migrations/001_initial.sql` y `002_phase1_fixes.sql`.
- **GROQ_API_KEY no configurada**: clasificación es heurística mock. Al configurarla, el flujo real usa llama-3.1-70b con structured outputs + validación Zod estricta.
- **Duplicados sí se insertan** con status="duplicate" (por diseño §15: auditoría). Los cálculos de balance deben excluirlos — verificar que así sea al conectar Supabase.
- **getUserId** cae a `"00000000-0000-0000-0000-000000000000"` sin header `x-user-id` — consistente entre app y curl, pero TODO: JWT real en prod (ADR seguridad).
- Phase 7 iOS deferida; el usuario decidió seguir iterando features antes.

---

## 6. Estado del plan UI y próximos pasos

> DECISIÓN DE SCOPE del usuario (2026-08-25): Phase 9 (Advisor) e iOS se difieren
> a versión posterior. Plan detallado con checkpoints: `spec/ui-redesign-plan.md`.

### Filtro de ciclo de facturación (20→20) — ✅ implementado (web/back, 2026-09-03)
- **Backend**: `user_settings` (migración 006, RLS) + `GET/PUT /v1/settings`; `balance`/`transactions`/`budgets` con `from`/`to`; **presupuestos prorrateados por días** en rango (dedup por categoría, `spent` real). Helper `lib/dateRange.ts`.
- **Mobile**: `PeriodPager` (chevrons → `shiftCycle` 20→20 o mes), `DateRangePicker` (calendario custom, sin deps nativas → sin prebuild), `CyclePrompt` (prompt al primer uso "¿tu ciclo de facturación?"), `Presupuesto` solo lectura en rango, `Config` card ciclo. Default: ciclo activo → ciclo actual; inactivo → mes; nunca configurado → prompt una vez.
- **Verificación**: `171/171` (22 files), `tsc` 0. Migración 006 aplicada a Supabase + **push → Railway autodeploy OK** (health prod `0.4.1-finan`, `/v1/settings` + `from`/`to` verificados en prod).
- **UX (2026-09-04)**: `PeriodPager` añade segmented **`Ciclo|Mes`** para volver a la vista mensual con el ciclo activo + `DateRangePicker` header muestra el nombre del mes (`Septiembre 2026`). Verificado on-device (APK release, `uiautomator`). Ver §4 (-19).
- **Escritura honesta (2026-12-03)**: el card `Config` ya no afirma "Ciclo actualizado" si el PUT falla — revierte al último estado del backend y muestra el error en rojo. Ver §4 (-46).

### U0 — Design System ✅ 100%
- Tokens, paleta, 11 componentes ui, GaleriaUI — verificado on-device (iconos MCI, chevrons, FAB, chip IA)
- Feedback ronda 1 cerrado: MonthPager centrado · Progress sin % superpuesto (solo barra+icono) · FabMenu premium · chip IA robot-happy

### U1 — Navegación + Header + Config real ✅ 100%
- 4 tabs iconadas (Inicio/Movimientos/Presupuesto/Categorías) + header global + Sheet ⚙ (Reglas, Config, Probar/Galería tras devMode)
- Config real con /health, botón Limpiar base, Categorías fix slug→icono, Movimientos swipe-borrar sin popup + FAB Gasto/Ingreso, categoría en fila como `Supermercado · 22/08`
- ⚠️ NOTA: esta 4-tabs fue REEMPLAZADA en U5 por el shell persistente (ver §6 abajo)

### U2 — Inicio ✅ 100% (absorbida en el shell)
- Hero balance, MonthPager funcional, recuento por categoría solo con gasto >0, filtro global
- ⚠️ NOTA: con el shell, el hero+MonthPager pasaron a ser el bloque fijo superior y el recuento es la sub-tab "Categorías"

### U5 — Metas y presupuestos + Shell persistente ✅ 100% (validado on-device)
- **Re-arquitectura**: shell con mes+balance hero fijos arriba, sub-tabs anidados, FAB global. Backend POST /v1/budgets fix manual upsert (partial indexes).
- Sub-tab **Presupuestos**: "Metas y presupuestos / Límites mensuales por categoría" + pill **Configurar** + Sheet deslizable (solo tipo gasto) + input CLP + Guardar/Quitar + `SwipeRow` + tap-editar + "Copiar del mes anterior" (fetch `shiftMonth(-1)`). Barras `ok<70·warn70-99·over≥100`, Validado: fix rojo visible, swipe-borrar, copiar con mensajes, edición.
- **Honestidad de lectura (2026-11-28)**: `GET /v1/budgets` responde **503 `db_unavailable`** si cualquiera de sus lecturas falla (`readOr503`), así que la pestaña muestra error y conserva los datos previos en vez de afirmar "no hay límites". Ver §4 (-36).
- FAB global → `FabMenu` expandible Gasto/Ingreso (sin Transferencia, verificado), hero Total Gastos protagonista con Ingresos/Balance destacados.

### U6 — Pulido + IA sheet local ✅ 100% (build release instalado, verificado)
- **Sonda quitada**: `GaleriaUI.tsx` sin `probe:` ámbar ni `Font`/`Ionicons`/`catIcon` (solo design system).
- **Chip IA agrandado**: `App.tsx aiChip` `icon14→20`, `pad9/5→14/7`, `text11→13`, gap6 + sombra `0.15/8` (elipse prominente). `IA` ahora abre **IASheet**, `⚙` abre **Más** (antes ambos abrían lo mismo).
- **IASheet** (`components/ui/IASheet.tsx`): 4 prompts locales con datos reales del `useShellData` del mes — `¿Cuánto llevo gastado?` (expense), `¿En qué gasto más?` (byCat max), `¿Voy pasado de presupuesto?` (budgets pct), `¿Cómo va mi balance?` (income-expense). Sin LLM (Phase 9 lo reemplazará). Verificado on-device: abre, muestra prompts.
- Donut "Distribución" queda para **v1.1** (`react-native-svg` + prebuild).

### U3 — by_category al backend ✅ 100% (backend + mobile, verificado)
- **Backend** `balance/routes.ts`: `GET /v1/balance?month=YYYY-MM` ahora devuelve `by_category: [{category_id, slug, name, spent, pct}]`, solo con las categorías que tienen gasto en el periodo (sin `budget`/`budget_pct`: ninguna pantalla los leía y costaban queries extra a `budgets`; el presupuesto por categoría vive en `/v1/budgets`). `pct=spent/expense`. Soporta `isMockMode` (SYSTEM_CATEGORIES) y Supabase real (una sola lectura a `categories` para nombres/slugs). `Σ byCat.spent == expense` validado en `routes.test.ts` (mes y rango).
- **Mobile** `useShellData.ts`: prioriza `balance.by_category` (construye `byCat` desde `spent`), fallback cliente. Sin cambio visual, fuente de verdad pasa al backend.
- **Deploy Railway**: `Dockerfile` `node:20→22` (supabase realtime exige WebSocket nativo) + `backend/package.json` `engines.node 22.x` (Nixpacks) + `GROQ_MODEL=qwen/qwen3.8-27b` + `EXPO_PUBLIC_API_URL=https://misgastos-production-b8c6.up.railway.app` fuera de LAN.

### Notificaciones — Guard IA + Allowlist v2 (pruebas fuera LAN OK)
- **Prueba usuario 27/08 fuera LAN**: Falabella `cl.android` 2 compras Angaroa $1.300/$1.250 ingeridas correctamente vía `https://misgastos-production-b8c6.up.railway.app` (confirma `setApiUrl` persistido OK); `Billetera de Google` no entraba por `gms` no allowlistado + parser sin `CLP,` — fix v2.
- **ALLOWLIST v2** `allowlist.json`+`allowlist.ts` (15 prefijos): `cl.android`=Falabella, `com.mercadopago.wallet`, `com.falabella.falabellaApp`, `cl.bancochile/bci/santander/bancoestado/scotiabank/itau`, `walletnfcrel/paisa`, **`com.google.android.gms`** (Wallet via GMS), Mach/Tenpo (+ `DEBUG_SELF=com.misgastos.app`).
- **Guard IA** `routes.ts`: `is_transaction` false para promo `cupo 750k` → `transaction:null` (no gasto fantasma); `CLP1,250` vía `gms` → `expense 1250` (parsers `CLP` + `,`); `p.amount==null → no_amount` sin IA. Tests `ingestion.guard.test.ts` 9 casos validan.
- **Reenvío nativo** `NotificationListener.kt` con `apiUrl` persistido en `SharedPreferences` (`saveApiUrl`/`loadApiUrl`), `Thread` `HttpURLConnection` a `/v1/ingestion/notification` (funciona con app cerrada), y `emitToJs` para refresco. `App.tsx` hace `setApiUrl(API_URL)` + `startListening(()=>reload)` + `flushQueue` + `resendActive` cada 30s y al volver a `active` (`AppState`).
- **Verificación**: `Config → Disparar notificación visible Test` **sí crea** notificación y transacción (allowlist Test + POST nativo); `Reenviar notificaciones en pantalla` recorre `activeNotifications` y reinyecta lo que sigue en bandeja.
- **Pendiente Transsion**: en este Tecno Camon 40 Pro (Android 16 HIOS) el dispatch del sistema a `NotificationListenerService` de terceros no es 100% fiable (adb `cmd notification post` llega a `cutepet` pero no a nuestro listener sin el toggle fresco). **Workaround validado**: reenvío manual + reintento automático al abrir. Se deja como pendiente documentado (requiere toggle `Acceso a notificaciones` Off→On + `Batería Sin restricciones / Inicio automático` tras cada reinstall).
- **Limpieza**: `Dashboard`/`demoData`/`dataset100` (mobile) + `BalanceCard`/`BudgetBar` eliminados; `supabase.ts` simplificado; `Amount.tsx`/`ListRow.tsx` typefixes → `tsc --noEmit` **0 errores**. Vitest `134/134`.

### U3 — Categorías backend by_category (opcional) · Siguientes fases reales
- **U3**: extender `/v1/balance` con `by_category`. Hoy `Categorías` calcula `byCat` en cliente desde `/v1/transactions`; con backend sería Σ==expense. Opcional pre-v1.
- **Siguientes**: **Phase 9 Financial Advisor (Agente #2)** + **Phase 10 Hardening** (seguridad, performance, backups, Play Internal). Ver Roadmap §Phase 9/10 y §"Prueba notificaciones/email" abajo.

### Pendientes menores
- FAB agrega solo Gasto/Ingreso (Transferencia deferida) — `FabMenu` sin Transferencia
- `/v1/accounts` sin modo mock (irrelevante con Supabase real)
- ✅ **Deploy Railway (categorías) — RESUELTO** (08/29): redeploy del backend a prod activó (1) `ingestion/routes.ts` filtro `slug!=ahorro`, (2) `agente-financiero.ts` prompt "NUNCA uses ahorro", (3) `categories/routes.ts` fallback `SYSTEM_CATEGORIES` labels nuevos. BD prod ya migrada (14 categorías). Verificado prod: `POST CLP1,250` → `ai.category=otros` (no `ahorro`), `/v1/categories` = 14 con `alimentacion`.
- **Pendiente documentado — reenvío nativo Transsion**: en Tecno Camon 40 Pro el `onNotificationPosted` no se dispara 100% nativo para terceros; workaround validado es **Reenviar notificaciones en pantalla** + reintento automático al abrir. Queda para sesión dedicada (evaluar `AccessibilityService` como fallback).

### Fase siguiente (v1 → v1.1)
- **Hosting ya fuera de LAN** (Railway Node 22, `https://misgastos-production-b8c6.up.railway.app`). **Guard v2 ya deployado** (filtro `ahorro` + prompt + fallback labels OK verificados en prod). Pendiente opcional: re-probar Wallet `CLP1,250` end-to-end en device vs promo `750k` ignorada.
- **Falabella fuera LAN ya validada** (27/08): 2 compras Angaroa ingresadas OK sin estar en LAN.
- **v1.1**: `Phase 9 Financial Advisor` (Agente #2), `Phase 7 iOS` (share extension + PDF), `OAuth Gmail` `gmail.readonly` (restricted, verificación Google), Hardening fino (JWT `Authorization: Bearer` → `supabase.auth.getUser`, `@fastify/rate-limit`, RLS test 2 usuarios §34, `audit_log`).

### Prueba notificaciones / reenvío email (aunque backend incompleto) — cómo probar HOY
- **Backend ya listo para probar (sin OAuth Gmail)**: `POST /v1/ingestion/email` y `/v1/ingestion/notification` están activos en `isMockMode=false` y `true` (idempotencia `external_id` + `parser §14` + `AI → rule → dedup §15`). No necesitas OAuth para validar el flujo completo.
- **Reenvío email (sin Gmail API)**: reenvía manualmente cualquier email de banco/comercio a tu endpoint de ingesta (o usa `mobile/src/screens/IngestionTest.tsx` → "Probar (dev)" tras activar modo desarrollador). Verifica `classification_source` `rule` vs `ai` y `status` `pending_*`/`duplicate` en `/v1/transactions`. Ver `spec/integrations.md` §11.1 Fase 1.
- **Notificaciones Android**: `mobile/plugins/withNotificationListener.js` genera `NotificationListenerService` (requiere `POST_NOTIFICATIONS` + habilitar `BIND_NOTIFICATION_LISTENER_SERVICE` en Ajustes → Acceso a notificaciones). Plugin está **deshabilitado** en `app.json` (`plugins:["expo-asset"]`) porque rompía autolinking — el servicio se registra **manual** en `AndroidManifest.xml` ya parcheado. Filtra por paquetes `Santander, BCI, BancoEstado, MercadoPago` → `POST /v1/ingestion/notification` (`source=android_notification`). Ver `spec/integrations.md` §11.2 y `mobile/src/native/NotificationListener.ts` + `HANDOFF.md` gotcha 3.
- **Permisos a probar**: `POST_NOTIFICATIONS` (runtime) + acceso a notificaciones (opt-in). Sin habilitar, no llegan eventos. Para test rápido usa `IngestionTest.tsx` con `raw_content` simulado (no necesita permiso real).
- **Qué falta para producción**: Gmail OAuth `gmail.readonly` (restricted, verificación Google + privacy policy) + `users.messages.list` / Pub/Sub (§11.1 Fase 2) y `iOS share extension` (§11.3). Queda para Phase 10 / v1.1.

### Verificación on-device vía ADB (sin ver pantalla)
```powershell
$adb="C:\Users\pipen\AppData\Local\Android\Sdk\platform-tools\adb.exe"
& $adb shell uiautomator dump /sdcard/u.xml; & $adb shell cat /sdcard/u.xml > u.xml
# buscar text="..." — sirve para TEXTO, no para glifos de iconos
# Tab galería (1080x2436): tap centro del nodo "UI U0" (~848,2216)
```

### Posterior (versión siguiente): Phase 9 Advisor, iOS, OAuth Gmail (3b), Hardening completo.

## 7. Dónde mirar primero al retomar

```
backend/src/index.ts                          → entrypoint, versión, registro rutas
backend/src/lib/supabase.ts                   → isMockMode flag
backend/src/lib/mockStore.ts                  → store memoria
backend/src/modules/rules/routes.ts           → CRUD reglas
backend/src/modules/transactions/routes.ts    → CRUD txs + aprendizaje de reglas
backend/src/modules/ingestion/routes.ts       → PIPELINE PRINCIPAL (steps 1-3 + dedup + insert)
backend/src/modules/ingestion/parser.ts       → parser determinístico §14
backend/src/modules/ingestion/dedup.ts        → lógica duplicados §15
backend/src/ai/providers/GroqProvider.ts      → Groq real + mock heurístico
backend/src/ai/providers/AIProvider.ts        → schema Zod AgentOutput
spec/roadmap.md                               → fases
docs/decisions/001-007.md                     → ADRs
PLAN-dev-client-fix.md                        → análisis root cause native modules
```

## 8. Verificación rápida de salud (al retomar)

```powershell
# 1. Backend arriba?
Invoke-RestMethod http://localhost:3000/health

# 2. Tests verdes?
powershell -ExecutionPolicy Bypass -Command "cd backend; npx vitest run"    # esperar: 46 files, 486 tests passed (incluye ingestion.guard + agent-financiero + settings/ranges + ingestion.pending + budgets/routes)

# 3. Flujo reglas funciona?
Invoke-RestMethod -Uri http://localhost:3000/v1/rules -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"merchant_normalized":"test","preferred_category_id":"00000000-0000-0000-0000-000000000001"}'
Invoke-RestMethod http://localhost:3000/v1/rules   # debe listar la regla creada

# 4. Teléfono alcanza el backend? (con app abierta en Config tab o Probar)
# La app apunta a https://misgastos-production-b8c6.up.railway.app (fuera LAN) — ver mobile/.env.local
# Guard pruebas: promo 750k -> transaction null, Wallet CLP1,250 via gms -> transaction 1250 (ver tests/ingestion.guard.test.ts)
```
