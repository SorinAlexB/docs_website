export interface SearchResult {
  filename: string;
  title: string;
  relevance: number; // percentage 0-100
}

interface IndexEntry {
  filename: string;
  title: string;
  wordFreq: Record<string, number>;
  totalWords: number;
}

let indexCache: IndexEntry[] | null = null;

async function loadIndex(): Promise<IndexEntry[]> {
  if (indexCache) return indexCache;
  try {
    const res = await fetch("/search-index.json");
    indexCache = await res.json();
    return indexCache!;
  } catch {
    return [];
  }
}

function countOccurrences(text: string, term: string): number {
  const lower = text.toLowerCase();
  const t = term.toLowerCase();
  let count = 0;
  let pos = 0;
  while ((pos = lower.indexOf(t, pos)) !== -1) {
    count++;
    pos += t.length;
  }
  return count;
}

function getContentHits(wordFreq: Record<string, number>, term: string): number {
  const t = term.toLowerCase();
  let hits = 0;
  for (const [word, count] of Object.entries(wordFreq)) {
    if (word.includes(t)) {
      hits += count;
    }
  }
  return hits;
}

export async function search(query: string): Promise<SearchResult[]> {
  const index = await loadIndex();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  if (terms.length === 0) return [];

  const scored = index
    .map((entry) => {
      let totalScore = 0;
      for (const term of terms) {
        const filenameHits = countOccurrences(entry.filename, term);
        const titleHits = countOccurrences(entry.title, term);
        const contentHits = getContentHits(entry.wordFreq, term);
        totalScore += filenameHits * 3 + titleHits * 2 + contentHits;
      }
      const totalWords = entry.totalWords || 1;
      const relevance = Math.min(
        100,
        Math.round((totalScore / totalWords) * 1000)
      );
      return { filename: entry.filename, title: entry.title, relevance };
    })
    .filter((r) => r.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance);

  return scored;
}
