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

export interface IWebAgentTrainer {
  clientReply(toneId: string, history: Turn[], locale: string): Promise<string>;
  distill(toneId: string, history: Turn[], locale: string): Promise<string>;
}
