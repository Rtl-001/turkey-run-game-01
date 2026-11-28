// The farmyard: a fixed, hand-placed layout (same every run) with seeded
// corn and decoration, so screenshots and playtests are reproducible.

import { makeRng } from "./rng.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HUD_H = 86;
export const GOAL_X = 1186; // escape gate on the right fence
export const ESCAPE_DISTANCE = 900; // metres of running to win by distance too

export function buildWorld(seed) {
  const rng = makeRng(seed);

  // Solid obstacles: barn, hay bales, crates, water trough, fence runs.
  const solids = [
    { x: 120, y: 150, w: 210, h: 120, kind: "barn" },
    { x: 430, y: 210, w: 74, h: 54, kind: "hay" },
    { x: 620, y: 150, w: 120, h: 26, kind: "fence" },
    { x: 760, y: 330, w: 74, h: 54, kind: "hay" },
    { x: 300, y: 470, w: 150, h: 26, kind: "fence" },
    { x: 540, y: 540, w: 110, h: 44, kind: "trough" },
    { x: 920, y: 190, w: 84, h: 60, kind: "crates" },
    { x: 980, y: 520, w: 150, h: 26, kind: "fence" },
    { x: 150, y: 640, w: 74, h: 54, kind: "hay" },
    { x: 700, y: 650, w: 120, h: 26, kind: "fence" },
  ];

  // Ovens: standing in the flame zone costs a feather (life).
  const ovens = [
    { x: 520, y: 360, w: 92, h: 70 },
    { x: 860, y: 430, w: 92, h: 70 },
    { x: 240, y: 330, w: 92, h: 70 },
  ];

  // Corn: seeded scatter, kept out of solids and ovens.
  const corn = [];
  let guard = 0;
  while (corn.length < 26 && guard < 600) {
    guard += 1;
    const x = rng.range(70, 1150);
    const y = rng.range(HUD_H + 40, 740);
    if (solids.some((s) => x > s.x - 18 && x < s.x + s.w + 18 && y > s.y - 18 && y < s.y + s.h + 18)) continue;
    if (ovens.some((o) => x > o.x - 26 && x < o.x + o.w + 26 && y > o.y - 26 && y < o.y + o.h + 26)) continue;
    corn.push({ x, y, taken: false, bob: rng.range(0, Math.PI * 2) });
  }

  // Decoration: grass tufts, stones, pumpkin patch, trees.
  const tufts = [];
  for (let i = 0; i < 90; i += 1) {
    tufts.push({ x: rng.range(24, 1256), y: rng.range(HUD_H + 16, 776), s: rng.range(0.7, 1.4) });
  }
  const pumpkins = [
    { x: 1040, y: 660 }, { x: 1085, y: 685 }, { x: 1005, y: 700 }, { x: 1115, y: 655 },
  ];
  const trees = [
    { x: 60, y: 430 }, { x: 1215, y: 300 }, { x: 430, y: 700 },
  ];

  return { solids, ovens, corn, tufts, pumpkins, trees, rng };
}

export function insideRect(x, y, r, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function blocked(world, x, y, radius) {
  if (x < 26 + radius || x > VIEW_W - 26 - radius) return true;
  if (y < HUD_H + 18 + radius || y > VIEW_H - 22 - radius) return true;
  return world.solids.some((s) => insideRect(x, y, s, radius - 4));
}
