// Tono de venta del agente (T.1b). name + cuándo usarlo + ADN (estilo editable).
export type ToneItem = {
  id: string;
  name: string;
  whenToUse: string | null;
  adn: string | null;
  active: boolean;
};

export type ToneInput = {
  name: string;
  whenToUse: string | null;
  adn: string | null;
};

export interface IWebAgentTonesRepository {
  list(): Promise<ToneItem[]>;
  create(input: ToneInput): Promise<void>;
  update(id: string, input: ToneInput): Promise<void>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}

// Entrenador (T.2): la IA hace de cliente y destila el ADN del vendedor.
export type Turn = { from: "client" | "seller"; text: string };

// Resultado del entrenador: texto + error LEGIBLE (null = ok). El error se MUESTRA en la UI (fin del "no veo respuesta").
export type TrainerReply = { text: string; error: string | null };

export interface IWebAgentTrainer {
  clientReply(toneId: string, clientType: string, history: Turn[], locale: string): Promise<TrainerReply>;
  distill(toneId: string, history: Turn[], locale: string): Promise<TrainerReply>;
}
