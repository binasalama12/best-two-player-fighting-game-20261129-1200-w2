// Deterministic staging for screenshots: same seed, same frame.
import { IDLE_CTRL } from "./world.js";

export function readShotParams() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  const seedRaw = params.get("seed");
  const seed = seedRaw === null ? 20261129 : Number(seedRaw) || 20261129;
  return { shot, seed };
}

function ctrl(patch) {
  return { ...IDLE_CTRL, ...patch };
}
function press(patch) {
  const out = ctrl(patch);
  for (const key of ["jab", "kick", "special", "jump"]) {
    if (patch[key]) out[key + "Pressed"] = true;
  }
  return out;
}

// A little choreography both scenes share: close in, trade blows.
function scriptFor(frame) {
  const p1 = ctrl({});
  const p2 = ctrl({});
  if (frame < 55) { p1.right = true; p2.left = true; }
  else if (frame === 55) return [press({ jab: true }), ctrl({})];
  else if (frame < 70) { /* recover */ }
  else if (frame === 70) return [ctrl({}), press({ kick: true })];
  else if (frame < 95) { p1.left = true; }
  else if (frame === 95) return [press({ kick: true }), ctrl({ block: true })];
  else if (frame < 130) { p2.block = true; }
  else if (frame === 130) return [ctrl({}), press({ jab: true })];
  else if (frame < 160) { p1.right = true; p2.left = true; }
  return [p1, p2];
}

function runFrames(world, frames, script) {
  for (let i = 0; i < frames; i++) world.step(script(i));
}

export function stageShot(world, shot) {
  if (!shot || shot === "start") {
    world.screen = "title";
    return;
  }
  world.startMatch();
  if (shot === "play") {
    runFrames(world, 165, (i) => scriptFor(i));
    return;
  }
  if (shot === "special") {
    runFrames(world, 150, (i) => scriptFor(i));
    // Top up Dawn and fire the bolt so it is mid-flight in the still.
    world.fighters[0].meter = 90;
    world.fighters[0].x = 430;
    world.fighters[1].x = 830;
    world.step([press({ special: true }), ctrl({})]);
    for (let i = 0; i < 19; i++) world.step([ctrl({}), ctrl({})]);
    return;
  }
  if (shot === "end") {
    runFrames(world, 120, (i) => scriptFor(i));
    const loser = world.fighters[1];
    loser.health = 0;
    loser.state = "ko";
    loser.stateFrame = 4;
    world.fighters[0].state = "idle";
    world.wins = [2, 0];
    world.winner = 0;
    world.screen = "matchEnd";
    world.announce = "K.O.!";
    return;
  }
  world.screen = "title";
}
