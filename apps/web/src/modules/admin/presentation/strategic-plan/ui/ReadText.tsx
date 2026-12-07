// Bloque de texto de solo-lectura (multilínea). Vacío → placeholder tenue.
export function ReadText({ value, empty }: { value: string; empty: string }) {
  return <p className={`min-h-16 whitespace-pre-wrap text-sm ${value ? "text-foreground" : "text-muted-foreground"}`}>{value || empty}</p>;
}
