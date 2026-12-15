// Tiny WebAudio sound kit: no files, everything synthesized. The context is
// created lazily on the first user gesture so browsers never block it.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  return muted;
}
export function isMuted() {
  return muted;
}

/** A bright two-note chime; pitch climbs with the streak. */
export function playFind(streak = 1) {
  const base = 660 * Math.pow(2, Math.min(streak - 1, 7) / 12);
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

/** A soft wooden thud for a wrong mark. */
export function playMistake() {
  tone(150, 0, 0.18, "triangle", 0.2);
  tone(105, 0.02, 0.24, "sine", 0.18);
}

/** A shimmering hint arpeggio. */
export function playHint() {
  [880, 1108, 1318, 1760].forEach((f, i) => tone(f, i * 0.07, 0.3, "sine", 0.09));
}

/** The last-seconds tick. */
export function playTick() {
  tone(1250, 0, 0.06, "square", 0.045);
}

/** Gallery-complete fanfare. */
export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
    tone(f, i * 0.11, 0.42, "triangle", 0.16));
  tone(1318, 0.68, 0.7, "sine", 0.14);
}

/** Lights-out descent. */
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.15));
}

/** UI click. */
export function playClick() {
  tone(740, 0, 0.07, "triangle", 0.08);
}
