"use client";

export default function TickerBar({
  signalsLastHour,
  totalSignals,
  sourcesLive,
  sourcesTotal,
  accelerating,
  lastRefreshed,
  refreshing,
  onRefresh
}: {
  signalsLastHour: number;
  totalSignals: number;
  sourcesLive: number;
  sourcesTotal: number;
  accelerating: number;
  lastRefreshed: Date | null;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <div className="cn-panel flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3 font-mono text-xs">
      <div className="flex items-center gap-2">
        <div className="cn-radar" />
        <span className="text-ash uppercase tracking-wider">Live</span>
      </div>

      <div>
        <span className="text-ash">LAST HOUR </span>
        <span className="text-paper font-semibold">{signalsLastHour}</span>
      </div>
      <div>
        <span className="text-ash">SIGNALS </span>
        <span className="text-paper font-semibold">{totalSignals}</span>
      </div>
      <div>
        <span className="text-ash">SOURCES </span>
        <span className={sourcesLive === sourcesTotal ? "text-up font-semibold" : "text-amber font-semibold"}>
          {sourcesLive}/{sourcesTotal}
        </span>
      </div>
      <div>
        <span className="text-ash">ACCELERATING </span>
        <span className="text-up font-semibold">{accelerating}</span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span className="text-ash">
          {lastRefreshed ? `updated ${lastRefreshed.toLocaleTimeString()}` : "not yet refreshed"}
        </span>
        <button onClick={onRefresh} disabled={refreshing} className="cn-btn-ghost text-[11px] px-2 py-1">
          {refreshing ? "Refreshing…" : "Refresh now"}
        </button>
      </div>
    </div>
  );
}
