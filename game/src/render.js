// All drawing: farmyard, turkey, farmer, hazards, HUD and screens.
// Flat vector shapes only; no images are loaded.

import { VIEW_W, VIEW_H, HUD_H, GOAL_X, ESCAPE_DISTANCE } from "./world.js";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGround(ctx, world, time) {
  ctx.fillStyle = "#7fae52";
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  ctx.fillStyle = "#86b95a";
  for (let i = 0; i < 8; i += 1) ctx.fillRect(0, HUD_H + i * 92, VIEW_W, 46);
  // Dirt path from the coop to the gate.
  ctx.fillStyle = "#c9a86a";
  ctx.beginPath();
  ctx.moveTo(90, 660);
  ctx.bezierCurveTo(380, 560, 700, 470, GOAL_X + 30, 430);
  ctx.lineTo(GOAL_X + 30, 486);
  ctx.bezierCurveTo(700, 526, 380, 616, 90, 716);
  ctx.closePath();
  ctx.fill();
  // Grass tufts.
  ctx.strokeStyle = "#5d8f3c";
  ctx.lineWidth = 2;
  for (const t of world.tufts) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - 3 * t.s, t.y - 8 * t.s);
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + 1 * t.s, t.y - 10 * t.s);
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + 4 * t.s, t.y - 7 * t.s);
    ctx.stroke();
  }
  void time;
}

function drawBarn(ctx, s) {
  ctx.fillStyle = "#a83a2c";
  ctx.fillRect(s.x, s.y + 26, s.w, s.h - 26);
  ctx.fillStyle = "#7e2a20";
  ctx.beginPath();
  ctx.moveTo(s.x - 10, s.y + 30);
  ctx.lineTo(s.x + s.w / 2, s.y - 14);
  ctx.lineTo(s.x + s.w + 10, s.y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#5d1f16";
  ctx.fillRect(s.x + s.w / 2 - 30, s.y + 58, 60, s.h - 58);
  ctx.strokeStyle = "#f3e2c7";
  ctx.lineWidth = 4;
  ctx.strokeRect(s.x + s.w / 2 - 30, s.y + 58, 60, s.h - 58);
  ctx.beginPath();
  ctx.moveTo(s.x + s.w / 2 - 30, s.y + 58);
  ctx.lineTo(s.x + s.w / 2 + 30, s.y + s.h);
  ctx.moveTo(s.x + s.w / 2 + 30, s.y + 58);
  ctx.lineTo(s.x + s.w / 2 - 30, s.y + s.h);
  ctx.stroke();
  ctx.fillStyle = "#f3e2c7";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TURKEY COOP", s.x + s.w / 2, s.y + 48);
}

function drawSolid(ctx, s) {
  if (s.kind === "barn") { drawBarn(ctx, s); return; }
  if (s.kind === "hay") {
    ctx.fillStyle = "#e3b93e";
    rr(ctx, s.x, s.y, s.w, s.h, 12); ctx.fill();
    ctx.strokeStyle = "#b98d22"; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(s.x + (s.w / 4) * i, s.y + 4);
      ctx.lineTo(s.x + (s.w / 4) * i, s.y + s.h - 4);
      ctx.stroke();
    }
    return;
  }
  if (s.kind === "fence") {
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(s.x, s.y + 8, s.w, 5);
    ctx.fillRect(s.x, s.y + 17, s.w, 5);
    for (let x = s.x + 4; x < s.x + s.w; x += 18) ctx.fillRect(x, s.y, 6, s.h);
    return;
  }
  if (s.kind === "trough") {
    ctx.fillStyle = "#6b4a2b";
    rr(ctx, s.x, s.y, s.w, s.h, 8); ctx.fill();
    ctx.fillStyle = "#7ec8e3";
    rr(ctx, s.x + 6, s.y + 6, s.w - 12, s.h - 14, 6); ctx.fill();
    return;
  }
  // crates
  ctx.fillStyle = "#b07b3f";
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.strokeStyle = "#7c5325"; ctx.lineWidth = 3;
  ctx.strokeRect(s.x, s.y, s.w, s.h);
  ctx.beginPath();
  ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.w, s.y + s.h);
  ctx.moveTo(s.x + s.w, s.y); ctx.lineTo(s.x, s.y + s.h);
  ctx.stroke();
}

function drawOven(ctx, o, time) {
  // Flame zone first so the oven body sits on top.
  const flicker = Math.sin(time * 9 + o.x) * 3;
  ctx.fillStyle = "rgba(230, 90, 20, 0.30)";
  rr(ctx, o.x - 14, o.y - 12, o.w + 28, o.h + 30, 14); ctx.fill();
  ctx.fillStyle = "#3d3d44";
  rr(ctx, o.x, o.y, o.w, o.h, 8); ctx.fill();
  ctx.fillStyle = "#232329";
  rr(ctx, o.x + 12, o.y + 16, o.w - 24, o.h - 28, 6); ctx.fill();
  ctx.fillStyle = "#ff7b24";
  ctx.beginPath();
  ctx.moveTo(o.x + 22, o.y + o.h - 14);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 18 + flicker, o.x + o.w - 22, o.y + o.h - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffc93c";
  ctx.beginPath();
  ctx.moveTo(o.x + 34, o.y + o.h - 14);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 34 - flicker, o.x + o.w - 34, o.y + o.h - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d8d8de";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("OVEN", o.x + o.w / 2, o.y + 12);
}

