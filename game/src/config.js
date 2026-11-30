// Ember Clash — configuration: fighters, stage palette, tuning.
// Two original fighters: Ash the ember brawler (slow, heavy, fireball)
// and Gale the storm dancer (fast, light, wind slash).
// Dawn Duel tuning pass: slightly quicker footwork, heavier kicks,
// a longer round clock and a touch more meter for the attacker.
export const GAME_TITLE = 'Ember Clash: Dawn Duel';
export const GAME_TAGLINE = 'FIRST LIGHT. LAST FIGHTER STANDING.';
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const FLOOR_Y = 600;
export const ROUND_TIME = 65;
export const ROUNDS_TO_WIN = 2;

export const FIGHTERS = [
  {
    name: 'ASH',
    full: 'Ash, Ember Brawler',
    color: '#ff7a2f',
    dark: '#c24e12',
    trim: '#ffd23f',
    skin: '#f2c29b',
    hair: '#ff4d00',
    speed: 3.6,
    jump: -13.8,
    hp: 100,
    jab: { dmg: 4, range: 64, startup: 5, active: 3, recover: 7, reach: 78, kb: 2 },
    kick: { dmg: 9, range: 92, startup: 10, active: 4, recover: 15, reach: 108, kb: 7 },
    special: { dmg: 12, cost: 50, speed: 9.5, startup: 14, recover: 19 },
    weight: 1.0,
  },
  {
    name: 'GALE',
    full: 'Gale, Storm Dancer',
    color: '#2fd8c8',
    dark: '#0f8f84',
    trim: '#e8fff9',
    skin: '#e8b98a',
    hair: '#0e5f6e',
    speed: 4.9,
    jump: -14.9,
    hp: 100,
    jab: { dmg: 3, range: 58, startup: 4, active: 3, recover: 6, reach: 72, kb: 2 },
    kick: { dmg: 7, range: 96, startup: 8, active: 4, recover: 12, reach: 112, kb: 6 },
    special: { dmg: 10, cost: 50, speed: 12.5, startup: 11, recover: 15 },
    weight: 0.9,
  },
];

export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', kick: 'Period', special: 'Slash' },
};

export const STAGE = {
  skyTop: '#2a0a3d',
  skyMid: '#b565a7',
  skyBot: '#ffb36b',
  sun: '#ffe9a8',
  mountain: '#3a2b5c',
  dojo: '#4a2c1a',
  floor: '#6b3d22',
  floorLine: '#4a2a16',
  lantern: '#ff5a3c',
};
