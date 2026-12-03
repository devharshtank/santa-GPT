/** Tiny WebAudio synth: sound effects and an original looping chiptune. No audio files. */

type Sfx = "click" | "confirm" | "open" | "level" | "coin" | "error" | "whoosh" | "hoho" | "jingle" | "giggle" | "boing";

let ctx: AudioContext | null = null;
let soundOn = true;
let musicOn = false;
let musicTimer: ReturnType<typeof setTimeout> | null = null;
let step = 0;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.02);
}

const SEQ: Record<Sfx, [number, number, number][]> = {
  click: [[660, 0, 0.05]],
  confirm: [[523, 0, 0.08], [784, 0.08, 0.12]],
  open: [[392, 0, 0.08], [523, 0.08, 0.08], [659, 0.16, 0.08], [784, 0.24, 0.08], [1047, 0.32, 0.25]],
  level: [[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.1], [784, 0.4, 0.1], [1047, 0.5, 0.3]],
  coin: [[988, 0, 0.07], [1319, 0.07, 0.18]],
  error: [[196, 0, 0.15], [147, 0.15, 0.25]],
  whoosh: [[300, 0, 0.05], [450, 0.05, 0.05], [700, 0.1, 0.08]],
  hoho: [[196, 0, 0.12], [196, 0.2, 0.12], [147, 0.4, 0.3]],
  jingle: [[1319, 0, 0.06], [1568, 0.08, 0.06], [1319, 0.16, 0.06], [1568, 0.24, 0.12]],
  giggle: [[880, 0, 0.05], [1175, 0.07, 0.05], [880, 0.14, 0.05], [1319, 0.21, 0.09]],
  boing: [[392, 0, 0.06], [523, 0.06, 0.06], [330, 0.14, 0.14]],
};

export function sfx(name: Sfx) {
  if (!soundOn) return;
  for (const [f, s, d] of SEQ[name]) tone(f, s, d, "square", 0.05);
}

// Original melody in C major pentatonic (notes in Hz, 0 = rest).
const MELODY = [659, 784, 880, 784, 659, 0, 523, 0, 587, 659, 784, 659, 587, 0, 392, 0, 659, 784, 1047, 880, 784, 0, 659, 0, 587, 523, 587, 659, 523, 0, 0, 0];
const BASS = [131, 131, 196, 196, 175, 175, 196, 196];

function tick() {
  if (!musicOn) return;
  const n = MELODY[step % MELODY.length];
  if (n) tone(n, 0, 0.22, "square", 0.025);
  if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], 0, 0.5, "triangle", 0.05);
  step++;
  musicTimer = setTimeout(tick, 230);
}

export function setAudioPrefs(s: boolean, m: boolean) {
  soundOn = s;
  const was = musicOn;
  musicOn = m;
  if (m && !was) {
    ac();
    if (musicTimer) clearTimeout(musicTimer);
    tick();
  }
  if (!m && musicTimer) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}
