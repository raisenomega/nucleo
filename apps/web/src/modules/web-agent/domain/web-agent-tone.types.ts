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
