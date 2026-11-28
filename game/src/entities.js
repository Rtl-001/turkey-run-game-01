// Turkey and farmer movement, plus the farmer's thrown carving knives.

import { blocked, insideRect } from "./world.js";
import { clamp } from "./rng.js";

export function makeTurkey() {
  return {
    x: 120, y: 620, vx: 0, vy: 0, r: 17,
    face: 1, runPhase: 0, dash: 0, dashCd: 0, hurt: 0,
    feathers: 3, corn: 0, score: 0, distance: 0,
  };
}

export function makeFarmer() {
  return {
    x: 1090, y: 150, vx: 0, vy: 0, r: 19,
    face: -1, runPhase: 0, throwCd: 2.2, stun: 0, speed: 118,
  };
}

export function stepTurkey(t, world, input, dt) {
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.mouseDown && input.mouse) {
    const dx = input.mouse.x - t.x;
    const dy = input.mouse.y - t.y;
    const len = Math.hypot(dx, dy);
    if (len > 14) { ax = dx / len; ay = dy / len; }
  }
  const len = Math.hypot(ax, ay);
  if (len > 0) { ax /= len; ay /= len; t.face = ax < -0.05 ? -1 : ax > 0.05 ? 1 : t.face; }

  t.dashCd = Math.max(0, t.dashCd - dt);
  if (input.dash && t.dashCd === 0 && len > 0) {
    t.dash = 0.22;
    t.dashCd = 1.1;
  }
  t.dash = Math.max(0, t.dash - dt);
  const speed = t.dash > 0 ? 430 : 235;
  t.vx = ax * speed;
  t.vy = ay * speed;

  const nx = t.x + t.vx * dt;
  const ny = t.y + t.vy * dt;
  if (!blocked(world, nx, t.y, t.r)) t.x = nx;
  if (!blocked(world, t.x, ny, t.r)) t.y = ny;
  t.x = clamp(t.x, 30, 1250);
  t.y = clamp(t.y, 110, 776);

  const moved = Math.hypot(t.vx, t.vy) * dt;
  t.distance += moved / 12;
  t.runPhase += dt * (moved > 0 ? 11 : 2);
  t.hurt = Math.max(0, t.hurt - dt);
}

export function stepFarmer(f, t, world, dt, elapsed) {
  f.stun = Math.max(0, f.stun - dt);
  f.throwCd -= dt;
  if (f.stun > 0) return null;

  // The farmer gets a little faster the longer the chase runs.
  const speed = f.speed + Math.min(46, elapsed * 0.55);
  const dx = t.x - f.x;
  const dy = t.y - f.y;
  const len = Math.hypot(dx, dy) || 1;
  let mx = (dx / len) * speed;
  let my = (dy / len) * speed;
  f.face = dx < 0 ? -1 : 1;

  // Simple obstacle avoidance: slide along the blocked axis.
  const nx = f.x + mx * dt;
  const ny = f.y + my * dt;
  if (!blocked(world, nx, f.y, f.r)) f.x = nx; else my += (t.y >= f.y ? 1 : -1) * speed * 0.7;
  if (!blocked(world, f.x, ny, f.r)) f.y = ny; else mx += (t.x >= f.x ? 1 : -1) * speed * 0.7;
  f.vx = mx; f.vy = my;
  f.runPhase += dt * 9;

  // Throw a carving knife when roughly in range and lined up.
  if (f.throwCd <= 0 && len < 460) {
    f.throwCd = 2.6;
    return {
      x: f.x + f.face * 18, y: f.y - 6,
      vx: (dx / len) * 330, vy: (dy / len) * 330,
      spin: 0, life: 1.6,
    };
  }
  return null;
}

export function stepKnives(knives, world, dt) {
  const alive = [];
  for (const k of knives) {
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.spin += dt * 14;
    k.life -= dt;
    if (k.life <= 0) continue;
    if (world.solids.some((s) => insideRect(k.x, k.y, s, 2))) continue;
    alive.push(k);
  }
  return alive;
}
