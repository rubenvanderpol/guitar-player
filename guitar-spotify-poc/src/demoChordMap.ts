/**
 * Static chord timeline for the POC. Replace `DEMO_TRACK_ID` with any track you map by hand.
 * Spotify track id for Ed Sheeran — Shape of You (common API example).
 */
export const DEMO_TRACK_ID = '7qiZfU4dY1lWllzX7mPBI3';

export type ChordEvent = { atMs: number; chord: string };

/** Rough placeholder progression for demo only (not musically accurate). */
export const DEMO_CHORDS: ChordEvent[] = [
  { atMs: 0, chord: 'C' },
  { atMs: 8000, chord: 'G' },
  { atMs: 16000, chord: 'Am' },
  { atMs: 24000, chord: 'F' },
  { atMs: 32000, chord: 'C' },
];

export function chordAtProgressMs(progressMs: number, events: ChordEvent[]): ChordEvent | null {
  if (events.length === 0) return null;
  let current: ChordEvent = events[0];
  for (const e of events) {
    if (e.atMs <= progressMs) current = e;
    else break;
  }
  return current;
}
