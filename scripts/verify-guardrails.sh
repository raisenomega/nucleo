#!/usr/bin/env bash
# NÚCLEO by raisen — verificación de invariantes.
# Se llama desde el hook PreToolUse y desde CI. Falla si un archivo sellado cambió sin re-registrar.
# Protocolo de cambio: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 aquí -> test verde.
set -euo pipefail

# Archivos sellados: "ruta|SHA1_esperado|etiqueta". Un cambio no registrado en cualquiera => fallo.
SEALED=(
  "apps/web/src/modules/tenant/domain/invariants.nucleo.ts|0bb82306387ca1a8a8fd1c621a73ad2a1d9f139d|invariantes de tenant + economia (margen 85% piso)"
  "supabase/functions/optimizer-run/index.ts|02fc90298e68ebbb31b5bdcc3c84d43e5e5a5f89|motor forense (index: cadena de agentes + logging Ledger)"
  "supabase/functions/optimizer-run/overlay.ts|0c063510f8b2e791162d67a8fba37684d64acf2e|motor forense (overlay UPL/sellado/ley)"
)

fail=0
for entry in "${SEALED[@]}"; do
  IFS='|' read -r file expected label <<< "$entry"
  if [ ! -f "$file" ]; then
    echo "ERROR: no existe archivo sellado: $file ($label)"
    fail=1
    continue
  fi
  actual="$(sha1sum "$file" | cut -d' ' -f1)"
  if [ "$expected" != "$actual" ]; then
    echo "ERROR: archivo sellado modificado sin autorizacion: $file ($label)"
    echo "  esperado: $expected"
    echo "  actual:   $actual"
    fail=1
  else
    echo "OK: $label intacto ($actual)"
  fi
done

# Invariantes money-critical de los webhooks Stripe (SELLO por PATRÓN, no por SHA: el webhook EVOLUCIONA
# —nuevos eventos, B1 current_period_end— pero estas protecciones NUNCA pueden desaparecer). Edítalos
# libremente; solo falla si se borra una protección. Formato: "ruta|patrón-fijo|etiqueta".
WEBHOOK_INV=(
  "supabase/functions/platform-stripe-webhook/index.ts|constructEventAsync|plataforma: verifica firma del webhook"
  "supabase/functions/platform-stripe-webhook/index.ts|stripe-signature|plataforma: lee header de firma"
  "supabase/functions/platform-stripe-webhook/index.ts|SERVICE_ROLE_KEY|plataforma: cliente service_role"
  "supabase/functions/platform-stripe-webhook/index.ts|handleOnce|plataforma: idempotencia"
  "supabase/functions/stripe-webhook/index.ts|constructEventAsync|BYOK: verifica firma del webhook"
  "supabase/functions/stripe-webhook/index.ts|handleOnce|BYOK: idempotencia"
  "supabase/functions/stripe-webhook/event-claim.ts|handleOnce|idempotencia: primitiva handleOnce"
  "supabase/functions/stripe-webhook/event-claim.ts|23505|idempotencia: colision de clave duplicada"
)
for entry in "${WEBHOOK_INV[@]}"; do
  IFS='|' read -r file pat label <<< "$entry"
  if [ ! -f "$file" ]; then
    echo "ERROR: no existe archivo de webhook: $file ($label)"; fail=1; continue
  fi
  if grep -qF -- "$pat" "$file"; then
    echo "OK: invariante webhook presente ($label)"
  else
    echo "ERROR: invariante money-critical AUSENTE en $file: falta '$pat' ($label)"; fail=1
  fi
done

# Gate de PLAN — techo duro de UI (SELLO por PATRÓN: el mapa de módulos EVOLUCIONA, pero el enforcement
# NUNCA puede desaparecer ni volver a fail-open, o un tenant sin plan vería features que no paga). CERT-STARTER #16.
PLAN_GATE_INV=(
  "apps/web/src/modules/admin/domain/plan-modules.ts|planRevela(mod, plan)|gate: gateCan aplica el techo por plan (rol ∩ plan)"
  "apps/web/src/modules/admin/domain/plan-modules.ts|PLAN_MODULES[plan].includes(mod)|gate: planRevela consulta el mapa real del plan"
  "apps/web/src/shared/providers/ModuleAccessProvider.tsx|?? \"plan_starter\"|gate: fail-safe (plan nulo resuelto cae a Starter, no fail-open)"
  "apps/web/src/shared/providers/ModuleAccessProvider.tsx|gateCan(access, mod, perm, plan)|gate: el provider aplica gateCan con el plan resuelto"
)
for entry in "${PLAN_GATE_INV[@]}"; do
  IFS='|' read -r file pat label <<< "$entry"
  if [ ! -f "$file" ]; then
    echo "ERROR: no existe archivo del gate de plan: $file ($label)"; fail=1; continue
  fi
  if grep -qF -- "$pat" "$file"; then
    echo "OK: invariante gate presente ($label)"
  else
    echo "ERROR: invariante del gate de plan AUSENTE en $file: falta '$pat' ($label)"; fail=1
  fi
done

if [ "$fail" -ne 0 ]; then
  echo "Protocolo SHA: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 en SEALED -> test verde."
  echo "Protocolo webhook: un invariante money-critical no puede desaparecer; si el cambio es legítimo, revisar WEBHOOK_INV con el dueño."
  exit 1
fi

echo "OK: invariantes intactos (${#SEALED[@]} sellados por SHA + ${#WEBHOOK_INV[@]} de webhook + ${#PLAN_GATE_INV[@]} del gate de plan, por patrón)"
