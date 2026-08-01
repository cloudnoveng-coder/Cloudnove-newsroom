import type { Signal } from "@/lib/types";

export default function EditorialRecommendations({ picks }: { picks: Signal[] }) {
  return (
    <div className="cn-panel p-4 border-wire/30">
      <p className="cn-eyebrow text-wire mb-3">Publish today</p>
      <div className="space-y-3">
        {picks.length === 0 && <p className="text-sm text-ash">No standout picks yet — waiting on more signal.</p>}
        {picks.map((s, i) => (
          <div key={s.id} className="flex items-start gap-2">
            <span className="font-mono text-[11px] text-wire mt-0.5">{i + 1}</span>
            <div className="min-w-0">
              <a href={s.url} target="_blank" rel="noreferrer" className="text-sm font-medium leading-snug hover:text-amber transition-colors">
                {s.title}
              </a>
              <p className="text-[11px] text-ash font-mono mt-0.5">{s.source_label} · score {s.score?.toFixed(1) ?? "—"}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
