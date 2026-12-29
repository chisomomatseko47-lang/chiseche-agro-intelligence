import { FarmStore } from './types';
import { getToken } from './auth';

// Cloud sync for the farm store via /api/farm-state (Supabase-backed).
// localStorage remains the offline fallback / cache.

export async function fetchCloudState(): Promise<FarmStore | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const r = await fetch('/api/farm-state', { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    const data = (await r.json()) as { state: FarmStore | null };
    return data.state ?? null;
  } catch {
    return null;
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastPayload = '';

// Debounced push so rapid +/- clicks don't spam the network.
export function pushCloudState(store: FarmStore): void {
  const token = getToken();
  if (!token) return;
  const payload = JSON.stringify(store);
  if (payload === lastPayload) return;
  lastPayload = payload;

  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fetch('/api/farm-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ state: store }),
    }).catch(() => {
      // Offline or error — localStorage still holds the data; will resync next change.
    });
  }, 1200);
}
