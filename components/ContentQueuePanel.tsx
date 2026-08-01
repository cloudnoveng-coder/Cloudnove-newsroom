import Link from "next/link";
import type { ContentItem } from "@/lib/types";

export default function ContentQueuePanel({ items }: { items: ContentItem[] }) {
  return (
    <div className="cn-panel p-4">
      <p className="cn-eyebrow mb-3">Content queue</p>
      <div className="space-y-2">
        {items.length === 0 && <p className="text-sm text-ash">Nothing generated yet — hit Generate on a signal.</p>}
        {items.map((item) => (
          <Link key={item.id} href={`/content/${item.id}`} className="block hover:border-amber/50 border border-transparent rounded-md p-2 -mx-2 transition-colors">
            <p className="text-sm font-medium leading-snug line-clamp-2">{item.title}</p>
            <p className="text-[11px] text-ash mt-0.5 font-mono">{new Date(item.created_at).toLocaleString()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
