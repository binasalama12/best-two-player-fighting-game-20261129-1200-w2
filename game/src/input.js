// Keyboard + mouse input. Two players share one keyboard; the mouse
// clicks the title-screen buttons. Keys are read by `code`, so layout
// does not matter. A short dash is read here too: a fresh double-tap of
// a direction key (within 14 frames) reports dashLeft / dashRight once.
import { KEYS } from './config.js';
const down = new Set();
const pressed = new Set();
const lastTap = new Map(); // code -> frame of the previous fresh press
const dashQueued = new Set(); // movement codes whose double-tap fired
let frameNo = 0;
const DASH_WINDOW = 15;
export const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
export function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      pressed.add(e.code);
      const prev = lastTap.get(e.code);
      if (prev !== undefined && frameNo - prev <= DASH_WINDOW) dashQueued.add(e.code);
      lastTap.set(e.code, frameNo);
    }
    down.add(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); pressed.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
  });
}
export function isDown(code) { return down.has(code); }
export function wasPressed(code) { return pressed.has(code); }
export function endFrame() { pressed.clear(); mouse.clicked = false; dashQueued.clear(); frameNo += 1; }
/** Read the held movement/attack state of one player ('p1' | 'p2'). */
export function readPlayer(which) {
  const k = KEYS[which];
  return {
    left: down.has(k.left),
    right: down.has(k.right),
    jump: pressed.has(k.jump),
    block: down.has(k.block),
    jab: pressed.has(k.jab),
    kick: pressed.has(k.kick),
    special: pressed.has(k.special),
    dashLeft: dashQueued.has(k.left),
    dashRight: dashQueued.has(k.right),
  };
}
export function anyKey() { return pressed.size > 0; }
