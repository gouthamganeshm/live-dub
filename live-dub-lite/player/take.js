// Puts the lines of a scene on the film's clock.
const RATE = 24000;
const GAP = 0.05; // seconds
const CUT_IN = 0.12; // the next speaker may start this much before the last one ends

/** lines: [{ at, text, samples }] from the studio, which already fitted them to each other; only the scene before may still be talking. */
export function place(lines, scene, cursor) {
  const placed = [];
  for (const { at, text, samples, side } of lines) {
    const from = Math.max(scene.start + at, placed.length ? cursor - CUT_IN : cursor + GAP);
    const end = from + samples.length / RATE;
    placed.push({ at: from, end, samples, text, side });
    cursor = Math.max(cursor, end);
  }
  return { placed, cursor };
}
