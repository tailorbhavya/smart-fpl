// Helpers for the squad builder. A "squad" is stored by position:
//   { GK: [id|null], DEF: [id|null, ...], MID: [...], FWD: [...] }
// The array index is the slot number within that position (back to front, left to right).

export const POSITIONS = ["GK", "DEF", "MID", "FWD"];

export const slotKey = (pos, index) => `${pos}-${index}`;

// The pitch rows for a formation, goalkeeper first, each with its slots.
export function buildLines(formation) {
  const next = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  return [{ pos: "GK", count: 1 }, ...formation.lines].map((line) => ({
    pos: line.pos,
    slots: Array.from({ length: line.count }, () => ({ pos: line.pos, index: next[line.pos]++ })),
  }));
}

// How many slots each position has in a formation.
export function slotCounts(formation) {
  const counts = { GK: 1, DEF: 0, MID: 0, FWD: 0 };
  formation.lines.forEach((line) => {
    counts[line.pos] += line.count;
  });
  return counts;
}

export function emptySquad(formation) {
  const counts = slotCounts(formation);
  return Object.fromEntries(POSITIONS.map((pos) => [pos, Array(counts[pos]).fill(null)]));
}

// Moves a squad into a new formation. Players keep their slot when it still exists; the rest
// take the first free slot of the same position. Players with no slot left are returned in
// `removed`, so nobody is ever shown in a position that no longer exists.
export function adaptSquad(squad, formation) {
  const counts = slotCounts(formation);
  const next = {};
  const removed = [];

  POSITIONS.forEach((pos) => {
    const slots = Array(counts[pos]).fill(null);
    const overflow = [];
    (squad[pos] ?? []).forEach((id, index) => {
      if (!id) return;
      if (index < slots.length) slots[index] = id;
      else overflow.push(id);
    });
    overflow.forEach((id) => {
      const free = slots.indexOf(null);
      if (free === -1) removed.push(id);
      else slots[free] = id;
    });
    next[pos] = slots;
  });

  return { squad: next, removed };
}
