// Versículo del día: rotación DETERMINISTA por fecha (todos ven el mismo cada día; cambia a medianoche local).
// Lista curada de referencias muy conocidas. El texto se trae con fetchPassage; aquí solo vive la referencia.
// "Mensaje del día" que la persona recibe sin configurar nada. Nombres de libro en español con acentos.
const REFS = [
  "Juan 3:16", "Salmos 23:1", "Filipenses 4:13", "Jeremías 29:11", "Romanos 8:28", "Isaías 41:10",
  "Proverbios 3:5", "Mateo 6:33", "Salmos 46:1", "Josué 1:9", "Filipenses 4:6", "Romanos 12:2",
  "Isaías 40:31", "1 Corintios 13:4", "Gálatas 5:22", "Efesios 2:8", "Salmos 91:1", "Mateo 11:28",
  "Juan 14:6", "Hebreos 11:1", "Santiago 1:2", "1 Pedro 5:7", "Salmos 37:4", "Proverbios 16:3",
  "Lamentaciones 3:22", "2 Timoteo 1:7", "Colosenses 3:23", "Salmos 119:105", "Mateo 5:16", "Juan 16:33",
  "Romanos 5:8", "Salmos 27:1", "Isaías 53:5", "1 Juan 4:19", "Deuteronomio 31:6", "Salmos 121:1",
  "Marcos 12:30", "Apocalipsis 21:4", "Génesis 1:1", "Nehemías 8:10", "Habacuc 3:19", "Sofonías 3:17",
];

// Índice por días transcurridos desde epoch (zona local): estable todo el día, avanza uno por jornada.
export function versiculoDelDia(d: Date = new Date()): string {
  const dayNumber = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  return REFS[((dayNumber % REFS.length) + REFS.length) % REFS.length] ?? "Juan 3:16";
}
