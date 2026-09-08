import { Session } from '../types';

const STORAGE_KEY = 'stream_timestamp_marker_sessions';

function getLocalBackup(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalBackup(sessions: Session[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quote issues
  }
}

export async function fetchSessions(): Promise<Session[]> {
  try {
    const res = await fetch('/api/sessions');
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const data: Session[] = await res.json();
    saveLocalBackup(data);
    return data;
  } catch (err) {
    console.warn('Could not reach backend /api/sessions, using cached fallback:', err);
    return getLocalBackup();
  }
}

export async function createSessionApi(title: string): Promise<Session> {
  try {
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const newSession: Session = await res.json();
    const current = getLocalBackup();
    saveLocalBackup([newSession, ...current]);
    return newSession;
  } catch (err) {
    console.warn('Backend unavailable, creating locally:', err);
    const localSession: Session = {
      id: 'sess_' + Date.now(),
      title: title.trim() || 'Untitled Stream',
      createdAt: new Date().toISOString(),
      startedAt: null,
      stoppedAt: null,
      isRunning: false,
      elapsedSeconds: 0,
      summary: '',
      moments: [],
    };
    const current = getLocalBackup();
    saveLocalBackup([localSession, ...current]);
    return localSession;
  }
}

export async function updateSessionApi(id: string, updates: Partial<Session>): Promise<Session> {
  try {
    const res = await fetch(`/api/sessions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const updated: Session = await res.json();
    
    // Update cache
    const current = getLocalBackup();
    const next = current.map((s) => (s.id === id ? updated : s));
    saveLocalBackup(next);
    return updated;
  } catch (err) {
    console.warn('Backend unavailable, updating local cache:', err);
    const current = getLocalBackup();
    let updatedSession: Session | null = null;
    const next = current.map((s) => {
      if (s.id === id) {
        updatedSession = { ...s, ...updates };
        return updatedSession;
      }
      return s;
    });
    saveLocalBackup(next);
    if (updatedSession) return updatedSession;
    throw err;
  }
}

export async function deleteSessionApi(id: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/sessions/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const current = getLocalBackup();
    saveLocalBackup(current.filter((s) => s.id !== id));
    return true;
  } catch (err) {
    console.warn('Backend unavailable, deleting from local cache:', err);
    const current = getLocalBackup();
    saveLocalBackup(current.filter((s) => s.id !== id));
    return true;
  }
}
