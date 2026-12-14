#!/usr/bin/env bash
# NÚCLEO by raisen — verificación de invariantes.
# Se llama desde el hook PreToolUse y desde CI. Falla si un archivo sellado cambió sin re-registrar.
# Protocolo de cambio: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 aquí -> test verde.
set -euo pipefail

# Archivos sellados: "ruta|SHA1_esperado|etiqueta". Un cambio no registrado en cualquiera => fallo.
SEALED=(
  "apps/web/src/modules/tenant/domain/invariants.nucleo.ts|77b5c6bf3f157c4e57650fd7ceb7142478306f61|invariantes de tenant"
  "supabase/functions/optimizer-run/index.ts|0753a12cc0a4caaa0369037cb626edffc5fd4dc7|motor forense (orquestacion/aislamiento)"
  "supabase/functions/optimizer-run/overlay.ts|b1be7f3a87279e9d92feb712621c27fd37b51d88|motor forense (overlay UPL/sellado)"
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

if [ "$fail" -ne 0 ]; then
  echo "Protocolo: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 en SEALED -> test verde."
  exit 1
fi

echo "OK: invariantes intactos (${#SEALED[@]} archivos sellados: tenant + motor forense)"
