// Twinlight Atelier — game logic. Two canvases show the same procedural
// painting; the twin hides seven differences. Find them before the gallery
// light runs out: clicks mark, wrong marks cost time, hints pulse, and the
// keyboard reticle mirrors the mouse for players who prefer keys.

import { LEVELS, PANEL_W, PANEL_H, formatTime } from "./levels.js";
import { drawScene } from "./painter.js";
import {
  playFind, playMistake, playHint, playTick, playWin, playLose, playClick,
  setMuted, isMuted,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [$("panel-a"), $("panel-b")];
const ctxs = panels.map((p) => p.getContext("2d"));

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 1,
  bestStreak: 1,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: LEVELS[0].time,
  phase: "playing", // playing | paused | won | lost
  unlocked: 0,
  completed: new Set(),
  particles: [],
  wrongMarks: [],
  hint: null, // { diff, startedAt }
  reticle: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
  startedAt: performance.now(),
};

// Pre-rendered scene bitmaps, rebuilt per level.
let sceneBitmaps = [null, null];

function buildScenes() {
  const level = LEVELS[state.levelIndex];
  sceneBitmaps = [false, true].map((twin) => {
    const off = document.createElement("canvas");
    off.width = PANEL_W;
    off.height = PANEL_H;
    drawScene(off.getContext("2d"), level.id, twin);
    return off;
  });
}

/* ------------------------------- HUD ------------------------------- */
function buildLevelDots() {
  const wrap = $("level-dots");
  wrap.innerHTML = "";
  LEVELS.forEach((level, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = state.completed.has(i) ? "✓" : String(i + 1);
    b.title = level.name;
    b.className = [
      i === state.levelIndex ? "current" : "",
      i <= state.unlocked ? "unlocked" : "",
      state.completed.has(i) ? "done" : "",
    ].join(" ");
    b.disabled = i > state.unlocked;
    b.addEventListener("click", () => { playClick(); startLevel(i); });
    wrap.appendChild(b);
  });
}

function buildPips() {
  const wrap = $("pips");
  wrap.innerHTML = "";
  LEVELS[state.levelIndex].diffs.forEach((d) => {
    const pip = document.createElement("i");
    if (state.found.has(d.id)) pip.className = "found";
    wrap.appendChild(pip);
  });
}

function setMessage(text, kind = "") {
  const el = $("message");
  el.textContent = text;
  el.className = kind;
}

function refreshHud() {
  const level = LEVELS[state.levelIndex];
  $("level-kicker").textContent = `Gallery ${state.levelIndex + 1} of ${LEVELS.length} · ${level.subtitle}`;
  $("level-name").textContent = level.name;
  $("score").textContent = state.score.toLocaleString("en-US");
  $("streak").textContent = `×${state.streak}`;
  $("mistakes").textContent = state.mistakes;
  $("remaining").textContent = level.diffs.length - state.found.size;
  $("hints-left").textContent = state.hintsLeft;
  $("hint-btn").disabled = state.hintsLeft <= 0 || state.phase !== "playing";
  $("timer").textContent = formatTime(state.timeLeft);
  const bar = $("timer-bar");
  bar.style.width = `${Math.max(0, (state.timeLeft / level.time) * 100)}%`;
  bar.className = state.timeLeft <= 20 && state.phase === "playing" ? "low" : "";
  bar.id = "timer-bar";
  buildPips();
  buildLevelDots();
}

/* ----------------------------- flow ----------------------------- */
function startLevel(index, keepScore = true) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const level = LEVELS[state.levelIndex];
  state.found = new Set();
  state.streak = 1;
  state.mistakes = 0;
  state.hintsLeft = level.hints;
  state.hintsUsed = 0;
  state.timeLeft = level.time;
  state.phase = "playing";
  state.particles = [];
  state.wrongMarks = [];
  state.hint = null;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  $("pause-btn").textContent = "⏸ Pause";
  buildScenes();
  setMessage("Click either painting where the twins disagree.");
  refreshHud();
}

function starsForLevel() {
  if (state.mistakes <= 1 && state.hintsUsed <= 1) return 3;
  if (state.mistakes <= 3 && state.hintsUsed <= 2) return 2;
  return 1;
}

function showOverlay({ kicker, title, stars, text, primary, secondary, onPrimary, onSecondary }) {
  $("overlay-kicker").textContent = kicker;
  $("overlay-title").textContent = title;
  $("overlay-stars").textContent = stars;
  $("overlay-text").textContent = text;
  const p = $("overlay-primary");
  const s = $("overlay-secondary");
  p.textContent = primary;
  s.textContent = secondary;
  p.onclick = () => { playClick(); onPrimary(); };
  s.onclick = () => { playClick(); onSecondary(); };
  $("overlay").hidden = false;
}

