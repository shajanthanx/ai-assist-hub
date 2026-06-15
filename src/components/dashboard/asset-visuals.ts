import { BookOpen, Bot, Code2, FileText, Scale, Settings2, Sparkles } from "lucide-react";
import { ASSET_TYPE_META, type AssetType } from "@/lib/workspace/types";

/**
 * Resolve the `ASSET_TYPE_META[t].icon` string to its lucide component.
 */
export const ICONS: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  Sparkles,
  Bot,
  FileText,
  Scale,
  BookOpen,
  Settings2,
  Code2,
};

export function iconFor(t: AssetType) {
  return ICONS[ASSET_TYPE_META[t].icon];
}

/**
 * Literal Tailwind class strings per asset type. These are written out in full
 * (no template interpolation) so the Tailwind v4 JIT scanner emits them — the
 * same reason `types.ts` documents the literal `bg-asset-*` fragments. Building
 * them as `bg-${ASSET_TW[t]}/15` at runtime would be invisible to the scanner.
 */
export const TINT_BG: Record<AssetType, string> = {
  prompt: "bg-asset-prompt/15",
  agent: "bg-asset-agent/15",
  template: "bg-asset-template/15",
  rule: "bg-asset-rule/15",
  knowledge: "bg-asset-knowledge/15",
  configuration: "bg-asset-config/15",
  snippet: "bg-asset-snippet/15",
};

export const TINT_TEXT: Record<AssetType, string> = {
  prompt: "text-asset-prompt",
  agent: "text-asset-agent",
  template: "text-asset-template",
  rule: "text-asset-rule",
  knowledge: "text-asset-knowledge",
  configuration: "text-asset-config",
  snippet: "text-asset-snippet",
};

export const TINT_DOT: Record<AssetType, string> = {
  prompt: "bg-asset-prompt",
  agent: "bg-asset-agent",
  template: "bg-asset-template",
  rule: "bg-asset-rule",
  knowledge: "bg-asset-knowledge",
  configuration: "bg-asset-config",
  snippet: "bg-asset-snippet",
};
