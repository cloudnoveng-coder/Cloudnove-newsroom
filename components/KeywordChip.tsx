"use client";

import type { Keyword } from "@/lib/types";

export default function KeywordChip({ keyword, onRemove }: { keyword: Keyword; onRemove?: (id: string) => void }) {
  return (
    <div className="group flex items-center gap-2 border border-line rounded-full pl-3 pr-2 py-1.5 bg-panel2">
      <span className="w-1.5 h-1.5 rounded-full bg-amber" />
      <span className="text-sm">{keyword.term}</span>
      {keyword.category && <span className="text-[10px] text-ash font-mono uppercase">{keyword.category}</span>}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(keyword.id);
          }}
          className="text-ash hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs px-1"
          aria-label={`Remove ${keyword.term}`}
        >
          ✕
        </button>
      )}
    </div>
  );
}
