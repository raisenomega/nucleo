#!/usr/bin/env bash
# NÚCLEO by raisen — verificación de invariantes.
# Se llama desde el hook PreToolUse y desde CI. Falla si un archivo sellado cambió sin re-registrar.
# Protocolo de cambio: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 aquí -> test verde.
set -euo pipefail

# Archivos sellados: "ruta|SHA1_esperado|etiqueta". Un cambio no registrado en cualquiera => fallo.
SEALED=(
  "apps/web/src/modules/tenant/domain/invariants.nucleo.ts|0bb82306387ca1a8a8fd1c621a73ad2a1d9f139d|invariantes de tenant + economia (margen 85% piso)"
  # ABIERTO TEMPORALMENTE (autorizado por el dueño 2026-12-17): optimizer-run/index.ts queda SIN sellar
  # mientras dura el trabajo forense de costo/exactitud del Ledger. TODO: RE-SELLAR con su SHA1 final en la
  # RE-AUDITORÍA de cierre, antes de dar el forense por terminado. overlay.ts sigue sellado.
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

if [ "$fail" -ne 0 ]; then
  echo "Protocolo: test rojo -> cambio aprobado por el dueño -> actualizar el SHA1 en SEALED -> test verde."
  exit 1
fi

echo "OK: invariantes intactos (${#SEALED[@]} archivos sellados: tenant + motor forense)"
