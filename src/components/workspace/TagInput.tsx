"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
}

export function TagInput({ value, onChange, suggestions }: Props) {
  const [input, setInput] = useState("");

  const add = (raw: string) => {
    const v = raw.trim().replace(/^#/, "");
    if (!v) return;
    if (!value.includes(v)) onChange([...value, v]);
    setInput("");
  };
  const remove = (t: string) => onChange(value.filter((x) => x !== t));

  const matches = input.trim()
    ? suggestions
        .filter(
          (s) =>
            !value.includes(s) && s.toLowerCase().includes(input.toLowerCase().replace(/^#/, "")),
        )
        .slice(0, 6)
    : [];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {value.map((t) => (
        <Badge key={t} variant="secondary" className="gap-1 font-mono text-[11px]">
          #{t}
          <button
            onClick={() => remove(t)}
            className="opacity-60 hover:opacity-100"
            aria-label={`Remove ${t}`}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      <div className="relative">
        <div className="flex items-center gap-1">
          <Plus className="size-3 text-ink-subtle" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                add(input);
              }
              if (e.key === "Backspace" && !input && value.length) {
                remove(value[value.length - 1]);
              }
            }}
            onBlur={() => add(input)}
            placeholder="add tag"
            className="w-24 bg-transparent font-mono text-xs outline-none placeholder:text-ink-tertiary"
          />
        </div>
        {matches.length > 0 && (
          <div className="absolute left-0 top-7 z-20 min-w-32 rounded-md border border-hairline bg-popover p-1 shadow-lg">
            {matches.map((s) => (
              <button
                key={s}
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(s);
                }}
                className="block w-full rounded px-2 py-1 text-left font-mono text-xs text-ink-muted hover:bg-accent hover:text-foreground"
              >
                #{s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