function winLevel() {
  state.phase = "won";
  const level = LEVELS[state.levelIndex];
  const timeBonus = Math.ceil(state.timeLeft) * 5;
  state.score += timeBonus;
  state.completed.add(state.levelIndex);
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  saveProgress();
  playWin();
  refreshHud();
  const stars = starsForLevel();
  const last = state.levelIndex === LEVELS.length - 1;
  showOverlay({
    kicker: last ? "The whole atelier, restored" : "Gallery complete",
    title: last ? "Every twin, untwinned" : "Every lie found",
    stars: "★".repeat(stars) + "☆".repeat(3 - stars),
    text: `${level.name} is whole again — ${formatTime(state.timeLeft)} of light to spare ` +
      `(+${timeBonus} time bonus), ${state.mistakes} wrong mark${state.mistakes === 1 ? "" : "s"}, ` +
      `best streak ×${state.bestStreak}. Score ${state.score.toLocaleString("en-US")}.`,
    primary: last ? "↺ Play the atelier again" : `Next gallery: ${LEVELS[state.levelIndex + 1].name} →`,
    secondary: "Replay this gallery",
    onPrimary: () => startLevel(last ? 0 : state.levelIndex + 1, !last),
    onSecondary: () => startLevel(state.levelIndex),
  });
}

function loseLevel() {
  state.phase = "lost";
  playLose();
  const level = LEVELS[state.levelIndex];
  const left = level.diffs.length - state.found.size;
  showOverlay({
    kicker: "The gallery light is out",
    title: "Darkness keeps its secrets",
    stars: "☆☆☆",
    text: `${left} difference${left === 1 ? "" : "s"} in ${level.name} stayed hidden. ` +
      `The twins are patient — walk the gallery again and look where the light fell last.`,
    primary: "↺ Try this gallery again",
    secondary: "Back to Harbor Dawn",
    onPrimary: () => startLevel(state.levelIndex),
    onSecondary: () => startLevel(0, false),
  });
  refreshHud();
}

function togglePause() {
  if (state.phase === "playing") {
    state.phase = "paused";
    $("pause-btn").textContent = "▶ Resume";
    setMessage("Paused — the paintings hold their breath.");
  } else if (state.phase === "paused") {
    state.phase = "playing";
    $("pause-btn").textContent = "⏸ Pause";
    setMessage("Click either painting where the twins disagree.");
  }
  refreshHud();
}

/* ----------------------------- marking ----------------------------- */
function burst(x, y) {
  for (const panel of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.6 + Math.random() * 2.4;
      state.particles.push({
        panel, x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.7,
        life: 1, decay: 0.016 + Math.random() * 0.02,
        r: 2 + Math.random() * 3.4,
        col: ["#ffd968", "#3fd0c9", "#ff9d8a", "#ffffff"][i % 4],
      });
    }
  }
}

function markAt(panel, x, y) {
  if (state.phase !== "playing") return;
  const level = LEVELS[state.levelIndex];
  const hit = level.diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    state.found.add(hit.id);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    playFind(state.streak);
    burst(hit.x, hit.y);
    const left = level.diffs.length - state.found.size;
    setMessage(
      left === 0
        ? `Found — ${hit.label}. That was the last one!`
        : `Found (+${gained}) — ${hit.label}. ${left} to go.`,
      "good",
    );
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    if (state.hint?.diff.id === hit.id) state.hint = null;
    refreshHud();
    if (left === 0) setTimeout(winLevel, 650);
  } else {
    const already = level.diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
    );
    if (already) {
      setMessage("That one is already ringed — the twins agree there now.");
      return;
    }
    state.mistakes += 1;
    state.streak = 1;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ panel, x, y, until: performance.now() + 900 });
    panels[panel].classList.remove("shake");
    void panels[panel].offsetWidth;
    panels[panel].classList.add("shake");
    playMistake();
    setMessage("No — the twins agree there. Five seconds of light, gone.", "bad");
    refreshHud();
    if (state.timeLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (state.phase !== "playing" || state.hintsLeft <= 0) return;
  const level = LEVELS[state.levelIndex];
  const remaining = level.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { diff, startedAt: performance.now() };
  playHint();
  setMessage("The atelier lamp leans toward one secret… (−50)");
  refreshHud();
}

