// Central place describing Cloudnove's automation cadence. vercel.json's cron
// entries are the actual trigger; this file is the single source of truth
// the UI reads from so the "Automation" panel never drifts out of sync with
// what's actually scheduled.
export const AUTOMATION_SCHEDULE = {
  refresh: {
    label: "Signal refresh",
    cadence: "Every 15 minutes",
    endpoint: "/api/refresh",
    description: "Sweeps every source in the registry, scores and dedupes new signals, updates narrative clusters."
  },
  dailyBrief: {
    label: "Daily intelligence brief",
    cadence: "Once daily, 07:00 UTC",
    endpoint: "/api/refresh?brief=true",
    description: "Compiles the prior 24h's top narrative and top signals into one exportable brief."
  },
  sourceHealthCheck: {
    label: "Source health check",
    cadence: "Runs on every refresh",
    endpoint: "/api/sources",
    description: "Each refresh records which sources succeeded/failed so dead feeds surface in the Source manager."
  }
} as const;
