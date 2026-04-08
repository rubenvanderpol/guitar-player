import { StyleSheet, Text, View } from 'react-native';

/** Minimal fret positions for a few chords (string 6 → 1, high e last). 0 = open, -1 = muted. */
const SHAPES: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0],
  G: [3, 2, 0, 0, 0, 3],
  Am: [-1, 0, 2, 2, 1, 0],
  F: [1, 3, 3, 2, 1, 1],
  D: [-1, -1, 0, 2, 3, 2],
  Em: [0, 2, 2, 0, 0, 0],
};

const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e'];

type Props = {
  chord: string;
  trackTitle: string;
  progressMs: number;
  isPlaying: boolean;
};

export function ChordView({ chord, trackTitle, progressMs, isPlaying }: Props) {
  const frets = SHAPES[chord] ?? null;
  const seconds = Math.floor(progressMs / 1000);

  return (
    <View style={styles.card}>
      <Text style={styles.chordName}>{chord}</Text>
      <Text style={styles.meta}>
        {trackTitle} · {seconds}s {isPlaying ? '▶' : '■'}
      </Text>
      {frets ? <StringFingering frets={frets} /> : <Text style={styles.fallback}>No diagram for this chord</Text>}
    </View>
  );
}

/** Low E → high e; number = fret, ○ open, × muted */
function StringFingering({ frets }: { frets: number[] }) {
  return (
    <View style={styles.fingeringRow}>
      {frets.map((f, i) => (
        <View key={i} style={styles.stringCol}>
          <Text style={styles.stringName}>{STRING_LABELS[i]}</Text>
          <Text style={styles.fretValue}>{f === -1 ? '×' : f === 0 ? '○' : f}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1e',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 360,
  },
  chordName: {
    fontSize: 56,
    fontWeight: '700',
    color: '#f5f5f5',
    textAlign: 'center',
  },
  meta: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 16,
  },
  fallback: {
    color: '#aaa',
    textAlign: 'center',
  },
  fingeringRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  stringCol: {
    alignItems: 'center',
    minWidth: 36,
  },
  stringName: {
    color: '#666',
    fontSize: 12,
    marginBottom: 4,
  },
  fretValue: {
    color: '#e85d4c',
    fontSize: 22,
    fontWeight: '700',
  },
});