/* ----------------------------- rendering ----------------------------- */
function drawMarkers(c, panel, now) {
  const level = LEVELS[state.levelIndex];
  for (const d of level.diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(now / 320 + d.x) * 0.045;
    c.beginPath();
    c.arc(d.x, d.y, d.r * 0.78 * pulse, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,0.95)";
    c.lineWidth = 6;
    c.stroke();
    c.beginPath();
    c.arc(d.x, d.y, d.r * 0.78 * pulse, 0, Math.PI * 2);
    c.strokeStyle = "#12b5a5";
    c.lineWidth = 3.6;
    c.stroke();
    // check badge
    const bx = d.x + d.r * 0.55, by = d.y - d.r * 0.55;
    c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2);
    c.fillStyle = "#12b5a5"; c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 2.4; c.stroke();
    c.beginPath();
    c.moveTo(bx - 5, by); c.lineTo(bx - 1.4, by + 4); c.lineTo(bx + 5.4, by - 4.4);
    c.strokeStyle = "#ffffff"; c.lineWidth = 2.8; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  }
  if (state.hint) {
    const age = (now - state.hint.startedAt) / 1000;
    if (age < 2.4) {
      const d = state.hint.diff;
      for (let i = 0; i < 3; i++) {
        const t = ((age * 0.9 + i / 3) % 1);
        c.beginPath();
        c.arc(d.x, d.y, 14 + t * 52, 0, Math.PI * 2);
        c.strokeStyle = `rgba(242,181,68,${0.95 * (1 - t)})`;
        c.lineWidth = 4.5 - t * 2.5;
        c.stroke();
      }
      c.beginPath(); c.arc(d.x, d.y, 7, 0, Math.PI * 2);
      c.fillStyle = "rgba(242,181,68,0.95)"; c.fill();
    } else if (!shotMode) {
      state.hint = null;
    } else {
      state.hint.startedAt = now - 700; // keep the pulse alive for the cover shot
    }
  }
  state.wrongMarks = state.wrongMarks.filter((m) => m.until > now);
  for (const m of state.wrongMarks) {
    if (m.panel !== panel) continue;
    const a = Math.max(0, (m.until - now) / 900);
    c.strokeStyle = `rgba(232,58,74,${a})`;
    c.lineWidth = 5; c.lineCap = "round";
    c.beginPath();
    c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
    c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
    c.stroke();
  }
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    c.beginPath(); c.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    c.globalAlpha = Math.max(0, p.life);
    c.fillStyle = p.col; c.fill();
    c.globalAlpha = 1;
  }
  if (state.reticle.visible && state.reticle.panel === panel && state.phase === "playing") {
    const { x, y } = state.reticle;
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(x, y, 20, 0, Math.PI * 2);
    c.strokeStyle = "#f2b544"; c.lineWidth = 2.6; c.stroke();
    c.strokeStyle = "#f2b544"; c.lineWidth = 2.6; c.lineCap = "round";
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      c.beginPath();
      c.moveTo(x + dx * 0.72, y + dy * 0.72);
      c.lineTo(x + dx, y + dy);
      c.stroke();
    }
    c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2);
    c.fillStyle = "#f2b544"; c.fill();
  }
  if (state.phase === "paused") {
    c.fillStyle = "rgba(18,14,40,0.55)";
    c.fillRect(0, 0, PANEL_W, PANEL_H);
    c.fillStyle = "#f6ecd9";
    c.font = "700 34px Georgia, serif";
    c.textAlign = "center";
    c.fillText("Paused", PANEL_W / 2, PANEL_H / 2);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === "playing" && !shotMode) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      loseLevel();
    } else if (Math.floor(now / 200) !== Math.floor((now - dt * 1000) / 200)) {
      refreshHud();
    }
  }
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= p.decay;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  ctxs.forEach((c, panel) => {
    if (sceneBitmaps[panel]) c.drawImage(sceneBitmaps[panel], 0, 0);
    drawMarkers(c, panel, now);
  });
  requestAnimationFrame(frame);
}

/* ----------------------------- input ----------------------------- */
panels.forEach((canvas, panel) => {
  canvas.addEventListener("pointerdown", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * PANEL_W;
    const y = ((ev.clientY - rect.top) / rect.height) * PANEL_H;
    state.reticle = { panel, x, y, visible: false };
    markAt(panel, x, y);
  });
});

