import type { ScoredSignal } from "@/lib/signals";
import { ENTITIES, getEntity } from "@/data/entities";

export type EntityTimelineEvent = {
  title: string;
  url: string;
  sourceType: ScoredSignal["sourceType"];
  sourceLabel: string;
  publishedAt: string | null;
  score: number;
};

export type EntityTimeline = {
  entityId: string;
  entityName: string;
  events: EntityTimelineEvent[];
  activeSourceTypes: ScoredSignal["sourceType"][];
  coordinatedActivity: boolean; // true when multiple source types fired within a tight window
};

// Merges every signal tagged to an entity — blog post, YouTube upload, GitHub
// release — into one time-ordered timeline. This is the feature that
// differentiates Cloudnove: seeing that OpenAI posted on its blog, dropped a
// YouTube video, and cut a GitHub release within the same few hours is a much
// stronger signal than any one of those alone.
export function buildEntityTimeline(entityId: string, signals: ScoredSignal[]): EntityTimeline | null {
  const entity = getEntity(entityId);
  if (!entity) return null;

  const events = signals
    .filter((s) => s.entityId === entityId)
    .map((s) => ({
      title: s.title,
      url: s.url,
      sourceType: s.sourceType,
      sourceLabel: s.sourceLabel,
      publishedAt: s.publishedAt,
      score: s.score
    }))
    .sort((a, b) => {
      const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return db - da;
    });

  const activeSourceTypes = Array.from(new Set(events.map((e) => e.sourceType)));

  // Coordinated activity: 2+ distinct source types with events inside a 12h window.
  let coordinatedActivity = false;
  for (let i = 0; i < events.length; i++) {
    const a = events[i];
    if (!a.publishedAt) continue;
    const aTime = new Date(a.publishedAt).getTime();
    const nearbyTypes = new Set([a.sourceType]);
    for (const b of events) {
      if (!b.publishedAt || b === a) continue;
      const bTime = new Date(b.publishedAt).getTime();
      if (Math.abs(aTime - bTime) <= 12 * 3_600_000) nearbyTypes.add(b.sourceType);
    }
    if (nearbyTypes.size >= 2) {
      coordinatedActivity = true;
      break;
    }
  }

  return {
    entityId,
    entityName: entity.name,
    events,
    activeSourceTypes,
    coordinatedActivity
  };
}

export function buildAllEntityTimelines(signals: ScoredSignal[]): EntityTimeline[] {
  return ENTITIES.map((e) => buildEntityTimeline(e.id, signals)).filter(
    (t): t is EntityTimeline => t !== null && t.events.length > 0
  );
}

// "Which companies are accelerating" — entities whose signal count in the
// last N hours is meaningfully above their count in the prior window.
export function acceleratingEntities(signals: ScoredSignal[], windowHours = 24) {
  const now = Date.now();
  const recentCutoff = now - windowHours * 3_600_000;
  const priorCutoff = now - windowHours * 2 * 3_600_000;

  const counts: Record<string, { recent: number; prior: number }> = {};
  for (const s of signals) {
    if (s.entityId === "general" || !s.publishedAt) continue;
    const t = new Date(s.publishedAt).getTime();
    counts[s.entityId] ??= { recent: 0, prior: 0 };
    if (t >= recentCutoff) counts[s.entityId].recent++;
    else if (t >= priorCutoff) counts[s.entityId].prior++;
  }

  return Object.entries(counts)
    .map(([entityId, c]) => ({
      entityId,
      entityName: getEntity(entityId)?.name ?? entityId,
      recent: c.recent,
      prior: c.prior,
      delta: c.recent - c.prior
    }))
    .filter((e) => e.recent > 0)
    .sort((a, b) => b.delta - a.delta || b.recent - a.recent);
}
