"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SearchResult, Keyword } from "@/lib/types";
import KeywordChip from "@/components/KeywordChip";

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

export default function SearchPage() {
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedKeywords, setSavedKeywords] = useState<Keyword[]>([]);
  const [newKeyword, setNewKeyword] = useState("");

  async function loadKeywords() {
    const res = await fetch("/api/keywords").then((r) => r.json());
    setSavedKeywords((res.keywords ?? []).filter((k: Keyword) => k.active));
  }

  useEffect(() => {
    loadKeywords();
  }, []);

  async function addKeyword(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    const res = await fetch("/api/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ term: newKeyword.trim() })
    });
    if (res.ok) {
      setNewKeyword("");
      loadKeywords();
    }
  }

  async function removeKeyword(id: string) {
    await fetch("/api/keywords", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    loadKeywords();
  }

  async function runSearch(term: string) {
    if (!term.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: term.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Search failed");
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-ash hover:text-amber text-sm">← Dashboard</Link>
      </div>

      <h1 className="font-display text-2xl font-bold mb-1">Search intelligence</h1>
      <p className="text-ash text-sm mb-6">Enter a keyword to pull recent signals and generate a Cloudnove-style analysis.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(keyword);
        }}
        className="flex gap-2 mb-3"
      >
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="e.g. OpenAI, Nigeria fintech, AI agents…"
          className="cn-input flex-1"
        />
        <button type="submit" disabled={loading} className="cn-btn-primary">
          {loading ? "Scanning…" : "Search"}
        </button>
      </form>

      <div className="mb-10">
        <div className="flex flex-wrap gap-2 mb-3">
          {savedKeywords.map((k) => (
            <div
              key={k.id}
              onClick={() => {
                setKeyword(k.term);
                runSearch(k.term);
              }}
              className="cursor-pointer"
            >
              <KeywordChip keyword={k} onRemove={removeKeyword} />
            </div>
          ))}
          {savedKeywords.length === 0 && <p className="text-sm text-ash">No saved keywords yet — add one below.</p>}
        </div>
        <form onSubmit={addKeyword} className="flex gap-2 max-w-xs">
          <input
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="Save a keyword…"
            className="cn-input flex-1 text-xs py-1.5"
          />
          <button type="submit" className="cn-btn-ghost text-xs px-3">Save</button>
        </form>
      </div>

      {error && <div className="cn-panel border-red-500/40 p-4 text-sm text-red-400 mb-6">{error}</div>}

      {loading && (
        <div className="space-y-3">
          <div className="h-4 bg-panel2 rounded animate-pulse2 w-1/3" />
          <div className="h-24 bg-panel2 rounded animate-pulse2" />
          <div className="h-24 bg-panel2 rounded animate-pulse2" />
        </div>
      )}

      {result && (
        <div className="space-y-10">
          <section>
            <h2 className="cn-eyebrow mb-3">Top stories</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {result.topStories.length === 0 && <p className="text-sm text-ash">No matching stories found in the current feed set.</p>}
              {result.topStories.map((s, i) => (
                <a
                  key={i}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="cn-panel p-4 block hover:border-amber/50 transition-colors"
                >
                  <p className="text-sm font-medium leading-snug mb-1">{s.title}</p>
                  <p className="text-[11px] text-ash">{s.source}{s.publishedAt ? ` · ${new Date(s.publishedAt).toLocaleDateString()}` : ""}</p>
                </a>
              ))}
            </div>
          </section>

          <section className="grid md:grid-cols-3 gap-4">
            <div className="cn-panel p-4 md:col-span-1">
              <p className="cn-eyebrow mb-2">AI summary</p>
              <p className="text-sm leading-relaxed">{result.aiSummary}</p>
            </div>
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-2">Market impact</p>
              <p className="text-sm leading-relaxed">{result.marketImpact}</p>
            </div>
            <div className="cn-panel p-4">
              <p className="cn-eyebrow mb-2">Founder insight</p>
              <p className="text-sm leading-relaxed">{result.founderInsight}</p>
            </div>
          </section>

          <section>
            <h2 className="cn-eyebrow mb-3">Content drafts</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <CopyBlock label="X thread" text={result.contentDrafts.xThread} />
              <CopyBlock label="LinkedIn post" text={result.contentDrafts.linkedinPost} />
              <CopyBlock label="Newsletter paragraph" text={result.contentDrafts.newsletterParagraph} />
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
