// Arena, fighter and move tuning for Ember Clash: Dawn Duel.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 622;
export const WALL_LEFT = 56;
export const WALL_RIGHT = 1224;
export const GRAVITY = 0.72;
export const ROUND_SECONDS = 60;
export const METER_MAX = 100;
export const SPECIAL_COST = 50;
export const WINS_NEEDED = 2;
export const FIXED_FPS = 60;

export const FIGHTERS = [
  {
    name: "Dawn",
    color: "#e8a13a",
    dark: "#9a5f16",
    light: "#ffd98a",
    skin: "#f2c79b",
    startX: 380,
    health: 100,
    walkSpeed: 4.6,
    jumpSpeed: 13.8,
    reachBonus: 0,
  },
  {
    name: "Rook",
    color: "#5a6b7d",
    dark: "#33404d",
    light: "#a9bccb",
    skin: "#d9a37e",
    startX: 900,
    health: 100,
    walkSpeed: 4.3,
    jumpSpeed: 13.4,
    reachBonus: 6,
  },
];

export const MOVES = {
  jab:     { damage: 5,  range: 76,  startup: 5,  active: 4, recovery: 9,  knockback: 3.2, height: 88 },
  kick:    { damage: 9,  range: 98,  startup: 10, active: 5, recovery: 15, knockback: 5.4, height: 52 },
  special: { damage: 12, range: 30,  startup: 14, active: 6, recovery: 22, knockback: 6.0, height: 84 },
};

export const CHIP_RATIO = 0.15;
export const HITSTUN = { jab: 11, kick: 16, special: 19, bolt: 15 };
export const BLOCKSTUN = { jab: 6, kick: 9, special: 11, bolt: 8 };
