"use client";

type EntityRosterItem = {
  id: string;
  name: string;
  category: string;
  eventCount: number;
  coordinatedActivity: boolean;
  lastEventAt: string | null;
};

type Accelerating = { entityId: string; entityName: string; recent: number; prior: number; delta: number };

export default function EntityTimelinePanel({ roster, accelerating }: { roster: EntityRosterItem[]; accelerating: Accelerating[] }) {
  const active = [...roster].filter((e) => e.eventCount > 0).sort((a, b) => b.eventCount - a.eventCount).slice(0, 8);

  return (
    <div className="cn-panel p-4">
      <p className="cn-eyebrow mb-3">Entity timelines</p>

      {accelerating.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] text-ash uppercase font-mono mb-1.5">Accelerating</p>
          <div className="space-y-1">
            {accelerating.slice(0, 4).map((a) => (
              <div key={a.entityId} className="flex items-center justify-between text-xs">
                <span>{a.entityName}</span>
                <span className="font-mono text-up">+{a.delta}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-ash uppercase font-mono mb-1.5">Most active</p>
      <div className="space-y-2">
        {active.length === 0 && <p className="text-sm text-ash">No entity activity yet.</p>}
        {active.map((e) => (
          <a key={e.id} href={`/entities?focus=${e.id}`} className="flex items-center justify-between hover:text-amber transition-colors">
            <span className="text-sm flex items-center gap-1.5">
              {e.coordinatedActivity && <span className="w-1.5 h-1.5 rounded-full bg-wire" title="Coordinated multi-source activity" />}
              {e.name}
            </span>
            <span className="font-mono text-xs text-ash">{e.eventCount}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
