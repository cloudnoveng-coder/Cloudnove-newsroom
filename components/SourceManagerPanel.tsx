type SourceWithHealth = {
  id: string;
  label: string;
  type: string;
  entityName: string;
  health: { ok: boolean; item_count: number; checked_at: string; error: string | null } | null;
};

export default function SourceManagerPanel({ sources }: { sources: SourceWithHealth[] }) {
  const live = sources.filter((s) => s.health?.ok).length;
  const errored = sources.filter((s) => s.health && !s.health.ok);

  return (
    <div className="cn-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="cn-eyebrow">Source manager</p>
        <span className="font-mono text-[11px] text-ash">{live}/{sources.length} live</span>
      </div>

      <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
        {sources.map((s) => (
          <div key={s.id} className="flex items-center justify-between text-xs py-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${!s.health ? "bg-ash" : s.health.ok ? "bg-up" : "bg-down"}`} />
              <span className="truncate">{s.label}</span>
            </div>
            <span className="font-mono text-[10px] text-ash uppercase shrink-0">{s.type}</span>
          </div>
        ))}
      </div>

      {errored.length > 0 && (
        <p className="text-[11px] text-down mt-2">{errored.length} source{errored.length > 1 ? "s" : ""} failing — check feed URLs in data/sources.ts</p>
      )}
    </div>
  );
}
