import { Grid } from "./grid";

export interface SpriteDef {
  id: string;
  w: number;
  h: number;
  /** Frames laid out left to right form a sprite sheet. */
  frames: string[][];
}

function def(id: string, frames: string[][]): SpriteDef {
  const w = Math.max(...frames.flat().map((r) => r.length));
  const h = Math.max(...frames.map((f) => f.length));
  const norm = frames.map((f) => {
    const rows = f.map((r) => r.padEnd(w, "."));
    while (rows.length < h) rows.push(".".repeat(w));
    return rows;
  });
  return { id, w, h, frames: norm };
}

const slice = (s: SpriteDef, id: string, y0: number, y1: number) =>
  def(id, s.frames.map((f) => f.slice(y0, y1)));

/* ------------------------------ characters ------------------------------ */
const santaA = [
  "......KKKK......",
  ".....KWWWWK.....",
  "....KKRRRRKK....",
  "...KRRRRRRRRK...",
  "..KRRRRRRRRRRK..",
  "..KWWWWWWWWWWK..",
  "..KWWSSSSSSWWK..",
  "..KWSKSSSSKSWK..",
  "..KWSSSSSSSSWK..",
  "..KWWWSSSSWWWK..",
  "..KWWWWWWWWWWK..",
  "...KWWWWWWWWK...",
  "..KRRRRWWRRRRK..",
  ".KRRRRRYYRRRRRK.",
  ".KRRRRRRRRRRRRK.",
  ".KKYYYYYYYYYYKK.",
  ".KRRRRRRRRRRRRK.",
  "..KRRRRRRRRRRK..",
  "..KKKK....KKKK..",
  ".KKKKK....KKKKK.",
];
const santaB = santaA.slice();
santaB[0] = ".......KKKK.....";
santaB[1] = "......KWWWWK....";
santaB[7] = "..KWSSSSSSSSWK..";
santaB[12] = ".KRRRRRWWRRRRRK.";
santaB[13] = ".KRRRRRYYRRRRRK.";
export const santa = def("santa", [santaA, santaB]);
export const santaFace = slice(santa, "santaFace", 0, 12);

const elfA = [
  ".......KK...",
  "......KGGK..",
  ".....KGGGGK.",
  "....KGGGGGGK",
  "...KRRRRRRK.",
  "..KSKSSSSKSK",
  "..KSSSSSSSSK",
  "...KSSPPSSK.",
  "....KKKKKK..",
  "...KGGGGGGK.",
  "..KGGRRRRGGK",
  "..KGGGYYGGGK",
  "..KSGGGGGGSK",
  "...KGGGGGGK.",
  "...KGG..GGK.",
  "...KNN..NNK.",
];
const elfB = elfA.slice();
elfB[11] = "..KSGGYYGGSK";
elfB[12] = "..KGGGGGGGGK";
elfB[5] = "..KSSSSSSSSK";
export const elf = def("elf", [elfA, elfB]);
export const elfFace = slice(elf, "elfFace", 0, 9);

export const reindeer = def("reindeer", [
  [
    "...N...N............",
    "...NN.NN............",
    "....NNN.............",
    "....KNNK............",
    "...KNNNNK...........",
    "...KNKNNK...........",
    "...KNNNNK...........",
    "..KRRNNK............",
    ".....KNNNNNNNNNNNK..",
    "....KNNNNNNNNNNNNNK.",
    "....KNNNNNNNCCNNNNK.",
    "....KNNNNNNNNNNNNNK.",
    ".....KKKKKKKKKKKKK..",
    ".....KNK......KNK...",
    ".....KNK......KNK...",
    ".....KKK......KKK...",
  ],
  [
    "...N...N............",
    "...NN.NN............",
    "....NNN.............",
    "....KNNK............",
    "...KNNNNK...........",
    "...KNKNNK...........",
    "...KNNNNK...........",
    "..KRRNNK............",
    ".....KNNNNNNNNNNNK..",
    "....KNNNNNNNNNNNNNK.",
    "....KNNNNNNNCCNNNNK.",
    "....KNNNNNNNNNNNNNK.",
    ".....KKKKKKKKKKKKK..",
    ".......KNK..KNK.....",
    ".......KNK..KNK.....",
    ".......KKK..KKK.....",
  ],
]);