function drawCorn(ctx, c, time) {
  if (c.taken) return;
  const bob = Math.sin(time * 3 + c.bob) * 2;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = "#5d8f3c";
  ctx.beginPath();
  ctx.ellipse(-6, 5, 5, 9, -0.5, 0, Math.PI * 2);
  ctx.ellipse(6, 5, 5, 9, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f6c945";
  ctx.beginPath();
  ctx.ellipse(0, -3, 7, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d9a51f"; ctx.lineWidth = 1.4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(i * 4, -13); ctx.lineTo(i * 4, 7); ctx.stroke();
  }
  ctx.restore();
}

function drawGate(ctx, time) {
  const pulse = 0.6 + Math.sin(time * 4) * 0.25;
  ctx.fillStyle = `rgba(255, 220, 90, ${pulse * 0.35})`;
  ctx.fillRect(GOAL_X - 8, 380, 62, 130);
  ctx.fillStyle = "#8a5a33";
  ctx.fillRect(GOAL_X, 380, 10, 130);
  ctx.fillRect(GOAL_X + 44, 380, 10, 130);
  ctx.fillRect(GOAL_X, 380, 54, 10);
  ctx.fillRect(GOAL_X, 500, 54, 10);
  ctx.fillStyle = "#2f6b2f";
  rr(ctx, GOAL_X - 6, 348, 66, 26, 6); ctx.fill();
  ctx.fillStyle = "#fff7dd";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("ESCAPE", GOAL_X + 27, 366);
}

export function drawTurkey(ctx, t) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.scale(t.face, 1);
  const blink = t.hurt > 0 && Math.floor(t.hurt * 14) % 2 === 0;
  ctx.globalAlpha = blink ? 0.45 : 1;
  // Tail feathers.
  const fan = [-0.85, -0.45, -0.05, 0.35, 0.75];
  for (const a of fan) {
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.ellipse(-20, -8, 17, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c98f4e";
    ctx.beginPath();
    ctx.ellipse(-24, -10, 8, 3.4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = "#a06a35";
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bd8445";
  ctx.beginPath();
  ctx.ellipse(3, 3, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = "#7c5325";
  ctx.beginPath();
  ctx.ellipse(-2, 1, 11, 6.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.strokeStyle = "#a06a35"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(22, -14, 24, -20); ctx.stroke();
  ctx.fillStyle = "#c95b4a";
  ctx.beginPath(); ctx.arc(26, -22, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8a13c";
  ctx.beginPath();
  ctx.moveTo(32, -23); ctx.lineTo(40, -20); ctx.lineTo(32, -17);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d63a2e";
  ctx.beginPath(); ctx.ellipse(28, -14, 3.4, 5.5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1208";
  ctx.beginPath(); ctx.arc(28, -24, 1.8, 0, Math.PI * 2); ctx.fill();
  // Legs.
  const step = Math.sin(t.runPhase) * 5;
  ctx.strokeStyle = "#e8a13c"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, 13); ctx.lineTo(-4 + step, 22);
  ctx.moveTo(6, 13); ctx.lineTo(6 - step, 22);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.face, 1);
  const step = Math.sin(f.runPhase) * 4;
  // Legs and boots.
  ctx.strokeStyle = "#33507e"; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, 14); ctx.lineTo(-4 + step, 26);
  ctx.moveTo(5, 14); ctx.lineTo(5 - step, 26);
  ctx.stroke();
  // Overalls body.
  ctx.fillStyle = "#3f66a8";
  rr(ctx, -12, -8, 24, 26, 6); ctx.fill();
  ctx.fillStyle = "#c94f38";
  rr(ctx, -12, -14, 24, 10, 5); ctx.fill();
  // Arms, one holding a net toward the turkey.
  ctx.strokeStyle = "#e8b48a"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(24, -2); ctx.stroke();
  ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(24, -2); ctx.lineTo(40, -10); ctx.stroke();
  ctx.strokeStyle = "#d8d8de"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(47, -12, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, -18); ctx.lineTo(54, -6);
  ctx.moveTo(54, -18); ctx.lineTo(40, -6);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = "#e8b48a";
  ctx.beginPath(); ctx.arc(2, -22, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e3b93e";
  ctx.beginPath(); ctx.ellipse(2, -28, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-6, -36, 16, 8);
  ctx.fillStyle = "#1d1208";
  ctx.beginPath(); ctx.arc(6, -22, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.spin);
  ctx.scale(1.45, 1.45);
  ctx.fillStyle = "#d8d8de";
  ctx.beginPath();
  ctx.moveTo(0, -14); ctx.lineTo(4, 2); ctx.lineTo(-4, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4a2b";
  ctx.fillRect(-2.4, 2, 4.8, 9);
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = "#241708";
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = "#f3e2c7";
  ctx.font = "bold 25px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("GOBBLE RUN", 22, 36);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#d9c39a";
  ctx.fillText("Escape the farm before dinner!", 22, 60);

  const t = state.turkey;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillStyle = "#fff7dd";
  ctx.fillText(`Score ${t.score}`, 330, 36);
  ctx.fillText(`Corn ${t.corn}`, 330, 62);
  ctx.fillText(`Distance ${Math.floor(t.distance)} m`, 520, 36);
  ctx.fillText(`Time ${state.elapsed.toFixed(1)} s`, 520, 62);

  // Feathers (lives).
  ctx.fillText("Feathers", 760, 36);
  for (let i = 0; i < 3; i += 1) {
    ctx.save();
    ctx.translate(770 + i * 30, 56);
    ctx.rotate(-0.5);
    ctx.fillStyle = i < t.feathers ? "#c98f4e" : "#4a3a26";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Escape progress bar.
  ctx.fillStyle = "#4a3a26";
  rr(ctx, 920, 22, 320, 16, 8); ctx.fill();
  const progress = Math.min(1, Math.max(t.x / GOAL_X, t.distance / ESCAPE_DISTANCE));
  ctx.fillStyle = "#ffc93c";
  rr(ctx, 920, 22, 320 * progress, 16, 8); ctx.fill();
  ctx.fillStyle = "#f3e2c7";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Reach the ESCAPE gate →", 920, 60);
  if (state.muted) ctx.fillText("muted (M)", 920, 78);
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = "rgba(20, 12, 4, 0.62)";
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  ctx.fillStyle = "#fff7dd";
  rr(ctx, 290, 190, 700, 420, 18); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 6;
  rr(ctx, 290, 190, 700, 420, 18); ctx.stroke();
  ctx.fillStyle = "#3a2410";
  ctx.textAlign = "center";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText(title, VIEW_W / 2, 280);
  ctx.font = "22px Georgia, serif";
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 336 + i * 36));
}

export function drawScene(ctx, state) {
  const { world, turkey, farmer, knives, time } = state;
  drawGround(ctx, world, time);
  drawGate(ctx, time);
  for (const p of world.pumpkins) {
    ctx.fillStyle = "#e07b24";
    ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b95a14"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#4a7c2f";
    ctx.fillRect(p.x - 2, p.y - 19, 4, 7);
  }
  for (const tr of world.trees) {
    ctx.fillStyle = "#6b4a2b";
    ctx.fillRect(tr.x - 5, tr.y, 10, 34);
    ctx.fillStyle = "#4a7c2f";
    ctx.beginPath(); ctx.arc(tr.x, tr.y - 16, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5d9440";
    ctx.beginPath(); ctx.arc(tr.x - 12, tr.y - 26, 18, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of world.solids) drawSolid(ctx, s);
  for (const o of world.ovens) drawOven(ctx, o, time);
  for (const c of world.corn) drawCorn(ctx, c, time);
  for (const k of knives) drawKnife(ctx, k);
  drawFarmer(ctx, farmer);
  drawTurkey(ctx, turkey);
  drawHud(ctx, state);

  if (state.mode === "title") {
    panel(ctx, "GOBBLE RUN", [
      "You are the turkey. Thanksgiving dinner is tonight —",
      "and you are not on the menu.",
      "Outrun the farmer, dodge the ovens and carving knives,",
      "grab corn, and reach the ESCAPE gate on the right.",
      "Move: WASD / arrows / hold mouse · Dash: Shift",
      "Press Enter or click to start",
    ], "#c94f38");
  } else if (state.mode === "escaped") {
    panel(ctx, "YOU ESCAPED!", [
      `Score ${turkey.score} · Corn ${turkey.corn} · Time ${state.elapsed.toFixed(1)} s`,
      "The turkey slips through the gate and into the pines.",
      "No gravy. No stuffing. Just freedom.",
      "Press R or Enter to play again",
    ], "#2f6b2f");
  } else if (state.mode === "caught") {
    panel(ctx, "CAUGHT!", [
      `Score ${turkey.score} · Corn ${turkey.corn} · Distance ${Math.floor(turkey.distance)} m`,
      "The farmer wins this round. Dinner is served…",
      "Press R or Enter to try the escape again",
    ], "#a83a2c");
  } else if (state.mode === "paused") {
    panel(ctx, "PAUSED", ["Press P to keep running"], "#8a5a33");
  }
}