$("hint-btn").addEventListener("click", useHint);
$("pause-btn").addEventListener("click", () => { playClick(); togglePause(); });
$("restart-btn").addEventListener("click", () => { playClick(); startLevel(state.levelIndex); });
$("sound-btn").addEventListener("click", () => {
  const nowMuted = setMuted(!isMuted());
  $("sound-btn").textContent = nowMuted ? "🔇 Muted" : "🔊 Sound";
  if (!nowMuted) playClick();
});

window.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  const step = ev.shiftKey ? 42 : 16;
  const r = state.reticle;
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", "tab", " "].includes(key)) ev.preventDefault();
  switch (key) {
    case "arrowleft": r.x = Math.max(8, r.x - step); r.visible = true; break;
    case "arrowright": r.x = Math.min(PANEL_W - 8, r.x + step); r.visible = true; break;
    case "arrowup": r.y = Math.max(8, r.y - step); r.visible = true; break;
    case "arrowdown": r.y = Math.min(PANEL_H - 8, r.y + step); r.visible = true; break;
    case "tab": r.panel = 1 - r.panel; r.visible = true; break;
    case "enter": case " ": markAt(r.panel, r.x, r.y); break;
    case "h": useHint(); break;
    case "p": case "escape": togglePause(); break;
    case "r": startLevel(state.levelIndex); break;
    case "m": $("sound-btn").click(); break;
    default:
      if (/^[1-6]$/.test(key)) {
        const i = Number(key) - 1;
        if (i <= state.unlocked) startLevel(i);
      }
  }
});

/* ----------------------------- persistence ----------------------------- */
function saveProgress() {
  try {
    localStorage.setItem("twinlight-atelier", JSON.stringify({
      unlocked: state.unlocked,
      completed: [...state.completed],
    }));
  } catch { /* private mode: progress simply does not persist */ }
}
function loadProgress() {
  try {
    const raw = localStorage.getItem("twinlight-atelier");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isInteger(data.unlocked)) {
      state.unlocked = Math.max(0, Math.min(LEVELS.length - 1, data.unlocked));
    }
    if (Array.isArray(data.completed)) {
      state.completed = new Set(data.completed.filter((i) => i >= 0 && i < LEVELS.length));
    }
  } catch { /* ignore corrupt saves */ }
}

/* ----------------------------- screenshot staging ----------------------------- */
// ?shot=cover|market|reef|win stages a real mid-game state so the entry's
// screenshots show the game itself: markers ringed, secrets still hidden,
// the counter mid-count. The timer holds still in shot mode.
function stageShot(name) {
  const stage = (levelIndex, foundIds, score, streak, timeLeft, message) => {
    state.unlocked = LEVELS.length - 1;
    startLevel(levelIndex, false);
    state.found = new Set(foundIds);
    state.score = score;
    state.streak = streak;
    state.bestStreak = streak;
    state.timeLeft = timeLeft;
    setMessage(message, "good");
    refreshHud();
  };
  if (name === "cover") {
    stage(0, ["lighthouse-stripe", "sail-patch", "buoy-color"], 375, 4, 101,
      "Found (+150) — the buoy was repainted. 4 to go.");
  } else if (name === "market") {
    stage(1, ["awning", "apples"], 225, 3, 88,
      "The atelier lamp leans toward one secret… (−50)");
    state.hintsLeft = 2;
    state.hint = { diff: LEVELS[1].diffs[1], startedAt: performance.now() - 700 };
    refreshHud();
  } else if (name === "reef") {
    stage(5, ["turtle-spot", "pearl", "starfish"], 400, 4, 74,
      "Found (+150) — the starfish blushed orange. 4 to go.");
  } else if (name === "win") {
    stage(2, LEVELS[2].diffs.map((d) => d.id), 1150, 8, 63,
      "Found — a monstera leaf is missing. That was the last one!");
    state.mistakes = 1;
    state.hintsUsed = 1;
    state.phase = "won";
    state.completed = new Set([0, 1, 2]);
    showOverlay({
      kicker: "Gallery complete",
      title: "Every lie found",
      stars: "★★★",
      text: "The Glasshouse is whole again — 1:03 of light to spare (+315 time bonus), " +
        "1 wrong mark, best streak ×8. Score 1,465.",
      primary: "Next gallery: Desert Observatory →",
      secondary: "Replay this gallery",
      onPrimary: () => startLevel(3),
      onSecondary: () => startLevel(2),
    });
    refreshHud();
  }
}

loadProgress();
if (shotMode) stageShot(shotMode);
else startLevel(0, false);
requestAnimationFrame(frame);
