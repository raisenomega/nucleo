import type { Sev } from "../plan.types";

export const INPUT = "w-full rounded-md border border-border bg-background p-2 text-sm text-foreground outline-none focus:border-primary";
export const ADD_BTN = "inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs font-bold text-foreground hover:bg-secondary";
export const DOTS: Record<Sev, string> = { verde: "bg-emerald-500", ambar: "bg-amber-500", rojo: "bg-rose-500" };
