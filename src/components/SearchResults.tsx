"use client";

import { useEffect, useState, useRef } from "react";
import { search, SearchResult } from "@/lib/search";

interface SearchResultsProps {
  query: string;
  onClose: () => void;
}

export default function SearchResults({ query, onClose }: SearchResultsProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    search(query).then((r) => {
      if (!cancelled) {
        setResults(r);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  if (query.length < 2) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 right-0 mt-2 max-h-96 overflow-y-auto rounded-lg border border-border bg-surface shadow-xl"
    >
      {loading && (
        <div className="p-4 text-sm text-foreground/50">Searching…</div>
      )}
      {!loading && results.length === 0 && (
        <div className="p-4 text-sm text-foreground/50">No results found.</div>
      )}
      {results.map((r) => (
        <a
          key={r.filename}
          href={`/pdfs/${r.filename}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between border-b border-border px-4 py-3 transition-colors last:border-b-0 hover:bg-surface-hover"
        >
          <div>
            <div className="font-medium text-foreground">{r.title}</div>
            <div className="mt-0.5 text-xs text-foreground/50">
              {r.filename}
            </div>
          </div>
          <span className="ml-3 shrink-0 rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary-light">
            {r.relevance}%
          </span>
        </a>
      ))}
    </div>
  );
}
