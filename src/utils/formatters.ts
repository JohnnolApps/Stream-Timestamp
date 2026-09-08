import { Moment, Session } from '../types';

/**
 * Format total seconds into HH:MM:SS
 */
export function formatTimeHMS(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSec / 3600);
  const minutes = Math.floor((safeSec % 3600) / 60);
  const seconds = safeSec % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Synthesize an instantaneous subtle chime/chirp using Web Audio API
 */
export function playChirp(type: 'funny' | 'interesting' | 'weird' | 'stop' | 'star') {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';

    if (type === 'funny') {
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
    } else if (type === 'interesting') {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.12); // E5
    } else if (type === 'weird') {
      osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
      osc.frequency.exponentialRampToValueAtTime(740, ctx.currentTime + 0.15); // F#5
    } else if (type === 'star') {
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.08); // A5
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.16); // D6
    } else {
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.15);
    }

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (type === 'star' ? 0.25 : 0.15));

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + (type === 'star' ? 0.25 : 0.15));

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Audio context may be restricted before first interaction
  }
}

/**
 * Format moments into YouTube chapter format
 * Example:
 * 00:00:00 Stream Start
 * 00:04:12 [Funny] ⭐ Accidental jump
 * 00:15:30 [Interesting] OBS settings discussion
 */
export function formatYouTubeChapters(session: Session): string {
  const lines: string[] = [];

  if (session.summary) {
    lines.push(`Stream Summary:\n${session.summary}\n`);
  }

  lines.push('TIMESTAMPS:');
  // YouTube requires the first timestamp to start at 00:00:00 for chapter recognition
  lines.push('00:00:00 Stream Start');

  // Sort moments chronologically
  const sorted = [...session.moments].sort(
    (a, b) => a.timestampSeconds - b.timestampSeconds
  );

  sorted.forEach((m) => {
    const typeLabel = m.type.charAt(0).toUpperCase() + m.type.slice(1);
    const starPrefix = m.starred ? '⭐ ' : '';
    const noteText = m.note.trim() ? ` - ${m.note.trim()}` : '';
    lines.push(`${m.formattedTime} [${typeLabel}] ${starPrefix}${noteText}`.replace(/\s+/g, ' ').trim());
  });

  return lines.join('\n');
}

/**
 * Format moments as CSV
 */
export function formatCSV(session: Session): string {
  const headers = ['Timestamp', 'Seconds', 'Type', 'Starred', 'Notes'];
  const sorted = [...session.moments].sort(
    (a, b) => a.timestampSeconds - b.timestampSeconds
  );

  const rows = sorted.map((m) => {
    const escapedNote = `"${m.note.replace(/"/g, '""')}"`;
    return [m.formattedTime, m.timestampSeconds, m.type, m.starred ? 'Yes' : 'No', escapedNote].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
