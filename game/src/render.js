// Canvas painting: dawn pier, stylised duelists, HUD and overlays.
import { VIEW_W, VIEW_H, FLOOR_Y, METER_MAX } from "./config.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }
  draw(world) {
    const c = this.ctx;
    const sx = world.shake ? (Math.sin(world.frame * 1.7) * world.shake) : 0;
    const sy = world.shake ? (Math.cos(world.frame * 2.1) * world.shake * 0.6) : 0;
    c.save();
    c.translate(sx, sy);
    this.paintSky(c);
    this.paintPier(c);
    for (const bolt of world.bolts) this.paintBolt(c, bolt, world);
    // Draw the farther fighter first so overlaps read naturally.
    const sorted = [...world.fighters].sort((p, q) => p.index - q.index);
    for (const f of sorted) this.paintFighter(c, f, world);
    this.paintParticles(c, world);
    c.restore();
    this.paintHud(c, world);
    if (world.screen === "title") this.paintTitle(c, world);
    if (world.screen === "roundEnd") this.paintBanner(c, world.announce, "Next round soon…");
    if (world.screen === "matchEnd") this.paintMatchEnd(c, world);
    if (world.screen === "fight" && world.stateTimer < 70 && world.frame < 90) this.paintBanner(c, world.announce, "");
  }
  paintSky(c) {
    const grad = c.createLinearGradient(0, 0, 0, FLOOR_Y);
    grad.addColorStop(0, "#f7a8a0");
    grad.addColorStop(0.45, "#fbc98a");
    grad.addColorStop(1, "#ffe9b8");
    c.fillStyle = grad;
    c.fillRect(0, 0, VIEW_W, VIEW_H);
    // Low sun and a few soft clouds.
    c.fillStyle = "#fff3c4";
    c.beginPath(); c.arc(640, 300, 74, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,0.5)";
    for (const [x, y, w] of [[180, 120, 170], [880, 90, 210], [1040, 170, 130]]) {
      c.beginPath(); c.ellipse(x, y, w / 2, 16, 0, 0, Math.PI * 2); c.fill();
    }
    // Sea band.
    c.fillStyle = "#7fb0b5";
    c.fillRect(0, 468, VIEW_W, 90);
    c.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = 0; i < 9; i++) c.fillRect(60 + i * 140, 486 + (i % 3) * 20, 62, 4);
    // Ship masts as dark silhouettes.
    c.strokeStyle = "#4a3040";
    c.lineWidth = 7;
    for (const x of [120, 250, 1085, 1180]) {
      c.beginPath(); c.moveTo(x, 470); c.lineTo(x, 210 - (x % 50)); c.stroke();
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, 270); c.lineTo(x + 52, 300); c.moveTo(x, 270); c.lineTo(x - 46, 302); c.stroke();
      c.lineWidth = 7;
    }
  }
  paintPier(c) {
    c.fillStyle = "#8a5a33";
    c.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
    c.fillStyle = "#a06c3c";
    for (let x = 0; x < VIEW_W; x += 106) c.fillRect(x, FLOOR_Y, 100, 16);
    c.strokeStyle = "rgba(60,32,12,0.55)";
    c.lineWidth = 2;
    for (let x = 0; x <= VIEW_W; x += 106) { c.beginPath(); c.moveTo(x, FLOOR_Y); c.lineTo(x, VIEW_H); c.stroke(); }
    c.fillStyle = "#6e4525";
    for (const x of [70, 420, 820, 1170]) c.fillRect(x, FLOOR_Y + 22, 26, 76);
    // Rope posts along the back edge.
    c.fillStyle = "#5d3a1f";
    for (const x of [30, 330, 630, 930, 1220]) c.fillRect(x, FLOOR_Y - 46, 12, 46);
  }
  paintBolt(c, bolt, world) {
    const owner = world.fighters[bolt.owner];
    c.save();
    c.shadowColor = owner.def.light;
    c.shadowBlur = 18;
    c.fillStyle = owner.def.light;
    c.beginPath(); c.arc(bolt.x, bolt.y, 13, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(bolt.x, bolt.y, 6, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  paintParticles(c, world) {
    for (const p of world.particles) {
      c.globalAlpha = Math.max(0, p.life / p.maxLife);
      c.fillStyle = p.color;
      c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    c.globalAlpha = 1;
  }
  paintFighter(c, f, world) {
    const d = f.def;
    const ko = f.state === "ko";
    c.save();
    c.translate(f.x, f.y);
    if (ko) { c.rotate(f.facing * 1.35); c.translate(0, -18); }
    c.scale(f.facing, 1);
    const bob = f.state === "walk" ? Math.sin(world.frame * 0.35 + f.index * 2) * 3 : 0;
    const flash = f.flash > 0;
    const body = flash ? "#ffffff" : d.color;
    // Legs.
    c.strokeStyle = d.dark; c.lineWidth = 11; c.lineCap = "round";
    const step = f.state === "walk" ? Math.sin(world.frame * 0.35) * 13 : 6;
    c.beginPath(); c.moveTo(0, -52 + bob); c.lineTo(-10 - step * 0.4, 0); c.stroke();
    c.beginPath(); c.moveTo(0, -52 + bob); c.lineTo(13 + step * 0.4, 0); c.stroke();
    // Torso.
    c.fillStyle = body;
    c.beginPath(); c.roundRect(-21, -108 + bob, 42, 60, 10); c.fill();
    c.fillStyle = d.light;
    c.fillRect(-21, -84 + bob, 42, 8);
    // Head.
    c.fillStyle = flash ? "#ffffff" : d.skin;
    c.beginPath(); c.arc(2, -124 + bob, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = d.dark;
    c.fillRect(-14, -140 + bob, 32, 9);
    // Arms: guard, block wall, or the striking limb.
    c.strokeStyle = body; c.lineWidth = 10;
    const phase = f.movePhase ? f.movePhase() : "none";
    if (f.state === "block" || f.state === "blockstun") {
      c.beginPath(); c.moveTo(8, -96 + bob); c.lineTo(30, -78 + bob); c.stroke();
      c.strokeStyle = "rgba(220,238,250,0.85)"; c.lineWidth = 5;
      c.beginPath(); c.arc(38, -80 + bob, 24, -1.1, 1.1); c.stroke();
    } else if (f.state === "attack" && f.move === "jab") {
      const ext = phase === "startup" ? 16 : phase === "active" ? 62 : 34;
      c.beginPath(); c.moveTo(10, -98 + bob); c.lineTo(10 + ext, -94 + bob); c.stroke();
      c.beginPath(); c.moveTo(6, -88 + bob); c.lineTo(20, -66 + bob); c.stroke();
    } else if (f.state === "attack" && f.move === "kick") {
      const ext = phase === "startup" ? 14 : phase === "active" ? 76 : 40;
      c.beginPath(); c.moveTo(4, -54 + bob); c.lineTo(8 + ext, -38 + bob); c.stroke();
      c.beginPath(); c.moveTo(8, -96 + bob); c.lineTo(24, -78 + bob); c.stroke();
    } else if (f.state === "attack" && f.move === "special") {
      c.beginPath(); c.moveTo(10, -98 + bob); c.lineTo(42, -88 + bob); c.stroke();
      c.beginPath(); c.moveTo(6, -88 + bob); c.lineTo(38, -76 + bob); c.stroke();
      if (phase !== "recovery") {
        c.fillStyle = d.light;
        c.beginPath(); c.arc(50, -82 + bob, phase === "active" ? 13 : 8, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.beginPath(); c.moveTo(8, -96 + bob); c.lineTo(26, -80 + bob); c.stroke();
      c.beginPath(); c.moveTo(4, -88 + bob); c.lineTo(18, -68 + bob); c.stroke();
    }
    c.restore();
    // Name tag under the feet for clarity in stills.
    c.fillStyle = "rgba(30,16,10,0.65)";
    c.font = "600 14px system-ui, sans-serif";
    c.textAlign = "center";
    c.fillText(f.name, f.x, f.y + 26);
  }
  paintHud(c, world) {
    this.paintBar(c, 40, 26, 520, world.fighters[0], false);
    this.paintBar(c, 720, 26, 520, world.fighters[1], true);
    // Timer disc in the middle.
    c.fillStyle = "#2b1a20";
    c.beginPath(); c.arc(640, 52, 34, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffe9a8";
    c.font = "700 34px system-ui, sans-serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(world.timerSeconds()), 640, 54);
    c.textBaseline = "alphabetic";
    // Round pips.
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < 2; i++) {
        const x = side === 0 ? 586 - i * 22 : 694 + i * 22;
        c.fillStyle = world.wins[side] > i ? "#ffd34d" : "rgba(255,255,255,0.3)";
        c.beginPath(); c.arc(x, 96, 7, 0, Math.PI * 2); c.fill();
      }
    }
  }
  paintBar(c, x, y, w, f, flip) {
    c.fillStyle = "rgba(20,10,14,0.8)";
    c.fillRect(x - 4, y - 4, w + 8, 62);
    c.fillStyle = "#3a2028";
    c.fillRect(x, y, w, 24);
    const frac = Math.max(0, f.health / f.def.health);
    c.fillStyle = frac > 0.3 ? "#f0684f" : "#ff2f27";
    const bw = w * frac;
    c.fillRect(flip ? x + w - bw : x, y, bw, 24);
    c.fillStyle = "#ffffff";
    c.font = "700 19px system-ui, sans-serif";
    c.textAlign = flip ? "right" : "left";
    c.fillText(`${f.name}  ${Math.ceil(f.health)}`, flip ? x + w : x, y + 19);
    // Meter under the health bar.
    c.fillStyle = "#233043";
    c.fillRect(x, y + 32, w, 12);
    c.fillStyle = f.meter >= 50 ? "#ffd34d" : "#7fb0ff";
    const mw = w * (f.meter / METER_MAX);
    c.fillRect(flip ? x + w - mw : x, y + 32, mw, 12);
  }
  paintTitle(c, world) {
    c.fillStyle = "rgba(24,10,16,0.45)";
    c.fillRect(0, 0, VIEW_W, VIEW_H);
    c.textAlign = "center";
    c.fillStyle = "#fff2cf";
    c.font = "800 76px system-ui, sans-serif";
    c.fillText("EMBER CLASH", 640, 190);
    c.fillStyle = "#ffb35c";
    c.font = "700 40px system-ui, sans-serif";
    c.fillText("Dawn Duel", 640, 242);
    c.fillStyle = "#ffffff";
    c.font = "600 26px system-ui, sans-serif";
    c.fillText("Enter untuk mulai", 640, 316);
    c.font = "500 20px system-ui, sans-serif";
    c.fillText("P1  A/D move · W jump · S block · F jab · G kick · H special", 640, 560);
    c.fillText("P2  Arrows move/jump/block · , jab · . kick · / special", 640, 592);
    c.fillText("First to 2 rounds · Special costs 50 meter", 640, 624);
  }
  paintBanner(c, text, sub) {
    c.fillStyle = "rgba(20,8,12,0.55)";
    c.fillRect(0, 268, VIEW_W, 120);
    c.textAlign = "center";
    c.fillStyle = "#ffe9a8";
    c.font = "800 54px system-ui, sans-serif";
    c.fillText(text, 640, 330);
    if (sub) {
      c.fillStyle = "#ffffff";
      c.font = "500 22px system-ui, sans-serif";
      c.fillText(sub, 640, 366);
    }
  }
  paintMatchEnd(c, world) {
    const w = world.winner;
    const name = w >= 0 ? world.fighters[w].name : "Nobody";
    this.paintBanner(c, w >= 0 ? `${name} wins the duel!` : "Draw duel", "Press Enter for a rematch");
  }
}
