// One duelist: physics, attack phases, and taking a hit.
import { FLOOR_Y, GRAVITY, WALL_LEFT, WALL_RIGHT, MOVES, METER_MAX, CHIP_RATIO, HITSTUN, BLOCKSTUN } from "./config.js";

export class Fighter {
  constructor(def, index) {
    this.def = def;
    this.index = index;
    this.name = def.name;
    this.width = 54;
    this.height = 118;
    this.reset(def.startX);
  }
  reset(x) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.health = this.def.health;
    this.meter = 0;
    this.facing = this.index === 0 ? 1 : -1;
    this.state = "idle";
    this.stateFrame = 0;
    this.move = null;
    this.moveFrame = 0;
    this.hitDone = false;
    this.spawnedBolt = false;
    this.grounded = true;
    this.flash = 0;
  }
  get alive() { return this.health > 0; }
  bodyBox() {
    return { x1: this.x - this.width / 2, x2: this.x + this.width / 2, y1: this.y - this.height, y2: this.y };
  }
  attackBox() {
    if (!this.move || this.state !== "attack") return null;
    const spec = MOVES[this.move];
    const phase = this.movePhase();
    if (phase !== "active") return null;
    const reach = spec.range + this.def.reachBonus;
    const cx = this.facing === 1 ? this.x + this.width / 2 : this.x - this.width / 2;
    return {
      x1: this.facing === 1 ? cx : cx - reach,
      x2: this.facing === 1 ? cx + reach : cx,
      y1: this.y - spec.height - 22,
      y2: this.y - spec.height + 22,
    };
  }
  movePhase() {
    if (!this.move) return "none";
    const spec = MOVES[this.move];
    if (this.moveFrame < spec.startup) return "startup";
    if (this.moveFrame < spec.startup + spec.active) return "active";
    return "recovery";
  }
  moveTotal(moveName) {
    const s = MOVES[moveName];
    return s.startup + s.active + s.recovery;
  }
  faceOpponent(foe) {
    if (this.state === "attack" || this.state === "hitstun" || this.state === "ko") return;
    this.facing = foe.x >= this.x ? 1 : -1;
  }
  startMove(name) {
    this.state = "attack";
    this.move = name;
    this.moveFrame = 0;
    this.hitDone = false;
    this.spawnedBolt = false;
    this.vx = 0;
  }
  // Returns "special" on the frame a bolt should leave the hands.
  update(ctrl, foe, events) {
    this.stateFrame++;
    if (this.flash > 0) this.flash--;
    let spawnBolt = false;
    if (this.state === "ko") return spawnBolt;

    if (this.state === "hitstun" || this.state === "blockstun") {
      if (this.stateFrame >= this.stunTotal) { this.state = "idle"; this.stateFrame = 0; }
    } else if (this.state === "attack") {
      this.moveFrame++;
      if (this.move === "special" && this.movePhase() === "active" && !this.spawnedBolt) {
        this.spawnedBolt = true;
        spawnBolt = true;
      }
      if (this.moveFrame >= this.moveTotal(this.move)) {
        this.state = "idle"; this.move = null; this.moveFrame = 0;
      }
    } else if (this.grounded) {
      this.faceOpponent(foe);
      if (ctrl.specialPressed && this.meter >= 50) {
        this.meter -= 50;
        this.startMove("special");
        events.push("special");
      } else if (ctrl.jabPressed) { this.startMove("jab"); events.push("whiff"); }
      else if (ctrl.kickPressed) { this.startMove("kick"); events.push("whiff"); }
      else if (ctrl.block) { this.state = "block"; this.vx = 0; }
      else {
        let dir = 0;
        if (ctrl.left) dir -= 1;
        if (ctrl.right) dir += 1;
        this.vx = dir * this.def.walkSpeed;
        this.state = dir !== 0 ? "walk" : "idle";
        if (ctrl.jumpPressed) {
          this.vy = -this.def.jumpSpeed;
          this.grounded = false;
          this.state = "jump";
          events.push("jump");
        }
      }
      if (this.state === "block" && !ctrl.block) this.state = "idle";
    }
    // Airborne fighters keep their drift and cannot start ground moves.
    if (!this.grounded) this.vx *= 0.995;
    this.x += this.vx;
    if (!this.grounded || this.vy !== 0) {
      this.y += this.vy;
      this.vy += GRAVITY;
      if (this.y >= FLOOR_Y) { this.y = FLOOR_Y; this.vy = 0; this.grounded = true; if (this.state === "jump") this.state = "idle"; }
    }
    // Friction for states that are not walking.
    if (this.state !== "walk") this.vx *= 0.72;
    this.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, this.x));
    return spawnBolt;
  }
  takeHit(kind, damage, knockback, attackerFacing, blocking) {
    const isBlock = blocking && this.grounded;
    const dealt = isBlock ? Math.ceil(damage * CHIP_RATIO) : damage;
    this.health = Math.max(0, this.health - dealt);
    this.meter = Math.min(METER_MAX, this.meter + (isBlock ? 6 : 10));
    this.vx = attackerFacing * knockback;
    this.x += attackerFacing * knockback * 1.6;
    this.flash = 6;
    if (this.health <= 0) {
      this.state = "ko"; this.stateFrame = 0; this.move = null;
      return { dealt, blocked: isBlock, ko: true };
    }
    this.state = isBlock ? "blockstun" : "hitstun";
    this.stateFrame = 0;
    this.move = null;
    this.stunTotal = isBlock ? (BLOCKSTUN[kind] ?? 7) : (HITSTUN[kind] ?? 12);
    return { dealt, blocked: isBlock, ko: false };
  }
  gainMeter(amount) {
    this.meter = Math.min(METER_MAX, this.meter + amount);
  }
}