export const snowman = def("snowman", [
  [
    "....KKKK....",
    "....KKKK....",
    "..KKKKKKKK..",
    "...KWWWWK...",
    "..KWKWWKWK..",
    "..KWWOOWWK..",
    "..KWWWWWWK..",
    "...KKKKKK...",
    "..RRRRRRRR..",
    "NNKWWWWWWKNN",
    "KWWWWKWWWWWK",
    "KWWWWKWWWWWK",
    "KWWWWWWWWWWK",
    ".KWWWWWWWWK.",
    "..KKKKKKKK..",
  ],
]);

/* ------------------------------ presents ------------------------------ */
const giftClosed = [
  "..............",
  "..............",
  "....YY..YY....",
  "...YYYYYYYY...",
  "....YYyyYY....",
  "KKKKKKYYKKKKKK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KKKKKKYYKKKKKK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KaaaaaYYaaaaaK",
  "KaaaaaYYaaaaaK",
  "KKKKKKKKKKKKKK",
];
const giftOpen = [
  "..YY..LL..YY..",
  "...YLLLLLLY...",
  "..KKKKKKKKKK..",
  ".KAAAAYYAAAAK.",
  ".KKKKKKKKKKKK.",
  "..Y...LL...Y..",
  "KKKKKKKKKKKKKK",
  "KLLLLLLLLLLLLK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KAAAAAYYAAAAAK",
  "KaaaaaYYaaaaaK",
  "KaaaaaYYaaaaaK",
  "KKKKKKKKKKKKKK",
];
export const giftBox = def("giftBox", [giftClosed, giftOpen]);

/** A/a placeholders in the gift box are recoloured with these palettes. */
export const GIFT_PALETTES: Record<string, string>[] = [
  { A: "#c62828", a: "#8e1b1b" },
  { A: "#2e9d52", a: "#1f6f3a" },
  { A: "#4a90c2", a: "#2f6a96" },
  { A: "#f4a6b8", a: "#c9748a" },
  { A: "#f08a24", a: "#b5600f" },
  { A: "#9b6ad6", a: "#6b3fa3" },
];

export const coin = def("coin", [
  ["..KKKK..", ".KYYYYK.", "KYYYyYYK", "KYYyYYYK", "KYYyYYYK", "KYYYYYYK", ".KYYYYK.", "..KKKK.."],
  ["...KK...", "..KYYK..", ".KYYyYK.", ".KYyYYK.", ".KYyYYK.", ".KYYYYK.", "..KYYK..", "...KK..."],
  ["...KK...", "...KY...", "...KY...", "...KY...", "...KY...", "...KY...", "...KY...", "...KK..."],
  ["...KK...", "..KYYK..", ".KYYyYK.", ".KYyYYK.", ".KYyYYK.", ".KYYYYK.", "..KYYK..", "...KK..."],
]);

export const cup = def("cup", [
  [
    "..W..W...",
    "...W..W..",
    ".KKKKKK..",
    ".KNNNNKK.",
    ".KNNNNK.K",
    ".KNNNNKK.",
    "..KNNNK..",
    "...KKK...",
  ],
]);

