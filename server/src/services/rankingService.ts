import type { NormalizedResult } from "../types/research.js";

const RELEVANCE_WEIGHT = 0.7;
const RECENCY_WEIGHT = 0.3;

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2);

const scoreRelevance = (item: NormalizedResult, keywords: string[]): number => {
  const haystack = `${item.title} ${item.summary}`.toLowerCase();
  const matched = keywords.filter((word) => haystack.includes(word));
  return keywords.length ? matched.length / keywords.length : 0;
};

const scoreRecency = (year: number): number => {
  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - year);
  return 1 / (1 + age);
};

export const rankAndSelect = (
  items: NormalizedResult[],
  disease: string,
  query: string,
  min = 5,
  max = 8,
): NormalizedResult[] => {
  const keywords = Array.from(
    new Set([...tokenize(disease), ...tokenize(query)]),
  );

  const scored = items.map((item) => {
    const relevance = scoreRelevance(item, keywords);
    const recency = scoreRecency(item.year);
    const score = relevance * RELEVANCE_WEIGHT + recency * RECENCY_WEIGHT;
    return { ...item, relevanceScore: score };
  });

  const sorted = scored.sort((a, b) => {
    if ((b.relevanceScore ?? 0) === (a.relevanceScore ?? 0)) {
      return b.year - a.year;
    }
    return (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0);
  });

  const preferred = sorted.slice(0, max);
  if (preferred.length >= min) {
    return preferred;
  }
  return sorted.slice(0, Math.min(sorted.length, min));
};
