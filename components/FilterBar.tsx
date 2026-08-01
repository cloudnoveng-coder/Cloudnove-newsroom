"use client";

import { ENTITIES } from "@/data/entities";

export default function FilterBar({
  entityFilter,
  setEntityFilter,
  query,
  setQuery
}: {
  entityFilter: string;
  setEntityFilter: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter feed…"
        className="cn-input w-44 text-xs py-1.5"
      />
      <select
        value={entityFilter}
        onChange={(e) => setEntityFilter(e.target.value)}
        className="cn-input text-xs py-1.5"
      >
        <option value="">All entities</option>
        <option value="general">General</option>
        {ENTITIES.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>
    </div>
  );
}
