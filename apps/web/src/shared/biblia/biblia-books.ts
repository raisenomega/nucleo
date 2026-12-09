// Los 66 libros (orden canónico) con su nº de capítulos y nombre en español e inglés. bible-api.com resuelve
// por el nombre del libro EN EL IDIOMA de la versión: las versiones ES quieren "Génesis", las EN quieren
// "Genesis". Por eso guardamos ambos y `bookName` elige según el idioma de la app. Verificado contra la API.
export type BibleBook = { es: string; en: string; chapters: number };

export function bookName(b: BibleBook, locale: string): string {
  return locale === "en" ? b.en : b.es;
}

export const BIBLE_BOOKS: BibleBook[] = [
  { es: "Génesis", en: "Genesis", chapters: 50 }, { es: "Éxodo", en: "Exodus", chapters: 40 },
  { es: "Levítico", en: "Leviticus", chapters: 27 }, { es: "Números", en: "Numbers", chapters: 36 },
  { es: "Deuteronomio", en: "Deuteronomy", chapters: 34 }, { es: "Josué", en: "Joshua", chapters: 24 },
  { es: "Jueces", en: "Judges", chapters: 21 }, { es: "Rut", en: "Ruth", chapters: 4 },
  { es: "1 Samuel", en: "1 Samuel", chapters: 31 }, { es: "2 Samuel", en: "2 Samuel", chapters: 24 },
  { es: "1 Reyes", en: "1 Kings", chapters: 22 }, { es: "2 Reyes", en: "2 Kings", chapters: 25 },
  { es: "1 Crónicas", en: "1 Chronicles", chapters: 29 }, { es: "2 Crónicas", en: "2 Chronicles", chapters: 36 },
  { es: "Esdras", en: "Ezra", chapters: 10 }, { es: "Nehemías", en: "Nehemiah", chapters: 13 },
  { es: "Ester", en: "Esther", chapters: 10 }, { es: "Job", en: "Job", chapters: 42 },
  { es: "Salmos", en: "Psalms", chapters: 150 }, { es: "Proverbios", en: "Proverbs", chapters: 31 },
  { es: "Eclesiastés", en: "Ecclesiastes", chapters: 12 }, { es: "Cantares", en: "Song of Solomon", chapters: 8 },
  { es: "Isaías", en: "Isaiah", chapters: 66 }, { es: "Jeremías", en: "Jeremiah", chapters: 52 },
  { es: "Lamentaciones", en: "Lamentations", chapters: 5 }, { es: "Ezequiel", en: "Ezekiel", chapters: 48 },
  { es: "Daniel", en: "Daniel", chapters: 12 }, { es: "Oseas", en: "Hosea", chapters: 14 },
  { es: "Joel", en: "Joel", chapters: 3 }, { es: "Amós", en: "Amos", chapters: 9 },
  { es: "Abdías", en: "Obadiah", chapters: 1 }, { es: "Jonás", en: "Jonah", chapters: 4 },
  { es: "Miqueas", en: "Micah", chapters: 7 }, { es: "Nahúm", en: "Nahum", chapters: 3 },
  { es: "Habacuc", en: "Habakkuk", chapters: 3 }, { es: "Sofonías", en: "Zephaniah", chapters: 3 },
  { es: "Hageo", en: "Haggai", chapters: 2 }, { es: "Zacarías", en: "Zechariah", chapters: 14 },
  { es: "Malaquías", en: "Malachi", chapters: 4 }, { es: "Mateo", en: "Matthew", chapters: 28 },
  { es: "Marcos", en: "Mark", chapters: 16 }, { es: "Lucas", en: "Luke", chapters: 24 },
  { es: "Juan", en: "John", chapters: 21 }, { es: "Hechos", en: "Acts", chapters: 28 },
  { es: "Romanos", en: "Romans", chapters: 16 }, { es: "1 Corintios", en: "1 Corinthians", chapters: 16 },
  { es: "2 Corintios", en: "2 Corinthians", chapters: 13 }, { es: "Gálatas", en: "Galatians", chapters: 6 },
  { es: "Efesios", en: "Ephesians", chapters: 6 }, { es: "Filipenses", en: "Philippians", chapters: 4 },
  { es: "Colosenses", en: "Colossians", chapters: 4 }, { es: "1 Tesalonicenses", en: "1 Thessalonians", chapters: 5 },
  { es: "2 Tesalonicenses", en: "2 Thessalonians", chapters: 3 }, { es: "1 Timoteo", en: "1 Timothy", chapters: 6 },
  { es: "2 Timoteo", en: "2 Timothy", chapters: 4 }, { es: "Tito", en: "Titus", chapters: 3 },
  { es: "Filemón", en: "Philemon", chapters: 1 }, { es: "Hebreos", en: "Hebrews", chapters: 13 },
  { es: "Santiago", en: "James", chapters: 5 }, { es: "1 Pedro", en: "1 Peter", chapters: 5 },
  { es: "2 Pedro", en: "2 Peter", chapters: 3 }, { es: "1 Juan", en: "1 John", chapters: 5 },
  { es: "2 Juan", en: "2 John", chapters: 1 }, { es: "3 Juan", en: "3 John", chapters: 1 },
  { es: "Judas", en: "Jude", chapters: 1 }, { es: "Apocalipsis", en: "Revelation", chapters: 22 },
];
