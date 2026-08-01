import type { NarrativeCluster } from "@/lib/narrative";

export default function NarrativePanel({ dominant }: { dominant: NarrativeCluster | null }) {
  if (!dominant) {
    return (
      <div className="cn-panel p-4">
        <p className="cn-eyebrow mb-2">Dominant narrative</p>
        <p className="text-sm text-ash">Not enough corroborating signals yet — check back after the next refresh.</p>
      </div>
    );
  }

  return (
    <div className="cn-panel p-4 border-amber/30">
      <div className="flex items-center justify-between mb-2">
        <p className="cn-eyebrow text-amber">Dominant narrative</p>
        <span className="font-mono text-[11px] text-ash">{dominant.signalCount} sources · score {dominant.totalScore}</span>
      </div>
      <p className="font-display text-lg font-bold leading-snug mb-2">{dominant.headline}</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {dominant.keyTerms.map((t) => (
          <span key={t} className="font-mono text-[10px] uppercase border border-line rounded px-1.5 py-0.5 text-ash">{t}</span>
        ))}
      </div>
      <div className="space-y-1">
        {dominant.signals.slice(0, 5).map((s, i) => (
          <a key={i} href={s.url} target="_blank" rel="noreferrer" className="block text-xs text-ash hover:text-amber transition-colors truncate">
            · {s.title} — {s.sourceLabel}
          </a>
        ))}
      </div>
    </div>
  );
}
