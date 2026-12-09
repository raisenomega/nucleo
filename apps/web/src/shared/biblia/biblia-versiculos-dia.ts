// Versículo del día: rotación DETERMINISTA por fecha (todos ven el mismo cada día; cambia a medianoche local).
// Lista curada de referencias muy conocidas. El texto se trae con fetchPassage; aquí solo vive la referencia.
// Bilingüe: [libro_es, libro_en, "cap:ver"] — la referencia se arma en el idioma de la app (sigue el ES/EN).
type Ref = [es: string, en: string, cv: string];
const REFS: Ref[] = [
  ["Juan", "John", "3:16"], ["Salmos", "Psalms", "23:1"], ["Filipenses", "Philippians", "4:13"],
  ["Jeremías", "Jeremiah", "29:11"], ["Romanos", "Romans", "8:28"], ["Isaías", "Isaiah", "41:10"],
  ["Proverbios", "Proverbs", "3:5"], ["Mateo", "Matthew", "6:33"], ["Salmos", "Psalms", "46:1"],
  ["Josué", "Joshua", "1:9"], ["Filipenses", "Philippians", "4:6"], ["Romanos", "Romans", "12:2"],
  ["Isaías", "Isaiah", "40:31"], ["1 Corintios", "1 Corinthians", "13:4"], ["Gálatas", "Galatians", "5:22"],
  ["Efesios", "Ephesians", "2:8"], ["Salmos", "Psalms", "91:1"], ["Mateo", "Matthew", "11:28"],
  ["Juan", "John", "14:6"], ["Hebreos", "Hebrews", "11:1"], ["Santiago", "James", "1:2"],
  ["1 Pedro", "1 Peter", "5:7"], ["Salmos", "Psalms", "37:4"], ["Proverbios", "Proverbs", "16:3"],
  ["Lamentaciones", "Lamentations", "3:22"], ["2 Timoteo", "2 Timothy", "1:7"], ["Colosenses", "Colossians", "3:23"],
  ["Salmos", "Psalms", "119:105"], ["Mateo", "Matthew", "5:16"], ["Juan", "John", "16:33"],
  ["Romanos", "Romans", "5:8"], ["Salmos", "Psalms", "27:1"], ["Isaías", "Isaiah", "53:5"],
  ["1 Juan", "1 John", "4:19"], ["Deuteronomio", "Deuteronomy", "31:6"], ["Salmos", "Psalms", "121:1"],
  ["Marcos", "Mark", "12:30"], ["Apocalipsis", "Revelation", "21:4"], ["Génesis", "Genesis", "1:1"],
  ["Nehemías", "Nehemiah", "8:10"], ["Habacuc", "Habakkuk", "3:19"], ["Sofonías", "Zephaniah", "3:17"],
];

// Índice por días transcurridos desde epoch (zona local): estable todo el día, avanza uno por jornada.
export function versiculoDelDia(locale: string, d: Date = new Date()): string {
  const dayNumber = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  const ref = REFS[((dayNumber % REFS.length) + REFS.length) % REFS.length] ?? REFS[0]!;
  return `${locale === "en" ? ref[1] : ref[0]} ${ref[2]}`;
}
