import type { Archetype, BizKey } from "./dominio.business";

// 15 arquetipos con ejemplo REAL que ya sucedió + su consecuencia. Material de referencia, no instrucciones.
export const BIZ_ES: Record<BizKey, Archetype> = {
  sinDefinir: { name: "Sin definir", examples: "—", result: "Aún no eliges dónde ganar. Sin foco cualquiera te gana: elige al menos una esquina.", tone: "warn" },
  generalista: { name: "Generalista promedio", examples: "Sears (tardío) · JCPenney", result: "Promedio en todo = invisible. Sears quiso ser todo para todos y quebró. No seas quien lo repite.", tone: "bad" },
  precioCalidad: { name: "Excelencia Operativa con calidad", examples: "Costco · Aldi", result: "Precio bajo con calidad decente: fidelidad por valor. Exige escala y disciplina de costo brutal.", tone: "good" },
  precioServicio: { name: "Descuento con buen trato", examples: "Southwest · Trader Joe's", result: "Barato pero agradable. Southwest domina costo y aún así trata bien: raro y poderoso.", tone: "good" },
  precioPuro: { name: "Guerra de precios pura", examples: "Spirit Airlines · Dollar General", result: "Ganas solo por precio: margen delgado y cero lealtad si alguien baja más. Spirit vive al filo.", tone: "warn" },
  calidadServicio: { name: "Liderazgo de Producto premium", examples: "Apple · Mercedes-Benz", result: "El mejor producto, bien atendido. Apple cobra más y la gente hace fila. Protege el estándar.", tone: "good" },
  calidadPrecio: { name: "Calidad accesible", examples: "Toyota · Uniqlo", result: "Buena calidad a precio justo. Toyota ganó el mundo con fiabilidad sin lujo. Equilibrio difícil pero sólido.", tone: "good" },
  calidadPura: { name: "Producto de nicho / artesano", examples: "Rolex · Ferrari", result: "Calidad extrema para pocos. Rolex sacrifica volumen por prestigio. Nicho rentable, no masivo.", tone: "good" },
  servicioCalidad: { name: "Intimidad premium", examples: "Ritz-Carlton · Nordstrom", result: "Servicio y calidad de lujo. El Ritz cobra por la experiencia. Alto margen, volumen limitado.", tone: "good" },
  servicioPrecio: { name: "Servicio cercano y accesible", examples: "Chick-fil-A · Chewy", result: "Buen trato sin cobrar de más. Chick-fil-A lidera en servicio comiéndose al resto. Lealtad real.", tone: "good" },
  servicioPura: { name: "Relación pura / boutique", examples: "Banca privada · asesorías boutique", result: "Todo es la relación. Ganas por confianza, no por precio ni catálogo. Escala lento pero fiel.", tone: "good" },
  dobleValor: { name: "Valor imbatible (precio + calidad)", examples: "Costco · IKEA · Toyota", result: "Calidad a precio bajo: el sueño del cliente. Muy pocas lo logran; exige escala enorme. Sacrificas servicio.", tone: "warn" },
  dobleLujo: { name: "Lujo total (calidad + servicio)", examples: "Four Seasons · Apple Store", result: "Lo mejor, atendido como rey. Sacrificas precio: mercado premium, márgenes altos, volumen chico.", tone: "warn" },
  dobleConveniencia: { name: "Conveniencia masiva (precio + servicio)", examples: "Amazon", result: "Barato y con obsesión por el cliente. Amazon quemó caja años para lograrlo. Sostenerlo cuesta.", tone: "warn" },
  atrapado: { name: "Atrapado en el medio", examples: "Sears · Kmart · JCPenney", result: "Quisiste dominar las 3 y dominas 0. Kmart y Sears cayeron así: el especialista siempre te gana. No seas el próximo.", tone: "bad" },
};

export const BIZ_EN: Record<BizKey, Archetype> = {
  sinDefinir: { name: "Undefined", examples: "—", result: "You haven't chosen where to win. With no focus anyone beats you: pick at least one corner.", tone: "warn" },
  generalista: { name: "Average generalist", examples: "Sears (late) · JCPenney", result: "Average at everything = invisible. Sears tried to be everything and went bankrupt. Don't be the one who repeats it.", tone: "bad" },
  precioCalidad: { name: "Operational Excellence with quality", examples: "Costco · Aldi", result: "Low price with decent quality: loyalty through value. Demands scale and brutal cost discipline.", tone: "good" },
  precioServicio: { name: "Discount with a good touch", examples: "Southwest · Trader Joe's", result: "Cheap yet pleasant. Southwest dominates cost and still treats you well: rare and powerful.", tone: "good" },
  precioPuro: { name: "Pure price war", examples: "Spirit Airlines · Dollar General", result: "You win on price alone: thin margin and zero loyalty if someone goes lower. Spirit lives on the edge.", tone: "warn" },
  calidadServicio: { name: "Premium Product Leadership", examples: "Apple · Mercedes-Benz", result: "The best product, well served. Apple charges more and people line up. Protect the standard.", tone: "good" },
  calidadPrecio: { name: "Accessible quality", examples: "Toyota · Uniqlo", result: "Good quality at a fair price. Toyota won the world with reliability, no luxury. Hard balance but solid.", tone: "good" },
  calidadPura: { name: "Niche / artisan product", examples: "Rolex · Ferrari", result: "Extreme quality for a few. Rolex trades volume for prestige. Profitable niche, not mass market.", tone: "good" },
  servicioCalidad: { name: "Premium intimacy", examples: "Ritz-Carlton · Nordstrom", result: "Luxury service and quality. The Ritz charges for the experience. High margin, limited volume.", tone: "good" },
  servicioPrecio: { name: "Close, affordable service", examples: "Chick-fil-A · Chewy", result: "Great care without overcharging. Chick-fil-A leads on service and eats the rest. Real loyalty.", tone: "good" },
  servicioPura: { name: "Pure relationship / boutique", examples: "Private banking · boutique advisory", result: "It's all the relationship. You win on trust, not price or catalog. Scales slow but loyal.", tone: "good" },
  dobleValor: { name: "Unbeatable value (price + quality)", examples: "Costco · IKEA · Toyota", result: "Quality at low price: the customer's dream. Very few pull it off; demands huge scale. You sacrifice service.", tone: "warn" },
  dobleLujo: { name: "Total luxury (quality + service)", examples: "Four Seasons · Apple Store", result: "The best, served like royalty. You sacrifice price: premium market, high margins, small volume.", tone: "warn" },
  dobleConveniencia: { name: "Mass convenience (price + service)", examples: "Amazon", result: "Cheap with customer obsession. Amazon burned cash for years to get there. Sustaining it is costly.", tone: "warn" },
  atrapado: { name: "Stuck in the middle", examples: "Sears · Kmart · JCPenney", result: "You tried to dominate all 3 and dominate 0. Kmart and Sears fell this way: the specialist always beats you. Don't be next.", tone: "bad" },
};
