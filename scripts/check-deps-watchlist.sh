#!/usr/bin/env bash
# NÚCLEO by raisen — Vigilancia supply-chain de dependencias.
# Compara version + hash de integridad de cada dependencia VIGILADA (scripts/deps-watchlist.json)
# contra el package-lock vivo. FALLA (exit 1) ante cualquier cambio de version/hash o ausencia
# sin actualizar el baseline. Lo corre validate-before-push (y CI vía el job 'quality') -> un
# cambio no revisado de una dependencia vigilada = check rojo en el PR + push bloqueado.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BASE="$ROOT/scripts/deps-watchlist.json"
LOCK="$ROOT/package-lock.json"
[ -f "$BASE" ] || { echo "deps-watchlist.json ausente"; exit 1; }
[ -f "$LOCK" ] || { echo "package-lock.json ausente"; exit 1; }
node -e '
const fs = require("fs");
const base = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const lock = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const pkgs = lock.packages || {};
const bad = [];
for (const [name, want] of Object.entries(base)) {
  const node = pkgs["node_modules/" + name];
  if (!node) { bad.push(name + ": ausente en el lockfile"); continue; }
  if (node.version !== want.version) bad.push(name + ": version " + node.version + " != baseline " + want.version);
  if (node.integrity !== want.integrity) bad.push(name + ": integridad cambiada -> " + node.integrity);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("OK: " + Object.keys(base).length + " dependencia(s) vigilada(s) intacta(s)");
' "$BASE" "$LOCK"
