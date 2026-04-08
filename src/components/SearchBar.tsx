"use client";

interface SearchBarProps {
  query: string;
  onChange: (query: string) => void;
  onFocus?: () => void;
}

export default function SearchBar({ query, onChange, onFocus }: SearchBarProps) {
  return (
    <input
      type="text"
      value={query}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      placeholder="Search documents..."
      className="w-full rounded-lg border border-border bg-surface px-4 py-2 text-sm text-foreground placeholder-foreground/40 outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
    />
  );
}
