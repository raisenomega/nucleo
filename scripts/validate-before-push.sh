#!/usr/bin/env bash
# NÚCLEO by raisen — oráculo pre-push.
# Ejecutar antes de cada push. CI también lo ejecuta.
# Exit 0 = PASS. Exit 1 = FAIL con lista de violaciones.
set -u
ERRORS=0
LIMIT=75
SRC_DIR="apps/web/src"
SVC_DIR="services"
MIG_DIR="supabase/migrations"
INVARIANTS_FILE="$SRC_DIR/modules/tenant/domain/invariants.nucleo.ts"

echo "======================================="
echo " VALIDATE BEFORE PUSH — NUCLEO by raisen"
echo " $(date '+%Y-%m-%d %H:%M')"
echo "======================================="

section() { echo ""; echo "$1"; }
fail_block() { echo "$1" | sed 's/^/   FAIL /'; ERRORS=$((ERRORS + 1)); }
ok_line() { echo "   OK"; }

# 1. LONGITUD DE ARCHIVOS
section "1. Archivos > $LIMIT lineas:"
LONG=$(find "$SRC_DIR" "$SVC_DIR" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.py" \) 2>/dev/null \
  | grep -vE '(^|/)routeTree\.gen\.ts$' \
  | xargs wc -l 2>/dev/null \
  | awk -v lim="$LIMIT" '$1 > lim && $2 != "total" {print $2 " (" $1 " lineas)"}')
if [ -n "$LONG" ]; then fail_block "$LONG"; else ok_line; fi

# 2. TYPESCRIPT PROHIBIDO
section "2. any / ts-ignore:"
ANY=$(grep -rn ": any\|as any\|@ts-ignore\|@ts-expect-error" \
  "$SRC_DIR" --include="*.ts" --include="*.tsx" 2>/dev/null \
  | grep -vE "node_modules|routeTree\.gen\.ts" | head -20)
if [ -n "$ANY" ]; then fail_block "$ANY"; else ok_line; fi

# 3. IMPORTS CRUZADOS DE CAPA
section "3. Imports cruzados (domain->infra, application->infra):"
CROSS_D=$(grep -rn "from.*infrastructure\|require.*infrastructure" \
  "$SRC_DIR"/modules/*/domain/ --include="*.ts" 2>/dev/null)
CROSS_A=$(grep -rn "from.*infrastructure\|require.*infrastructure" \
  "$SRC_DIR"/modules/*/application/ --include="*.ts" 2>/dev/null)
if [ -n "$CROSS_D" ] || [ -n "$CROSS_A" ]; then
  [ -n "$CROSS_D" ] && fail_block "$CROSS_D (domain->infra)"
  [ -n "$CROSS_A" ] && fail_block "$CROSS_A (app->infra)"
else ok_line; fi

# 4. THROW EN DOMINIO
section "4. throw en domain/:"
# Excluye invariants.nucleo.ts: sus guards usan throw por diseno y el archivo esta protegido por SHA1.
THROWS=$(grep -rn "throw " "$SRC_DIR"/modules/*/domain/ --include="*.ts" 2>/dev/null \
  | grep -v "invariants.nucleo.ts")
if [ -n "$THROWS" ]; then fail_block "$THROWS"; else ok_line; fi

# 5. SIDE EFFECTS EN DOMINIO
section "5. Side effects en domain/:"
SE=$(grep -rn "new Date()\|Math.random()\|fetch(\|console\.\|process\." \
  "$SRC_DIR"/modules/*/domain/ --include="*.ts" 2>/dev/null)
if [ -n "$SE" ]; then fail_block "$SE"; else ok_line; fi

# 6. SECRETS EN CODIGO
section "6. Secrets en codigo fuente:"
SECRETS=$(grep -rn \
  "sk_live_\|sk_test_\|sk-ant-\|eyJhbGciOi\|postgres\(ql\)\?://\|service_role\|PRIVATE_KEY\|SUPABASE_SERVICE\|password\s*=\s*['\"]" \
  "$SRC_DIR" "$SVC_DIR" --include="*.ts" --include="*.tsx" --include="*.py" 2>/dev/null \
  | grep -v "\.env\|example\|placeholder" | head -10)
if [ -n "$SECRETS" ]; then fail_block "$SECRETS"; else ok_line; fi

# 7. AUTH DESHABILITADA / TEMP
section "7. Auth deshabilitada / TEMP:"
AUTH=$(grep -rn "TEMP.*auth\|auth.*disabled\|skip.*auth\|bypass.*auth" \
  "$SRC_DIR" --include="*.ts" 2>/dev/null | head -10)
if [ -n "$AUTH" ]; then fail_block "$AUTH"; else ok_line; fi

# 8. TABLAS SIN tenant_id (multitenant obligatorio) — especifico NUCLEO
# Excepciones legítimas: tablas globales que no pertenecen a un tenant.
# - tenants: registro maestro.
# - categories: catálogo compartido.
# - settings: configuración plataforma.
# - tenant_order_counters: correlativos globales.
# - rate_limit_public: throttle público pre-resolución de token (tenant aún desconocido).
# - sentinel_scans / hermes_checkpoints: registros globales de PLATAFORMA (SENTINEL/HERMES, superadmin-only, sin tenant).
# - support_platform_config: singleton global del "Modo autónomo (Sophia)" del Centro de Ayuda (superadmin-only, aplica a todos los tenants).
# - platform_plans: catálogo de planes de plataforma (billing plataforma->tenant, superadmin-only, mismos 3 planes para todos; RLS default-deny).
# - platform_stripe_config: conector Stripe de la cuenta de PLATAFORMA (1 fila, superadmin-only; cobra a los tenants; RLS default-deny).
# - platform_addons: catálogo de add-ons de plataforma (pack/forense/email; superadmin-only, mismos para todos; RLS default-deny).
# Exenciones legítimas a la regla tenant_id obligatorio:
# 1. Tablas globales-por-diseño: tenants, categories, settings, tenant_order_counters, rate_limit_public, sentinel_scans, hermes_checkpoints, support_platform_config, platform_plans, platform_stripe_config, platform_addons.
# 2. Sub-estructuras que heredan tenant_id del parent (partition of).
section "8. Migraciones con tabla sin tenant_id:"
NO_TENANT=""
if [ -d "$MIG_DIR" ]; then
  while IFS= read -r f; do
    if grep -qiE "create table[[:space:]]+(if not exists[[:space:]]+)?(public\.)?(tenants|categories|settings|tenant_order_counters|rate_limit_public|sentinel_scans|hermes_checkpoints|support_platform_config|platform_plans|platform_stripe_config|platform_addons|marketing_[a-z_]+)" "$f" || grep -qiE "partition of" "$f"; then
      continue
    fi
    if grep -qiE "create table" "$f" && ! grep -qE "tenant_id[[:space:]]+uuid" "$f"; then
      NO_TENANT="${NO_TENANT}${f}\n"
    fi
  done < <(find "$MIG_DIR" -type f -name "*.sql" 2>/dev/null)
fi
if [ -n "$NO_TENANT" ]; then fail_block "$(printf "$NO_TENANT")"; else ok_line; fi

# 9. LITERALES DE MARCA en src/ (nucleo sin marca) — especifico NUCLEO
section "9. Literales de marca en src/:"
BRAND=$(grep -rniE "#[0-9a-f]{6}([^0-9a-f]|$)|787[- ]?[0-9]{3}[- ]?[0-9]{4}|zafacones|@zramos" \
  "$SRC_DIR" --include="*.ts" --include="*.tsx" 2>/dev/null | head -10)
# Hex 3-digitos: SOLO literales de color entre comillas (['\"\`]#abc) -> evita las refs a PRs/issues
# (#228, #173) de los comentarios, que son hex validos pero no colores. Excluye neutrales de plataforma
# (grises + rojo de sistema): no son marca de cliente. Un color de cliente de 3-dig cae aqui -> brand/<tenant>.
HEX3=$(grep -rniE "[\"'\`]#[0-9a-f]{3}\b" "$SRC_DIR" --include="*.ts" --include="*.tsx" 2>/dev/null \
  | grep -viE "[\"'\`]#(fff|000|ccc|ddd|eee|aaa|bbb|222|333|444|555|666|777|888|999|c00)\b" | head -10)
if [ -n "$BRAND" ] || [ -n "$HEX3" ]; then
  [ -n "$BRAND" ] && fail_block "$BRAND"
  [ -n "$HEX3" ] && fail_block "$HEX3 (hex 3-dig no neutral)"
else ok_line; fi

# 10. SHA1 de invariants.nucleo.ts intacto — especifico NUCLEO
section "10. SHA1 de invariants.nucleo.ts:"
if [ -f "scripts/verify-guardrails.sh" ]; then
  bash scripts/verify-guardrails.sh 2>&1 | sed 's/^/   /'
  bash scripts/verify-guardrails.sh > /dev/null 2>&1 || ERRORS=$((ERRORS + 1))
else
  echo "   FAIL scripts/verify-guardrails.sh no existe"
  ERRORS=$((ERRORS + 1))
fi

# 11. IDENTIDAD DEL AUTOR DEL ULTIMO COMMIT — protocolo git-identidad
section "11. Identidad del ultimo commit:"
EXPECTED_EMAIL="${NUCLEO_EXPECTED_AUTHOR_EMAIL:-283876472+raisenomega@users.noreply.github.com}"
LAST_EMAIL="$(git log -1 --format='%ae' 2>/dev/null || echo '')"
if [ -z "$LAST_EMAIL" ]; then
  echo "   OK (repo sin commits todavia)"
elif [ "$LAST_EMAIL" != "$EXPECTED_EMAIL" ]; then
  fail_block "autor: $LAST_EMAIL (esperado: $EXPECTED_EMAIL). Revisar PROTOCOLO-IDENTIDAD-GIT-NUCLEO.md"
else
  ok_line
fi

# 12. DOCUMENTOS PROTEGIDOS NO DEBEN ESTAR EN EL REPO
section "12. Documentos protegidos fuera del ignore:"
PROTECTED_REGEX='(^|/)(.*-NUCLEO|.*_NUCLEO|metodo-nucleo|PRD[_-]?nucleo|SOURCE_OF_TRUTH|Estado[_-]?Nucleo|CLAUDE|MAIN-PROTECTOR|TEMA-.*|PROTOCOLO-.*|SEGURIDAD-.*|ESQUEMA-.*|AGENT-TEAMS-.*|DDD-.*|Trilogy.*|PACKAGE-.*|AUDITORIA-.*|SONDA-.*|LANDING-COMERCIAL.*)\.md$|(^|/)\.claude/|(^|/)\.gitconfig-|(^|/)docs-nucleo/'
LEAKS="$(git ls-files 2>/dev/null | grep -iE "$PROTECTED_REGEX" || true)"
if [ -n "$LEAKS" ]; then
  fail_block "$LEAKS"
  echo "   -> Estos archivos deben estar en .gitignore (ver MAIN-PROTECTOR.md)."
else
  ok_line
fi

# 13. SECURITY DEFINER SIN GUARD DE AUTORIZACIÓN (advisory — no bloquea)
# Toda función SECURITY DEFINER con grant a authenticated/anon debería contener un guard de rol/permiso
# (can_access_module | is_superadmin | is_ceo_or_above | is_coo_or_above) o resolver el actor por auth.uid().
# Es heurístico: NO incrementa ERRORS; solo lista para revisión humana (evita falsos positivos rojos).
section "13. [ADVISORY] SECURITY DEFINER sin guard de autorización:"
ADVISORY=""
if [ -d "$MIG_DIR" ]; then
  while IFS= read -r f; do
    if grep -qiE "security[[:space:]]+definer" "$f" \
       && grep -qiE "grant[[:space:]]+execute.*to[[:space:]]+(authenticated|anon)" "$f" \
       && ! grep -qiE "can_access_module|is_superadmin|is_ceo_or_above|is_coo_or_above|auth\.uid\(\)" "$f"; then
      ADVISORY="${ADVISORY}${f}\n"
    fi
  done < <(find "$MIG_DIR" -type f -name "*.sql" 2>/dev/null)
fi
if [ -n "$ADVISORY" ]; then
  printf "$ADVISORY" | sed 's/^/   REVISAR /'
  echo "   -> Confirmar que cada una filtra por rol/permiso o resuelve el actor por auth.uid()."
else
  ok_line
fi

# 14. GUARDIÁN DE CONFIDENCIALES Y SECRETOS
# Complementa a la 12 con lo que un .gitignore no puede resolver solo: archivos RASTREADOS pese a estar
# ignorados (el ignore no destrackea nada) y secretos pegados por contenido en cualquier archivo de texto.
# Mismo script que usa el hook pre-commit, para que CI valide lo mismo aunque el hook no esté instalado
# (los hooks NO viajan en el clone: hay que activarlos con `git config core.hooksPath .githooks`).
section "14. Confidenciales rastreados y secretos por contenido:"
GUARD_OUT="$(bash scripts/check-confidential.sh tracked 2>&1)"
if [ $? -ne 0 ]; then fail_block "$GUARD_OUT"; else ok_line; fi

# 15. SUPPLY-CHAIN — DEPENDENCIAS VIGILADAS
# Las dependencias en scripts/deps-watchlist.json se fijan a version + hash de integridad del lockfile.
# Cualquier cambio de version/hash (o ausencia) sin actualizar el baseline FALLA aqui -> alerta
# supply-chain al super-admin (check rojo en el PR + push bloqueado). CI corre este mismo script.
section "15. Dependencias vigiladas (supply-chain):"
DEPS_OUT="$(bash scripts/check-deps-watchlist.sh 2>&1)"
if [ $? -ne 0 ]; then fail_block "$DEPS_OUT"; else ok_line; fi

# 16. WHITE-LABEL — rutas publicas de token deben emitir head del TENANT, no noindexHead pelado.
# Una ruta publica por token (*.$token.tsx) se comparte por WhatsApp y la rastrea Google. Con noindexHead
# pelado (solo robots) el preview cae al title "Nucleo" + favicon "N" del root -> fuga de marca del nucleo
# al cliente final (viola white-label). Deben usar tenantTokenHead (noindex + marca del tenant). Sello I.1e.
section "16. White-label — rutas publicas de token (head del tenant):"
WL_TOKEN=$(grep -rlE "head:[^,}]*noindexHead" "$SRC_DIR/routes" --include='*.$token.tsx' 2>/dev/null)
if [ -n "$WL_TOKEN" ]; then
  fail_block "Ruta publica de token con noindexHead pelado (filtra favicon/nombre Nucleo en WhatsApp/Google). Usar tenantTokenHead de @shared/seo/tenant-token-head:
$WL_TOKEN"
else ok_line; fi

# RESULTADO
echo ""
echo "======================================="
if [ $ERRORS -eq 0 ]; then
  echo " RESULTADO: PASS"
  echo " Listo para PR."
  echo "======================================="
  exit 0
else
  echo " RESULTADO: FAIL ($ERRORS categorias con violaciones)"
  echo " Corregir antes de push. No se mergea con errores."
  echo "======================================="
  exit 1
fi