/* ------------------------------ nature ------------------------------ */
function treeGrid(kind: "xmas" | "pine", phase: number) {
  const g = new Grid(16, 24);
  const ext: Record<number, [number, number]> = {};
  const tiers: [number, number, number][] = [
    [2, 8, 1],
    [7, 8, 2],
    [13, 8, 3],
  ];
  for (const [y0, len, hw0] of tiers) {
    for (let i = 0; i < len; i++) {
      const y = y0 + i;
      const hw = Math.min(7, hw0 + Math.floor(i * 0.7));
      const l = 8 - hw;
      const r = 7 + hw;
      ext[y] = [l, r];
      g.hline(l, y, r - l + 1, i % 2 ? "g" : "G");
      g.set(l, y, "D").set(r, y, "D");
      if (kind === "pine" && i < 3) {
        g.set(l + 1, y, "W").set(r - 1, y, "W");
        if (i === 0) g.hline(l, y, r - l + 1, "W");
      }
    }
    g.hline(8 - Math.min(7, hw0 + Math.floor((len - 1) * 0.7)), y0 + len - 1, 2 * Math.min(7, hw0 + Math.floor((len - 1) * 0.7)), "D");
  }
  g.rect(6, 20, 4, 4, "N").vline(6, 20, 4, "n");
  if (kind === "xmas") {
    g.set(7, 0, "Y").set(8, 0, "Y").hline(6, 1, 4, "Y");
    const cols = ["R", "Y", "B", "P"];
    const ys = [5, 8, 11, 14, 17, 19];
    ys.forEach((y, k) => {
      const [l, r] = ext[y] ?? [5, 10];
      const xs = [l + 2, 8, r - 2];
      xs.forEach((x, j) => {
        if ((k + j) % 2 === 0 && x > l && x < r) g.set(x, y, cols[(k + j + phase) % 4]);
      });
    });
  }
  return g.toRows();
}
export const xmasTree = def("xmasTree", [treeGrid("xmas", 0), treeGrid("xmas", 1)]);
export const pineTree = def("pineTree", [treeGrid("pine", 0)]);

export const candyCane = (() => {
  const rows = [".KKKK.", "KRWRRK", "KWKKWK", "KRK.KR"];
  for (let i = 0; i < 14; i++) rows.push(i % 4 < 2 ? ".KRRK." : ".KWWK.");
  rows.push(".KKKK.");
  return def("candyCane", [rows]);
})();

export const wreath = def("wreath", [
  ["..KKKK..", ".KggDgK.", "KgDKKDgK", "KgK..KgK", "KgK..KgK", "KgDKKDgK", ".KgRRgK.", "..KKKK.."],
]);

/* ------------------------------ buildings ------------------------------ */
function house() {
  const g = new Grid(48, 40);
  g.rect(4, 18, 40, 22, "N");
  for (let y = 20; y < 40; y += 3) g.hline(4, y, 40, "n");
  g.outline(4, 18, 40, 22, "K");
  g.roof(0, 3, 48, 16, "R", "r");
  g.box(33, 2, 6, 9, "K", "X").hline(32, 1, 8, "W");
  g.rect(33, 2, 6, 1, "W");
  g.win(9, 24).win(31, 24);
  g.box(20, 26, 8, 14, "K", "D").set(25, 33, "Y").vline(24, 27, 12, "G");
  g.hline(18, 39, 12, "W");
  g.rect(3, 38, 3, 2, "W").rect(42, 38, 3, 2, "W");
  return g.toRows();
}
export const santaHouse = def("santaHouse", [house()]);

function workshop() {
  const g = new Grid(60, 46);
  g.rect(4, 20, 52, 26, "C");
  for (let y = 22; y < 46; y += 4) g.hline(4, y, 52, "c");
  g.rect(4, 38, 52, 8, "X");
  for (let x = 4; x < 56; x += 6) g.vline(x, 38, 8, "x");
  g.outline(4, 20, 52, 26, "K");
  g.roof(0, 4, 60, 17, "G", "D");
  // gear emblem on gable
  g.box(26, 7, 8, 8, "K", "Y");
  g.rect(28, 9, 4, 4, "y").set(29, 10, "K").set(30, 11, "K");
  g.set(30, 6, "K").set(30, 15, "K").set(25, 11, "K").set(34, 11, "K");
  g.win(9, 25, 9, 9).win(42, 25, 9, 9);
  g.box(24, 28, 12, 18, "K", "N").vline(30, 29, 17, "n").set(28, 38, "Y").set(32, 38, "Y");
  g.hline(22, 45, 16, "W");
  g.box(44, 40, 8, 6, "K", "R").hline(44, 42, 8, "Y");
  g.box(8, 40, 6, 6, "K", "B").vline(11, 40, 6, "Y");
  return g.toRows();
}
export const workshopBuilding = def("workshop", [workshop()]);

