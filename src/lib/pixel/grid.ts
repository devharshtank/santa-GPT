/** Palette: one character per colour. "." is transparent. */
export const PALETTE: Record<string, string> = {
  K: "#1b1f2e", // outline
  W: "#f8fbff", // snow white
  w: "#c9dcef", // snow shade
  B: "#8ecae6", // icy blue
  b: "#4a90c2", // deep ice
  R: "#c62828", // christmas red
  r: "#8e1b1b",
  G: "#1f6f3a", // forest green
  g: "#2e9d52",
  D: "#14502a",
  Y: "#ffd23f", // pixel gold
  y: "#d99a1a",
  C: "#fff1d6", // warm cream
  c: "#e8c99b",
  S: "#f2b68c", // skin
  s: "#d98f65",
  N: "#7a4a2a", // wood
  n: "#4e2e19",
  O: "#f08a24",
  P: "#f4a6b8",
  X: "#8d97a8", // stone
  x: "#5c6578",
  L: "#ffe9a0", // window glow
  M: "#0b1d3a", // night
  m: "#1b3a6b",
};

/** Tiny mutable character grid used to build larger sprites programmatically. */
export class Grid {
  rows: string[][];
  constructor(
    public w: number,
    public h: number,
  ) {
    this.rows = Array.from({ length: h }, () => Array<string>(w).fill("."));
  }
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.rows[y][x] = c;
    return this;
  }
  get(x: number, y: number) {
    return this.rows[y]?.[x] ?? ".";
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  hline(x: number, y: number, w: number, c: string) {
    return this.rect(x, y, w, 1, c);
  }
  vline(x: number, y: number, h: number, c: string) {
    return this.rect(x, y, 1, h, c);
  }
  outline(x: number, y: number, w: number, h: number, c: string) {
    this.hline(x, y, w, c).hline(x, y + h - 1, w, c).vline(x, y, h, c).vline(x + w - 1, y, h, c);
    return this;
  }
  box(x: number, y: number, w: number, h: number, edge: string, fill: string) {
    return this.rect(x, y, w, h, fill).outline(x, y, w, h, edge);
  }
  /** Sloped roof: 1px inset per row. */
  roof(x: number, y: number, w: number, h: number, fill: string, shingle: string, edge = "K") {
    for (let i = 0; i < h; i++) {
      const inset = h - 1 - i;
      const l = x + inset;
      const r = x + w - 1 - inset;
      if (r < l) continue;
      this.hline(l, y + i, r - l + 1, i % 3 === 2 ? shingle : fill);
      this.set(l, y + i, edge).set(r, y + i, edge);
      if (r - l > 3) this.set(l + 1, y + i, "W").set(r - 1, y + i, "W");
    }
    this.hline(x + h - 1, y, w - 2 * (h - 1), edge);
    // eave
    this.hline(x, y + h - 1, w, edge);
    for (let i = x + 1; i < x + w - 1; i += 3) this.set(i, y + h - 2, "W").set(i + 1, y + h - 2, "W");
    return this;
  }
  win(x: number, y: number, w = 8, h = 8) {
    this.box(x, y, w, h, "K", "L");
    this.vline(x + (w >> 1), y + 1, h - 2, "N");
    this.hline(x + 1, y + (h >> 1), w - 2, "N");
    this.hline(x - 1, y + h, w + 2, "W");
    return this;
  }
  toRows() {
    return this.rows.map((r) => r.join(""));
  }
}
