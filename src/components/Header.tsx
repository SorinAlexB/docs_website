"use client";

import { useState } from "react";
import SearchBar from "./SearchBar";
import SearchResults from "./SearchResults";

export default function Header() {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="/" className="text-xl font-bold text-primary-light">
          📄 DocHub
        </a>
        <div className="relative w-full max-w-md ml-4">
          <SearchBar
            query={query}
            onChange={(q) => {
              setQuery(q);
              setShowResults(q.length > 0);
            }}
            onFocus={() => query.length > 0 && setShowResults(true)}
          />
          {showResults && (
            <SearchResults query={query} onClose={() => setShowResults(false)} />
          )}
        </div>
      </div>
    </header>
  );
}
