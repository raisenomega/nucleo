// Ícono de 9 puntos estilo Google Apps (desktop): cuadrícula 3x3 de círculos SEPARADOS,
// sin líneas de intersección. fill="currentColor" => negro sobre fondo claro (text-foreground)
// y blanco sobre fondo oscuro, automático por el tema.
const POS = [5, 12, 19];

export function NineDotsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      {POS.flatMap((cy) => POS.map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" />))}
    </svg>
  );
}
