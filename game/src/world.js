// Match state: fighters, bolts, particles, rounds and screen flow.
import { FIGHTERS, MOVES, ROUND_SECONDS, FIXED_FPS, WINS_NEEDED, METER_MAX } from "./config.js";
import { Fighter } from "./fighter.js";
import { Rng } from "./rng.js";

const IDLE_CTRL = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false, jabPressed: false, kickPressed: false, specialPressed: false, jumpPressed: false };

export class World {
  constructor(seed = 20261129) {
    this.rng = new Rng(seed);
    this.screen = "title";
    this.fighters = FIGHTERS.map((d, i) => new Fighter(d, i));
    this.bolts = [];
    this.particles = [];
    this.shake = 0;
    this.frame = 0;
    this.round = 1;
    this.wins = [0, 0];
    this.timerFrames = ROUND_SECONDS * FIXED_FPS;
    this.stateTimer = 0;
    this.winner = -1;
    this.announce = "";
    this.hitStop = 0;
    this.events = [];
  }
  resetRound() {
    this.fighters.forEach((f, i) => { const m = f.meter; f.reset(FIGHTERS[i].startX); f.meter = Math.floor(m / 2); });
    this.bolts = [];
    this.particles = [];
    this.timerFrames = ROUND_SECONDS * FIXED_FPS;
    this.winner = -1;
    this.hitStop = 0;
  }
  startMatch() {
    this.wins = [0, 0];
    this.round = 1;
    this.fighters.forEach((f, i) => { f.reset(FIGHTERS[i].startX); f.meter = 0; });
    this.resetRound();
    this.fighters.forEach((f) => { f.meter = 0; });
    this.screen = "fight";
    this.announce = "Round 1 — Fight!";
    this.stateTimer = 0;
  }
  timerSeconds() {
    return Math.max(0, Math.ceil(this.timerFrames / FIXED_FPS));
  }
  burst(x, y, color, n, spread = 3) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y,
        vx: this.rng.range(-spread, spread),
        vy: this.rng.range(-3.4, 0.6),
        life: this.rng.int(10, 24),
        maxLife: 24,
        color,
        size: this.rng.range(2, 5),
      });
    }
  }
  dust(x) {
    this.particles.push({ x, y: 620, vx: this.rng.range(-1, 1), vy: this.rng.range(-1.2, -0.3), life: 16, maxLife: 16, color: "#c9a06a", size: 4 });
  }
  endRound(winnerIdx, why) {
    this.winner = winnerIdx;
    if (winnerIdx >= 0) this.wins[winnerIdx]++;
    this.announce = why;
    this.stateTimer = 0;
    if (this.wins[0] >= WINS_NEEDED || this.wins[1] >= WINS_NEEDED) this.screen = "matchEnd";
    else this.screen = "roundEnd";
    this.events.push("ko");
  }
  step(ctrlPair) {
    this.frame++;
    this.events = [];
    if (this.shake > 0) this.shake *= 0.82;
    if (this.shake < 0.2) this.shake = 0;
    this.updateParticles();
    if (this.screen === "title" || this.screen === "matchEnd") return this.events;
    if (this.screen === "roundEnd") {
      this.stateTimer++;
      // Let the loser settle, then set up the next round.
      this.fighters.forEach((f) => f.update(IDLE_CTRL, this.fighters[1 - f.index], []));
      if (this.stateTimer > 150) {
        this.round++;
        this.resetRound();
        this.screen = "fight";
        this.announce = `Round ${this.round} — Fight!`;
      }
      return this.events;
    }
    // Fight screen.
    if (this.hitStop > 0) { this.hitStop--; return this.events; }
    this.timerFrames--;
    const [a, b] = this.fighters;
    const evA = [], evB = [];
    const spawnA = a.update(ctrlPair[0], b, evA);
    const spawnB = b.update(ctrlPair[1], a, evB);
    this.events.push(...evA, ...evB);
    if (spawnA) this.launchBolt(a);
    if (spawnB) this.launchBolt(b);
    if (a.state === "walk" && this.frame % 14 === 0) this.dust(a.x);
    if (b.state === "walk" && this.frame % 14 === 0) this.dust(b.x);
    this.resolveMelee(a, b);
    this.resolveMelee(b, a);
    this.updateBolts();
    this.separateBodies();
    if (a.health <= 0 || b.health <= 0) {
      const w = a.health > 0 ? 0 : b.health > 0 ? 1 : -1;
      this.endRound(w, w >= 0 ? "K.O.!" : "Double K.O.!");
    } else if (this.timerFrames <= 0) {
      const w = a.health === b.health ? -1 : a.health > b.health ? 0 : 1;
      if (w >= 0) this.fighters[1 - w].state = "ko";
      this.endRound(w, "Time! Decision");
    }
    return this.events;
  }
  launchBolt(owner) {
    this.bolts.push({
      owner: owner.index,
      x: owner.x + owner.facing * 46,
      y: owner.y - 86,
      vx: owner.facing * 9.5,
      damage: MOVES.special.damage,
      life: 90,
    });
    this.burst(owner.x + owner.facing * 40, owner.y - 86, owner.def.light, 7, 1.6);
  }
  separateBodies() {
    const [a, b] = this.fighters;
    const minGap = 52;
    if (Math.abs(a.y - b.y) < 40 && Math.abs(a.x - b.x) < minGap) {
      const push = (minGap - Math.abs(a.x - b.x)) / 2 + 0.5;
      const dir = a.x <= b.x ? -1 : 1;
      a.x += dir * push; b.x -= dir * push;
    }
  }
  resolveMelee(att, def) {
    if (att.state !== "attack" || !att.move || att.move === "special" || att.hitDone) return;
    const box = att.attackBox();
    if (!box) return;
    const body = def.bodyBox();
    const overlap = box.x1 < body.x2 && box.x2 > body.x1 && box.y1 < body.y2 && box.y2 > body.y1;
    if (!overlap || def.state === "ko") return;
    att.hitDone = true;
    const spec = MOVES[att.move];
    const blocking = def.state === "block" || def.state === "blockstun";
    const result = def.takeHit(att.move, spec.damage, spec.knockback, att.facing, blocking);
    att.gainMeter(result.blocked ? 4 : 8);
    this.hitStop = result.blocked ? 2 : 5;
    this.shake = result.blocked ? 2.5 : 5.5;
    const hx = att.facing === 1 ? body.x1 : body.x2;
    this.burst(hx, (box.y1 + box.y2) / 2, result.blocked ? "#dfe9f2" : "#ffcf6e", result.blocked ? 6 : 11);
    this.events.push(result.blocked ? "block" : "hit");
  }
  updateBolts() {
    const kept = [];
    for (const bolt of this.bolts) {
      bolt.x += bolt.vx;
      bolt.life--;
      const target = this.fighters[1 - bolt.owner];
      const body = target.bodyBox();
      const hits = target.state !== "ko" && bolt.x > body.x1 && bolt.x < body.x2 && bolt.y > body.y1 && bolt.y < body.y2;
      if (hits) {
        const blocking = target.state === "block" || target.state === "blockstun";
        const result = target.takeHit("bolt", bolt.damage, 6, bolt.vx > 0 ? 1 : -1, blocking);
        this.fighters[bolt.owner].gainMeter(6);
        this.hitStop = 4; this.shake = 6;
        this.burst(bolt.x, bolt.y, "#ffe9a8", 14);
        this.events.push(result.blocked ? "block" : "hit");
        continue;
      }
      if (bolt.life > 0 && bolt.x > 10 && bolt.x < 1270) kept.push(bolt);
    }
    this.bolts = kept;
  }
  updateParticles() {
    const kept = [];
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life--;
      if (p.life > 0) kept.push(p);
    }
    this.particles = kept;
  }
}
export { IDLE_CTRL, METER_MAX };
