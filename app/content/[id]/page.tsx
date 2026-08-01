"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ContentItem } from "@/lib/types";

function CopyBlock({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="cn-panel p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="cn-eyebrow">{label}</p>
        <button
          onClick={() => {
            navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="text-[11px] text-ash hover:text-amber transition-colors"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <p className="text-sm whitespace-pre-line leading-relaxed">{text}</p>
    </div>
  );
}

export default function ContentDetailPage({ params }: { params: { id: string } }) {
  const [item, setItem] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/content?id=${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.content) throw new Error("Content package not found");
        setItem(data.content);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  function downloadMarkdown() {
    if (!item) return;
    const md = [
      `# ${item.title}`,
      "",
      `_${new Date(item.created_at).toLocaleString()}_`,
      "",
      "## Summary", item.summary, "",
      "## Why it matters", item.why_it_matters, "",
      "## Startup impact", item.startup_impact, "",
      "## Cloudnove angle", item.cloudnove_angle, "",
      "## X post", item.x_post, "",
      "## Thread outline", item.thread_outline, "",
      "## LinkedIn post", item.linkedin_post, "",
      "## Instagram caption", item.instagram_caption, "",
      "## Newsletter draft", item.newsletter_draft, "",
      "## Sources", ...item.source_urls.map((u) => `- ${u}`)
    ].join("\n");

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.title.slice(0, 60).replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase() || "content-brief"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-ash hover:text-amber text-sm">← Dashboard</Link>
        {item && (
          <button onClick={downloadMarkdown} className="cn-btn-ghost text-xs">
            Export Markdown
          </button>
        )}
      </div>

      {loading && <p className="text-sm text-ash mt-6">Loading…</p>}
      {error && <p className="text-sm text-down mt-6">{error}</p>}

      {item && (
        <div className="mt-6 space-y-8">
          <header>
            <p className="cn-eyebrow mb-2">{new Date(item.created_at).toLocaleString()}</p>
            <h1 className="font-display text-2xl font-bold leading-tight">{item.title}</h1>
            {item.source_urls[0] && (
              <a href={item.source_urls[0]} target="_blank" rel="noreferrer" className="text-xs text-wire hover:underline">
                Original source →
              </a>
            )}
          </header>

          <section className="grid md:grid-cols-2 gap-4">
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-2">Summary</p>
              <p className="text-sm leading-relaxed">{item.summary}</p>
            </div>
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-2">Why it matters</p>
              <p className="text-sm leading-relaxed">{item.why_it_matters}</p>
            </div>
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-2">Startup impact</p>
              <p className="text-sm leading-relaxed">{item.startup_impact}</p>
            </div>
            <div className="cn-panel p-4 border-amber/30">
              <p className="cn-eyebrow mb-2 text-amber">Cloudnove angle</p>
              <p className="text-sm leading-relaxed">{item.cloudnove_angle}</p>
            </div>
          </section>

          <section>
            <h2 className="cn-eyebrow mb-3">Content drafts</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <CopyBlock label="X post" text={item.x_post} />
              <CopyBlock label="Thread outline" text={item.thread_outline} />
              <CopyBlock label="LinkedIn post" text={item.linkedin_post} />
              <CopyBlock label="Instagram caption" text={item.instagram_caption} />
              <CopyBlock label="Newsletter draft" text={item.newsletter_draft} />
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
