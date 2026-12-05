const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\s]/gu, " ").trim();

// Saludos/charla cortos que NO deben disparar acción (red de seguridad determinista, cero tokens: funciona
// aun si la IA está caída). Es un guardia de cortesía; la conversación real la sostiene la IA (kind=charla).
const GREETINGS = new Set([
  "hola", "holi", "holis", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey", "ey", "que tal",
  "como estas", "como va", "como andas", "saludos", "gracias", "muchas gracias", "ok", "okay", "vale", "listo",
  "perfecto", "genial", "adios", "chao", "hasta luego", "bye", "hi", "hello", "thanks", "thank you",
]);

// true si el mensaje es un saludo/charla corta pura (≤4 palabras y encaja en la lista).
export function isGreeting(query: string): boolean {
  const q = norm(query);
  if (q === "" || q.split(/\s+/).length > 4) return false;
  return GREETINGS.has(q);
}