function sleigh() {
  const g = new Grid(34, 18);
  g.rect(9, 1, 11, 8, "N").outline(9, 1, 11, 8, "K").hline(11, 0, 7, "K").hline(12, 2, 5, "Y");
  g.box(22, 3, 5, 6, "K", "B").vline(24, 3, 6, "Y").hline(22, 5, 5, "Y");
  g.box(3, 7, 26, 7, "K", "R").hline(4, 8, 24, "r").hline(5, 12, 22, "r");
  g.rect(28, 4, 4, 6, "R").vline(31, 4, 6, "K").hline(28, 4, 4, "K");
  g.hline(1, 15, 31, "Y").hline(1, 16, 31, "y");
  g.rect(0, 12, 2, 4, "Y").set(0, 11, "Y");
  g.rect(31, 13, 2, 3, "Y");
  g.vline(8, 14, 2, "K").vline(24, 14, 2, "K");
  return g.toRows();
}
export const sleighSprite = def("sleigh", [sleigh()]);

/* ------------------------------ treasure chest ------------------------------ */
function chest(open: boolean) {
  const g = new Grid(26, 26);
  if (!open) {
    g.rect(3, 4, 20, 8, "N").outline(3, 4, 20, 8, "K");
    g.rect(5, 2, 16, 2, "N").hline(5, 1, 16, "K").set(4, 2, "K").set(21, 2, "K");
    g.hline(4, 11, 18, "n");
  } else {
    g.rect(4, 0, 18, 6, "n").outline(4, 0, 18, 6, "K");
    g.hline(5, 2, 16, "N");
    g.rect(3, 8, 20, 4, "Y").outline(3, 8, 20, 5, "K");
    for (const [x, y] of [[6, 5], [12, 4], [18, 6], [9, 7], [15, 7]]) g.set(x, y, y % 2 ? "Y" : "L");
    g.set(11, 8, "W").set(17, 9, "W");
  }
  g.rect(3, 12, 20, 12, "N").outline(3, 12, 20, 12, "K");
  for (let y = 15; y < 23; y += 3) g.hline(4, y, 18, "n");
  g.rect(6, 12, 3, 12, "Y").rect(17, 12, 3, 12, "Y");
  g.vline(6, 12, 12, "y").vline(17, 12, 12, "y");
  g.hline(3, 12, 20, "K");
  g.box(11, 11, 4, 6, "K", "Y").set(12, 14, "K").set(13, 14, "K");
  g.hline(4, 24, 18, "K").hline(4, 25, 18, "x");
  return g.toRows();
}
export const chestSprite = def("chest", [chest(false), chest(true)]);

/* ------------------------------ backdrops ------------------------------ */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function hills(w: number, h: number, base: number, amp: number, top: string, fill: string, shade: string, seed: number) {
  const g = new Grid(w, h);
  const r = seeded(seed);
  const ph = r() * 6;
  for (let x = 0; x < w; x++) {
    const y = Math.round(base + amp * Math.sin(x / 22 + ph) + (amp / 2) * Math.sin(x / 8 + ph * 2));
    g.set(x, y, top);
    for (let j = y + 1; j < h; j++) g.set(x, j, (x + j) % 11 === 0 && j < y + 5 ? shade : fill);
  }
  return g.toRows();
}
export const hillsFar = def("hillsFar", [hills(256, 44, 14, 6, "W", "B", "w", 3)]);
export const hillsNear = def("hillsNear", [hills(256, 44, 10, 4, "W", "W", "w", 8)]);

