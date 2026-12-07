// Casos reales de alineación de la pirámide (valores→propósito→ejecución) vs colapso por incoherencia. Ilustrativos.
export type Caso = { name: string; note: string };

const ES = {
  win: [
    { name: "Amazon", note: "Principios claros → obsesión por el cliente → mecanismos diarios. Cada nivel sostiene al de arriba." },
    { name: "Southwest", note: "Propósito simple y ejecución consistente por décadas: la pirámide no se movió." },
    { name: "Patagonia", note: "Valores y propósito tan alineados que filtran cada decisión del negocio." },
  ] as Caso[],
  lose: [
    { name: "Enron", note: "Pregonaba Respeto e Integridad mientras cometía fraude. Valores incoherentes = colapso; $74 mil millones en humo." },
    { name: "WeWork", note: "Propósito grandioso ('elevar la consciencia del mundo') sin ejecución ni rendición de cuentas. De $47B a la quiebra." },
    { name: "Theranos", note: "Meta audaz sin un 'cómo' real que la sostuviera. La pirámide sin base se derrumbó en fraude." },
  ] as Caso[],
};

const EN: typeof ES = {
  win: [
    { name: "Amazon", note: "Clear principles → customer obsession → daily mechanisms. Each level holds up the one above." },
    { name: "Southwest", note: "Simple purpose and consistent execution for decades: the pyramid never moved." },
    { name: "Patagonia", note: "Values and purpose so aligned they filter every business decision." },
  ] as Caso[],
  lose: [
    { name: "Enron", note: "Preached Respect and Integrity while committing fraud. Incoherent values = collapse; $74 billion gone." },
    { name: "WeWork", note: "Grand purpose ('elevate the world's consciousness') with no execution or accountability. From $47B to bankruptcy." },
    { name: "Theranos", note: "A bold goal with no real 'how' to hold it. A pyramid with no base collapsed into fraud." },
  ] as Caso[],
};

export type PilarCasesData = typeof ES;
export const pilarCases = (en: boolean): PilarCasesData => (en ? EN : ES);
