import {
  TrendingUp, ClipboardList, Search, Calculator, Landmark, HandCoins, Banknote, ShoppingCart,
  HeartHandshake, Gauge, Compass, Truck, Users, ShoppingBag, Boxes, HardHat, Scale, Ship, Globe,
  BarChart3, Briefcase, Bot, type LucideIcon,
} from "lucide-react";

// Resuelve el nombre lucide (columna icon de agents_catalog) a su componente. Fallback: Bot.
const AGENT_ICON: Record<string, LucideIcon> = {
  TrendingUp, ClipboardList, Search, Calculator, Landmark, HandCoins, Banknote, ShoppingCart,
  HeartHandshake, Gauge, Compass, Truck, Users, ShoppingBag, Boxes, HardHat, Scale, Ship, Globe,
  BarChart3, Briefcase, Bot,
};

export const agentIcon = (name: string): LucideIcon => AGENT_ICON[name] ?? Bot;
