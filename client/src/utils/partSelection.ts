/** Reads scene numbers the way people type them: "1 4 6", "1,4,6", "2-5", "cảnh 1, 4 và 6". */
export function parsePartNumbers(text: string, maxPart: number): { parts: number[]; outOfRange: number[] } {
  const parts = new Set<number>();
  const outOfRange = new Set<number>();
  const add = (n: number) => (n >= 1 && n <= maxPart ? parts : outOfRange).add(n);
  for (const m of text.matchAll(/(\d{1,3})(?:\s*(?:-|–|đến|tới)\s*(\d{1,3}))?/gi)) {
    const from = Number(m[1]);
    const to = m[2] ? Number(m[2]) : from;
    for (let n = Math.min(from, to); n <= Math.max(from, to); n++) add(n);
  }
  const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b);
  return { parts: sorted(parts), outOfRange: sorted(outOfRange) };
}
