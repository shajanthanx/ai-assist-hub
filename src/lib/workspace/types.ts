export const ASSET_TYPES = [
  "prompt",
  "agent",
  "template",
  "rule",
  "knowledge",
  "configuration",
  "snippet",
] as const;

export type AssetType = (typeof ASSET_TYPES)[number];

export interface Asset {
  id: string;
  type: AssetType;
  title: string;
  content: string;
  tags: string[];
  collectionId: string | null;
  folder: string | null; // simple string path like "Engineering/Code Review"
  createdAt: number;
  updatedAt: number;
}

export interface AssetVersion {
  id: string;
  assetId: string;
  content: string;
  title: string;
  createdAt: number;
}

export interface Collection {
  id: string;
  name: string;
  color?: string;
  createdAt: number;
}

export const ASSET_TYPE_META: Record<AssetType, { label: string; color: string; icon: string }> = {
  prompt: { label: "Prompt", color: "var(--asset-prompt)", icon: "Sparkles" },
  agent: { label: "Agent", color: "var(--asset-agent)", icon: "Bot" },
  template: { label: "Template", color: "var(--asset-template)", icon: "FileText" },
  rule: { label: "Rule", color: "var(--asset-rule)", icon: "Scale" },
  knowledge: { label: "Knowledge", color: "var(--asset-knowledge)", icon: "BookOpen" },
  configuration: { label: "Configuration", color: "var(--asset-config)", icon: "Settings2" },
  snippet: { label: "Snippet", color: "var(--asset-snippet)", icon: "Code2" },
};

/**
 * Literal Tailwind color-fragment per asset type, so concrete class names like
 * `bg-asset-prompt` / `text-asset-prompt` / `border-asset-prompt` appear in the
 * source for the Tailwind v4 JIT scanner. Build classes as `bg-${ASSET_TW[t]}`.
 */
export const ASSET_TW: Record<AssetType, string> = {
  prompt: "asset-prompt",
  agent: "asset-agent",
  template: "asset-template",
  rule: "asset-rule",
  knowledge: "asset-knowledge",
  configuration: "asset-config",
  snippet: "asset-snippet",
};
