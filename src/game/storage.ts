// Progress in localStorage. Every call is guarded: with storage blocked the
// game simply runs without saving.
const KEY = "render-detective:v1";

export function loadResults(total: number): boolean[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length > total) return [];
    if (!parsed.every((v) => typeof v === "boolean")) return [];
    return parsed as boolean[];
  } catch {
    return [];
  }
}

export function saveResults(results: readonly boolean[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(results));
  } catch {
    // Storage is blocked or full: keep playing without saving.
  }
}

export function clearResults(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
