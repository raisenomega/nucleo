import type { Variable } from "./dominio.types";

// Consejo automático (motivacional + accionable) que aparece al elegir esquina. Pool por tipo de negocio / veredicto;
// se elige según el estado (puntaje + variables), así varía cuando el CEO cambia su apuesta. Qué hacer, con quién, cómo.
export type DomAdvice = { byType: Record<Variable, string[]>; doble: string[]; medio: string[]; sin: string[] };

const ES: DomAdvice = {
  byType: {
    precio: [
      "Ya sabes dónde ganas: el PRECIO. Encamina a tu equipo a obsesionarse con el costo — cada peso que ahorras en la operación es un cliente ganado. Reúne a compras, finanzas y operaciones esta semana, fija UNA meta de eficiencia y que tus agentes prioricen cada decisión por ahí.",
      "Tu carro corre por la ruta del volumen y la eficiencia. Súbelos a todos al mismo carro: muéstrale al equipo el número de costo a bajar, dale a tus clientes la promesa de 'siempre barato' y mide cada proceso. La disciplina diaria es tu ventaja.",
      "Ganas por precio, no por lujo. Dile que NO a todo lo que suba el costo sin subir el valor. Alinea a colaboradores y proveedores detrás de la eficiencia y repite la meta hasta que todos la sepan de memoria.",
    ],
    calidad: [
      "Ya sabes dónde ganas: la CALIDAD. Encamina a tu equipo a que lo bueno nunca sea suficiente — el mejor producto gana. Invierte en talento y mejora continua, comunica a tus clientes por qué vale más y deja que tus agentes protejan el estándar en cada entrega.",
      "Tu carro va por la ruta de la excelencia. Súbelos a todos: reta al equipo a superar el producto cada trimestre, educa al cliente en el porqué del precio y protege la marca. Lo premium se construye, no se improvisa.",
      "Ganas por ser el mejor, no el más barato. Rechaza los atajos que bajen la calidad. Reúne a producto y a tus mejores manos y fija un estándar que nadie más pueda igualar.",
    ],
    servicio: [
      "Ya sabes dónde ganas: el SERVICIO. Encamina a tu equipo a conocer al cliente mejor que nadie — la relación ES el producto. Empodera a tus colaboradores para resolver en el momento y mide la lealtad, no solo la venta.",
      "Tu carro va por la ruta de la relación. Súbelos a todos: entrena al equipo en la experiencia, escucha a cada cliente y personaliza. La gente se queda donde la cuidan.",
      "Ganas por cómo tratas, no por cuánto cobras. Dile que NO a lo que despersonalice. Junta a servicio y ventas detrás de una sola promesa: cada cliente, atendido como único.",
    ],
  },
  doble: [
    "Apostaste por DOS esquinas: es posible, pero caro. Asegúrate de tener el músculo —gente, caja y procesos— para sostener ambas sin quedar a medias. Reúne a tu equipo y define qué recursos protegen cada una.",
    "Dominar dos exige el doble de disciplina. Súbelos a todos con claridad: explica por qué ambas y qué NO vas a perseguir. Si el músculo no alcanza, elige una y gánala primero.",
  ],
  medio: [
    "Marcaste las TRES para dominar — cuidado: así no dominas ninguna. Vuelve y elige UNA (máximo dos). Tu equipo, clientes y colaboradores necesitan un solo destino para montarse en el mismo carro.",
    "Querer todo es el error #1 de estrategia. Elige dónde ganar y dilo fuerte: el foco es lo que alinea a toda tu empresa —agentes y empleados— hacia la misma meta.",
  ],
  sin: [
    "Aún no marcas dónde ganar. Elige tu esquina: sin un destino, tu equipo, clientes y colaboradores no saben hacia dónde remar. El primer paso es decidir.",
    "Nada elegido = nada dominado. Abre 'Escribir' y marca en qué vas a ser el MEJOR; de esa decisión cuelga todo lo demás de tu empresa.",
  ],
};

const EN: DomAdvice = {
  byType: {
    precio: [
      "You know where you win now: PRICE. Lead your team to obsess over cost — every dollar saved in operations is a customer won. Gather purchasing, finance and ops this week, set ONE efficiency goal, and let your agents prioritize every decision by it.",
      "Your car runs the volume-and-efficiency route. Get everyone on the same car: show the team the cost number to cut, give customers the 'always cheap' promise, and measure every process. Daily discipline is your edge.",
      "You win on price, not luxury. Say NO to anything that raises cost without raising value. Align collaborators and suppliers behind efficiency and repeat the goal until everyone knows it by heart.",
    ],
    calidad: [
      "You know where you win now: QUALITY. Lead your team so good is never enough — the best product wins. Invest in talent and continuous improvement, tell customers why it's worth more, and let your agents protect the standard on every delivery.",
      "Your car runs the excellence route. Get everyone on board: challenge the team to beat the product every quarter, educate the customer on the why of the price, and protect the brand. Premium is built, not improvised.",
      "You win by being the best, not the cheapest. Reject shortcuts that lower quality. Gather product and your best hands and set a standard no one else can match.",
    ],
    servicio: [
      "You know where you win now: SERVICE. Lead your team to know the customer better than anyone — the relationship IS the product. Empower your people to solve on the spot and measure loyalty, not just sales.",
      "Your car runs the relationship route. Get everyone on board: train the team on experience, listen to every customer and personalize. People stay where they're cared for.",
      "You win by how you treat, not how much you charge. Say NO to anything that depersonalizes. Line up service and sales behind one promise: every customer, treated as the only one.",
    ],
  },
  doble: [
    "You bet on TWO corners: possible, but costly. Make sure you have the muscle — people, cash and processes — to sustain both without going halfway. Gather your team and define which resources protect each one.",
    "Dominating two demands double the discipline. Get everyone on board with clarity: explain why both and what you will NOT chase. If the muscle isn't there, pick one and win it first.",
  ],
  medio: [
    "You marked all THREE to dominate — careful: that way you dominate none. Go back and pick ONE (two at most). Your team, customers and collaborators need a single destination to board the same car.",
    "Wanting it all is strategy mistake #1. Choose where to win and say it loud: focus is what aligns your whole company — agents and employees — toward the same goal.",
  ],
  sin: [
    "You haven't marked where to win yet. Pick your corner: with no destination, your team, customers and collaborators don't know which way to row. The first step is to decide.",
    "Nothing chosen = nothing dominated. Open 'Write' and mark where you'll be the BEST; everything else in your company hangs on that decision.",
  ],
};

export const domAdvice = (en: boolean): DomAdvice => (en ? EN : ES);
