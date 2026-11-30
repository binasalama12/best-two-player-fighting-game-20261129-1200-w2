// Keyboard state for both players, with pressed-edge detection.
const P1_KEYS = {
  left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS",
  jab: "KeyF", kick: "KeyG", special: "KeyH",
};
const P2_KEYS = {
  left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown",
  jab: "Comma", kick: "Period", special: "Slash",
};

export class Input {
  constructor() {
    this.down = new Set();
    this.edges = new Set();
    this.startEdge = false;
    this.muteEdge = false;
    window.addEventListener("keydown", (ev) => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Slash"].includes(ev.code)) ev.preventDefault();
      if (!ev.repeat) {
        if (!this.down.has(ev.code)) this.edges.add(ev.code);
        if (ev.code === "Enter") this.startEdge = true;
        if (ev.code === "KeyM") this.muteEdge = true;
      }
      this.down.add(ev.code);
    });
    window.addEventListener("keyup", (ev) => this.down.delete(ev.code));
    window.addEventListener("blur", () => this.clearAll());
  }
  clearAll() {
    this.down.clear();
    this.edges.clear();
    this.startEdge = false;
    this.muteEdge = false;
  }
  controlsFor(index) {
    const map = index === 0 ? P1_KEYS : P2_KEYS;
    const out = {};
    for (const action of Object.keys(map)) {
      out[action] = this.down.has(map[action]);
      out[action + "Pressed"] = this.edges.has(map[action]);
    }
    return out;
  }
  consumeStart() {
    const was = this.startEdge;
    this.startEdge = false;
    return was;
  }
  consumeMute() {
    const was = this.muteEdge;
    this.muteEdge = false;
    return was;
  }
  endFrame() {
    this.edges.clear();
    this.startEdge = false;
    this.muteEdge = false;
  }
}
