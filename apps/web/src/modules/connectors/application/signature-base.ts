// Base compartida de la firma: tipos, escape HTML e iconos SVG inline (degradan a texto si el cliente los quita).
export type Social = { label: string; url: string };
export type Template = "classic" | "modern";
export type SigInput = {
  name: string; title: string; phone: string; socials: Social[];
  department: string; email: string; address: string;
  company: string; companyPhone: string; avatar: string; logo: string; primary: string; accent: string;
};

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] ?? c));

const PATHS: Record<string, string> = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.4-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.8 2z",
  mail: "M4 4h16v16H4zM22 6l-10 7L2 6",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 10a2 2 0 1 0 0-.1z",
};

export const svgIcon = (kind: keyof typeof PATHS, color: string) =>
  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${esc(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:6px">`
  + `<path d="${PATHS[kind]}"/></svg>`;
