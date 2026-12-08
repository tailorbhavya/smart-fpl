const formation = (id, ...lines) => ({
  id,
  lines: lines.map(([pos, count]) => ({ pos, count })),
});

export const FORMATIONS = [
  formation("4-3-3", ["DEF", 4], ["MID", 3], ["FWD", 3]),
  formation("3-4-3", ["DEF", 3], ["MID", 4], ["FWD", 3]),
  formation("3-5-2", ["DEF", 3], ["MID", 5], ["FWD", 2]),
  formation("4-4-2", ["DEF", 4], ["MID", 4], ["FWD", 2]),
  formation("4-5-1", ["DEF", 4], ["MID", 5], ["FWD", 1]),
  formation("5-2-3", ["DEF", 5], ["MID", 2], ["FWD", 3]),
  formation("5-3-2", ["DEF", 5], ["MID", 3], ["FWD", 2]),
  formation("5-4-1", ["DEF", 5], ["MID", 4], ["FWD", 1]),
];

export const DEFAULT_FORMATION_ID = "4-3-3";

export const getFormation = (id) =>
  FORMATIONS.find((f) => f.id === id) ?? FORMATIONS[0];