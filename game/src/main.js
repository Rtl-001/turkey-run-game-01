// Gobble Run — game loop, input, collisions and screen states.

import { buildWorld, insideRect, GOAL_X } from "./world.js";
import { makeTurkey, makeFarmer, stepTurkey, stepFarmer, stepKnives } from "./entities.js";
import { drawScene } from "./render.js";
import { makeAudio } from "./audio.js";
import { dist2 } from "./rng.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audio = makeAudio();

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261128) || 20261128;
const shot = params.get("shot");

const input = {
  left: false, right: false, up: false, down: false,
  dash: false, mouseDown: false, mouse: null,
};

let state;

function newState(mode = "title") {
  return {
    mode,
    world: buildWorld(seed),
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    knives: [],
    elapsed: 0,
    time: 0,
    muted: false,
  };
}

function startRun() {
  const s = newState("play");
  state = s;
  audio.unlock();
}

function hurtTurkey(cause) {
  const t = state.turkey;
  if (t.hurt > 0) return;
  t.feathers -= 1;
  t.hurt = 1.1;
  audio.hurt();
  if (t.feathers <= 0) {
    state.mode = "caught";
    audio.lose();
    return;
  }
  // Knock the turkey away from the danger and give a brief breather.
  if (cause === "farmer") {
    state.farmer.stun = 1.4;
    t.x = Math.max(50, t.x - 90);
  }
}

function update(dt) {
  if (state.mode !== "play") return;
  state.elapsed += dt;
  const t = state.turkey;
  const f = state.farmer;

  stepTurkey(t, state.world, input, dt);
  if (input.dash && t.dash > 0) audio.dash();

  const knife = stepFarmer(f, t, state.world, dt, state.elapsed);
  if (knife) {
    state.knives.push(knife);
    audio.throwKnife();
  }
  state.knives = stepKnives(state.knives, state.world, dt);

  // Corn pickups.
  for (const c of state.world.corn) {
    if (!c.taken && dist2(t.x, t.y, c.x, c.y) < 30 * 30) {
      c.taken = true;
      t.corn += 1;
      t.score += 25;
      audio.corn();
    }
  }
  t.score += Math.floor(dt * 12);

  // Farmer catch.
  if (dist2(t.x, t.y, f.x, f.y) < 34 * 34) hurtTurkey("farmer");
  // Oven flames.
  for (const o of state.world.ovens) {
    if (insideRect(t.x, t.y, o, 6)) hurtTurkey("oven");
  }
  // Knives.
  for (const k of state.knives) {
    if (dist2(t.x, t.y, k.x, k.y) < 22 * 22) {
      k.life = 0;
      hurtTurkey("knife");
    }
  }
  state.knives = state.knives.filter((k) => k.life > 0);

  // Escape gate.
  if (t.x >= GOAL_X && t.y >= 380 && t.y <= 510) {
    t.score += 250 + t.feathers * 40;
    state.mode = "escaped";
    audio.win();
  }
}

function setupShot(name) {
  state = newState("play");
  state.time = 3.2;
  state.elapsed = 18.4;
  const t = state.turkey;
  const f = state.farmer;
  if (name === "title") {
    state.mode = "title";
    state.elapsed = 0;
    t.x = 470; t.y = 470; t.face = 1;
    f.x = 760; f.y = 430; f.face = -1;
  } else if (name === "play") {
    t.x = 560; t.y = 470; t.face = 1; t.corn = 6; t.score = 385; t.distance = 212;
    f.x = 430; f.y = 520; f.face = 1;
    state.knives = [
      { x: 640, y: 440, vx: 330, vy: -40, spin: 1.2, life: 1 },
      { x: 700, y: 520, vx: 300, vy: 60, spin: 2.6, life: 1 },
    ];
    state.world.corn.forEach((c, i) => { if (i < 6) c.taken = true; });
  } else if (name === "chase") {
    t.x = 1010; t.y = 470; t.face = 1; t.corn = 11; t.score = 640; t.distance = 430; t.feathers = 2;
    f.x = 885; f.y = 545; f.face = 1;
    state.knives = [{ x: 960, y: 455, vx: 330, vy: -20, spin: 0.7, life: 1 }];
    state.world.corn.forEach((c, i) => { if (i < 11) c.taken = true; });
  } else if (name === "end") {
    state.mode = "escaped";
    t.x = GOAL_X + 20; t.y = 445; t.face = 1; t.corn = 14; t.score = 940; t.distance = 512;
    f.x = 980; f.y = 520; f.face = 1;
    state.elapsed = 31.7;
  }
  drawScene(ctx, state);
}

const KEYMAP = {
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
  ArrowUp: "up", KeyW: "up",
  ArrowDown: "down", KeyS: "down",
  ShiftLeft: "dash", ShiftRight: "dash", Space: "dash",
};

window.addEventListener("keydown", (e) => {
  const mapped = KEYMAP[e.code];
  if (mapped) { input[mapped] = true; e.preventDefault(); }
  if (e.code === "Enter" && (state.mode === "title" || state.mode === "escaped" || state.mode === "caught")) startRun();
  if (e.code === "KeyR" && state.mode !== "title") startRun();
  if (e.code === "KeyP") {
    if (state.mode === "play") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "play";
  }
  if (e.code === "KeyM") state.muted = audio.toggleMute();
});
window.addEventListener("keyup", (e) => {
  const mapped = KEYMAP[e.code];
  if (mapped) input[mapped] = false;
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height,
  };
}
canvas.addEventListener("pointerdown", (e) => {
  audio.unlock();
  input.mouseDown = true;
  input.mouse = canvasPoint(e);
  if (state.mode === "title" || state.mode === "escaped" || state.mode === "caught") startRun();
});
canvas.addEventListener("pointermove", (e) => { input.mouse = canvasPoint(e); });
window.addEventListener("pointerup", () => { input.mouseDown = false; });

if (shot) {
  setupShot(shot);
} else {
  state = newState("title");
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;
    update(dt);
    drawScene(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
