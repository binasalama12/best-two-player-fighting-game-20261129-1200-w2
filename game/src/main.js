// Bootstrap: wire world, renderer, input and sound together.
import { World } from "./world.js";
import { Renderer } from "./render.js";
import { Input } from "./input.js";
import { SoundBank } from "./audio.js";
import { readShotParams, stageShot } from "./shots.js";
import { FIXED_FPS } from "./config.js";

const canvas = document.getElementById("stage");
const { shot, seed } = readShotParams();
const world = new World(seed);
const renderer = new Renderer(canvas);
const input = new Input();
const sound = new SoundBank();

function playEvents(events) {
  for (const ev of events) {
    if (ev === "hit") { sound.hit(); }
    else if (ev === "land") sound.land();
    else if (ev === "block") sound.block();
    else if (ev === "jump") sound.jump();
    else if (ev === "whiff") sound.whiff();
    else if (ev === "special") sound.special();
    else if (ev === "ko") sound.ko();
  }
}

if (shot) {
  stageShot(world, shot);
  renderer.draw(world);
} else {
  let last = performance.now();
  let acc = 0;
  const stepMs = 1000 / FIXED_FPS;
  function frame(now) {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= stepMs) {
      acc -= stepMs;
      const wantsStart = input.consumeStart();
      if (input.consumeMute()) sound.toggleMute();
      if (wantsStart && (world.screen === "title" || world.screen === "matchEnd")) {
        sound.resume();
        sound.bell();
        world.startMatch();
      }
      sound.resume();
      const events = world.step([input.controlsFor(0), input.controlsFor(1)]);
      playEvents(events);
      input.endFrame();
    }
    renderer.draw(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
