export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateId(length = 10): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export interface RecentSheetEntry {
  id: string;
  title: string;
  contentType: string;
  massTimeUtc: string;
  adminKey?: string;
  visitedAt: string;
}

const RECENT_SHEETS_KEY = 'albion_compsheet_recent_v1';
const CLAIM_TOKENS_KEY = 'albion_compsheet_claims_v1';

export function getRecentSheets(): RecentSheetEntry[] {
  try {
    const raw = localStorage.getItem(RECENT_SHEETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentSheet(entry: RecentSheetEntry): void {
  try {
    const existing = getRecentSheets();
    const prev = existing.find((e) => e.id === entry.id);
    const merged: RecentSheetEntry = {
      ...entry,
      adminKey: entry.adminKey || prev?.adminKey,
    };
    const next = [merged, ...existing.filter((e) => e.id !== entry.id)].slice(0, 12);
    localStorage.setItem(RECENT_SHEETS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function removeRecentSheet(id: string): void {
  try {
    const next = getRecentSheets().filter((e) => e.id !== id);
    localStorage.setItem(RECENT_SHEETS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getClaimToken(sheetId: string, slotId: string): string | null {
  try {
    const raw = localStorage.getItem(CLAIM_TOKENS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[`${sheetId}:${slotId}`] || null;
  } catch {
    return null;
  }
}

export function setClaimToken(sheetId: string, slotId: string, token: string): void {
  try {
    const raw = localStorage.getItem(CLAIM_TOKENS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[`${sheetId}:${slotId}`] = token;
    localStorage.setItem(CLAIM_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function removeClaimToken(sheetId: string, slotId: string): void {
  try {
    const raw = localStorage.getItem(CLAIM_TOKENS_KEY);
    if (!raw) return;
    const map = JSON.parse(raw) as Record<string, string>;
    delete map[`${sheetId}:${slotId}`];
    localStorage.setItem(CLAIM_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getAdminKeyFromStorage(sheetId: string): string | null {
  const entry = getRecentSheets().find((e) => e.id === sheetId);
  return entry?.adminKey || null;
}