function ground() {
  const g = new Grid(256, 60);
  const r = seeded(21);
  g.rect(0, 0, 256, 60, "W");
  for (let i = 0; i < 260; i++) g.set(Math.floor(r() * 256), Math.floor(r() * 60), r() > 0.4 ? "w" : "B");
  // path
  for (let y = 12; y < 60; y++) {
    const half = 12 + (y - 12) * 0.9;
    for (let x = 0; x < 256; x++) if (Math.abs(x - 128) < half && Math.abs(x - 128) > half - 3 ) g.set(x, y, "w");
  }
  return g.toRows();
}
export const groundSnow = def("groundSnow", [ground()]);

function interior() {
  const g = new Grid(160, 90);
  g.rect(0, 0, 160, 62, "N");
  for (let y = 0; y < 62; y += 6) g.hline(0, y, 160, "n");
  for (let x = 0; x < 160; x += 20) g.vline(x, 0, 62, "n");
  g.rect(0, 62, 160, 28, "n");
  for (let x = 0; x < 160; x += 16) g.vline(x, 62, 28, "K");
  g.hline(0, 62, 160, "K").hline(0, 63, 160, "y");
  // window w/ night
  g.box(12, 10, 30, 26, "K", "M");
  g.rect(14, 12, 26, 22, "m");
  for (const [x, y] of [[18, 16], [30, 20], [22, 28], [35, 15]]) g.set(x, y, "W");
  g.vline(27, 10, 26, "N").hline(12, 22, 30, "N").hline(10, 36, 34, "W").hline(12, 37, 30, "w");
  // shelves with presents
  g.rect(106, 22, 46, 3, "n").outline(106, 22, 46, 3, "K");
  g.rect(106, 44, 46, 3, "n").outline(106, 44, 46, 3, "K");
  const cols = ["R", "B", "g", "Y", "P"];
  for (let i = 0; i < 5; i++) {
    g.box(108 + i * 9, 14, 7, 8, "K", cols[i]).vline(111 + i * 9, 14, 8, "Y");
    g.box(108 + i * 9, 36, 7, 8, "K", cols[(i + 2) % 5]).hline(108 + i * 9, 39, 7, "Y");
  }
  // wall garland
  g.hline(52, 6, 50, "g");
  for (let x = 54; x < 102; x += 6) g.set(x, 7, "R").set(x + 3, 7, "Y");
  // rug
  g.rect(40, 80, 80, 8, "R").outline(40, 80, 80, 8, "K").hline(44, 84, 72, "Y");
  return g.toRows();
}
export const workshopInterior = def("workshopInterior", [interior()]);

function machine(phase: number) {
  const g = new Grid(44, 50);
  g.box(8, 8, 28, 30, "K", "X");
  g.rect(10, 10, 24, 3, "W").hline(10, 13, 24, "x");
  g.box(12, 16, 20, 14, "K", "M");
  // magic screen: sparkle
  const spark = [[16, 20], [24, 19], [20, 25], [28, 24], [14, 26]];
  spark.forEach(([x, y], i) => g.set(x, y + ((i + phase) % 2), (i + phase) % 2 ? "Y" : "L"));
  g.rect(20, 21, 4, 4, "Y").outline(19, 20, 6, 6, "y");
  g.box(14, 32, 5, 4, "K", "R").box(24, 32, 5, 4, "K", "g").box(32, 32, 2, 4, "K", "B");
  // pipe + chimney
  g.box(15, 1, 6, 8, "K", "x").hline(14, 0, 8, "W");
  g.box(0, 24, 8, 4, "K", "x").vline(0, 20, 8, "K");
  // gear
  const gx = 38;
  g.box(gx - 2, 20, 8, 8, "K", "Y").rect(gx, 22, 4, 4, "y");
  const t = phase ? [[gx + 2, 18], [gx + 2, 29], [gx - 3, 24], [gx + 7, 24]] : [[gx - 1, 19], [gx + 5, 19], [gx - 1, 29], [gx + 5, 29]];
  t.forEach(([x, y]) => g.set(x, y, "K"));
  // legs + belt
  g.rect(10, 38, 4, 6, "x").rect(30, 38, 4, 6, "x");
  g.box(2, 44, 40, 6, "K", "x");
  for (let x = 4; x < 40; x += 4) g.set(x + (phase ? 2 : 0), 46, "X");
  return g.toRows();
}
export const magicMachine = def("magicMachine", [machine(0), machine(1)]);

