import type { FeedbackEntry, HistoryItem } from "./types";

const HISTORY_KEY = "logicek_history_v1";
const FEEDBACK_KEY = "logicek_feedback_v1";
const PENDING_OPEN_KEY = "logicek_open_history_id_v1";
const MAX_HISTORY_ITEMS = 60;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadHistory(): HistoryItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: HistoryItem[]): void {
  if (!isBrowser()) return;
  try {
    const trimmed = items.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // Abaikan error quota penuh
  }
}

export function addHistoryItem(item: HistoryItem): HistoryItem[] {
  const current = loadHistory();
  const next = [item, ...current.filter((entry) => entry.id !== item.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  saveHistory(next);
  return next;
}

export function deleteHistoryItem(id: string): HistoryItem[] {
  const next = loadHistory().filter((item) => item.id !== id);
  saveHistory(next);
  return next;
}

export function clearHistory(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(HISTORY_KEY);
}

export function makeHistoryTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= 68) return clean;
  return `${clean.slice(0, 65).trimEnd()}…`;
}

export function loadFeedbackMap(): Record<string, FeedbackEntry> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, FeedbackEntry>)
      : {};
  } catch {
    return {};
  }
}

export function saveFeedback(entry: FeedbackEntry): Record<string, FeedbackEntry> {
  const current = loadFeedbackMap();
  const key = `${entry.historyId}::${entry.findingId}`;
  const next = { ...current, [key]: entry };
  if (isBrowser()) {
    try {
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
    } catch {
      // Abaikan error storage
    }
  }
  return next;
}

export function setPendingOpenHistoryId(id: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(PENDING_OPEN_KEY, id);
  } catch {
    // Abaikan
  }
}

export function consumePendingOpenHistoryId(): string | null {
  if (!isBrowser()) return null;
  try {
    const value = window.sessionStorage.getItem(PENDING_OPEN_KEY);
    if (value) {
      window.sessionStorage.removeItem(PENDING_OPEN_KEY);
    }
    return value;
  } catch {
    return null;
  }
}
