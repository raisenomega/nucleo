// Tile del bloque VALOR (FF-13d, maqueta A2): etiqueta + cifra en verde, fondo blanco sobre el verde del bloque.
export function ForenseValueTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-2xl font-bold text-emerald-700">{value}</div>
    </div>
  );
}
