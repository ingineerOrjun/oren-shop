/** Recent + popular searches (client-only). Recent lives in localStorage. */

const KEY = "oren:recent-searches";
const MAX = 6;

/** Curated popular searches (analytics-driven later). */
export const POPULAR_SEARCHES = ["earbuds", "kettle", "backpack", "yoga mat", "kurti"];

export function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): void {
  const q = query.trim();
  if (!q) return;
  try {
    const next = [q, ...getRecentSearches().filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — non-critical */
  }
}

export function clearRecentSearches(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