export const moon = def("moon", [
  [
    "...CCCC...",
    "..CCCCcc..",
    ".CCCCcc...",
    "CCCCCc....",
    "CCCCCc....",
    "CCCCCc....",
    "CCCCCc....",
    ".CCCCcc...",
    "..CCCCcc..",
    "...CCCC...",
  ],
]);

export const sparkle = def("sparkle", [
  ["...Y...", "...Y...", "..YYY..", "YYYWYYY", "..YYY..", "...Y...", "...Y..."],
  ["..Y.Y..", "...Y...", ".Y.Y.Y.", "YYYWYYY", ".Y.Y.Y.", "...Y...", "..Y.Y.."],
]);

/* ------------------------------ icons (10x10) ------------------------------ */
const icon = (id: string, rows: string[]) => def(id, [rows]);

export const ICONS = {
  technology: icon("i-tech", [
    "..........", ".KKKKKKKK.", ".KBBBBBBK.", ".KBwBBBBK.", ".KBBwBBBK.", ".KBBBBBBK.", ".KKKKKKKK.", "KXXXXXXXXK", "KxxxxxxxxK", ".KKKKKKKK.",
  ]),
  gaming: icon("i-game", [
    "..........", "..........", ".KKKKKKKK.", "KXXXXXXXXK", "KXKXXXXRXK", "KKKKXXYXRK", "KXKXXXXGXK", "KXXKKKKXXK", ".KK....KK.", "..........",
  ]),
  books: icon("i-books", [
    "..........", ".KKKKKK...", ".KBBBBK...", ".KBYYBKKK.", ".KBBBBKRRK", ".KBYYBKRRK", ".KBBBBKRRK", ".KKKKKKKKK", "..........", "..........",
  ]),
  music: icon("i-music", [
    "..........", "....KKKKK.", "....KRRRK.", "....KK..K.", "....K...K.", "....K...K.", "..KKK.KKK.", ".KRRRKRRRK", ".KRRRKRRRK", "..KKK.KKK.",
  ]),
  fitness: icon("i-fit", [
    "..........", "..........", ".KK....KK.", "KXXK..KXXK", "KXXKKKKXXK", "KXXKKKKXXK", "KXXK..KXXK", ".KK....KK.", "..........", "..........",
  ]),
  travel: icon("i-travel", [
    "..........", "...KKKK...", "...K..K...", ".KKKKKKKK.", ".KRRRRRRK.", ".KRRYYRRK.", ".KRRRRRRK.", ".KRRRRRRK.", ".KKKKKKKK.", "..K....K..",
  ]),
  fashion: icon("i-fashion", [
    "..........", "..KK..KK..", ".KRRKKRRK.", "KRRRRRRRRK", "KRRRRRRRRK", ".KKRRRRKK.", "..KRRRRK..", "..KRRRRK..", "..KRRRRK..", "..KKKKKK..",
  ]),
  food: icon("i-food", [
    "..........", "....KR....", "...KWWK...", "..KWWWWK..", ".KWPWWPWK.", ".KWWWWWWK.", ".KKKKKKKK.", "..KcYcYcK.", "...KcYcK..", "....KKK...",
  ]),
  art: icon("i-art", [
    "..........", "..........", "..KKKKKK..", ".KCCCCCCK.", "KCRRCCBBCK", "KCRRCCBBCK", "KCCCGGCCCK", ".KCCGGCCK.", "..KKKKKK..", "..........",
  ]),
  photography: icon("i-photo", [
    "..........", "...KKKK...", ".KKKKKKKK.", "KXXXXXXXXK", "KXXKKKKXXK", "KXKBBwKXXK", "KXKBBBKXXK", "KXXKKKKXXK", "KxxxxxxxxK", ".KKKKKKKK.",
  ]),
  sports: icon("i-sports", [
    "..KKKKKK..", ".KOOKKOOK.", "KOOOOKOOOK", "KOOOOKOOOK", "KKKKKKKKKK", "KOOOOKOOOK", "KOOOOKOOOK", ".KOOKKOOK.", "..KKKKKK..", "..........",
  ]),
  movies: icon("i-movies", [
    "..........", "KKKKKKKKKK", "KRWRWRWRWK", "KKKKKKKKKK", "KnnnnnnnnK", "KnnYnnnnnK", "KnnnnYnnnK", "KnnnnnnnnK", "KKKKKKKKKK", "..........",
  ]),
  heart: icon("i-heart", [
    "..........", ".KKK..KKK.", "KRRRKKRRRK", "KRWRRRRRRK", "KRRRRRRRRK", ".KRRRRRRK.", "..KRRRRK..", "...KRRK...", "....KK....", "..........",
  ]),
  star: icon("i-star", [
    "....KK....", "...KYYK...", "KKKKYYKKKK", "KYYYYYYYYK", ".KYYYYYYK.", "..KYYYYK..", ".KYYKKYYK.", ".KYK..KYK.", "..K....K..", "..........",
  ]),
  bag: icon("i-bag", [
    "..........", "..KKKKKK..", ".KRRRRRRK.", "KRRRRRRRRK", "KRRKKKKRRK", "KRRKYYKRRK", "KRRKKKKRRK", "KRRRRRRRRK", ".KKKKKKKK.", "..........",
  ]),
  trophy: icon("i-trophy", [
    "..........", ".KKKKKKKK.", "KYYYYYYYYK", "KYYWYYYYYK", ".KYYYYYYK.", "..KYYYYK..", "...KYYK...", "....KK....", "...KYYK...", "..KKKKKK..",
  ]),
  speakerOn: icon("i-sound-on", [
    "..........", "....W.....", "...WW..W..", ".WWWW...W.", ".WKKW.W.W.", ".WKKW.W.W.", ".WWWW...W.", "...WW..W..", "....W.....", "..........",
  ]),
  speakerOff: icon("i-sound-off", [
    "..........", "....W.....", "...WW.Y..Y", ".WWWW..YY.", ".WKKW..YY.", ".WKKW..YY.", ".WWWW.Y..Y", "...WW.....", "....W.....", "..........",
  ]),
  musicOn: icon("i-music-on", [
    "..........", "....WWWWW.", "....WWWWW.", "....WW..W.", "....W...W.", "....W...W.", "..WWW.WWW.", ".WWWWWWWWW", ".WWWWWWWWW", "..WWW.WWW.",
  ]),
  lock: icon("i-lock", [
    "...KKKK...", "..K....K..", "..K....K..", ".KKKKKKKK.", ".KYYYYYYK.", ".KYYKKYYK.", ".KYYKKYYK.", ".KYYYYYYK.", ".KKKKKKKK.", "..........",
  ]),
  flake: icon("i-flake", [
    "....WW....", "W..WWWW..W", ".WW.WW.WW.", "..WWWWWW..", "WWWWWWWWWW", "WWWWWWWWWW", "..WWWWWW..", ".WW.WW.WW.", "W..WWWW..W", "....WW....",
  ]),
};
export type IconName = keyof typeof ICONS;
