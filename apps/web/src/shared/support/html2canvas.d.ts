// Declaración ambiente mínima para html2canvas@1.4.1 (su package.json no expone "types").
// Solo las opciones que Núcleo usa — cero `any`, superficie tipada y acotada.
declare module "html2canvas" {
  export interface Html2CanvasOptions {
    scale?: number;
    backgroundColor?: string | null;
    logging?: boolean;
    useCORS?: boolean;
    width?: number;
    height?: number;
    windowWidth?: number;
    windowHeight?: number;
    ignoreElements?: (element: Element) => boolean;
  }
  const html2canvas: (element: HTMLElement, options?: Html2CanvasOptions) => Promise<HTMLCanvasElement>;
  export default html2canvas;
}
