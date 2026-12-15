// Procedural paintings for the Twinlight Atelier. Every scene is drawn twice
// from the same seeded layout: once as the original, once as the twin, where
// the seven `twin` branches quietly change one detail each. Because both
// panels share the seed, every speckle, star and wave lands identically —
// the only differences on screen are the ones the level lists.

import { PANEL_W, PANEL_H } from "./levels.js";

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x0, y0, x1, y1, stroke, w = 3, cap = "round") {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = cap; c.stroke();
}
function arcStroke(c, x, y, r, a0, a1, stroke, w = 3) {
  c.beginPath(); c.arc(x, y, r, a0, a1);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 15 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function gull(c, x, y, s, stroke) {
  arcStroke(c, x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95, stroke, 2.6 * s);
  arcStroke(c, x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85, stroke, 2.6 * s);
}
function pine(c, x, baseY, h, dark, light) {
  rr(c, x - 5, baseY - 16, 10, 18, 3, "#6b4632");
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const w = (h * 0.42) * (1 - i * 0.19);
    const yTop = baseY - h + i * (h * 0.2);
    const yBot = yTop + h * 0.34;
    poly(c, [[x - w / 2, yBot], [x + w / 2, yBot], [x, yTop]], i % 2 ? light : dark);
  }
}
function speckles(c, seed, n, y0, y1, fill, rMax = 2.2) {
  const rand = rng(seed);
  c.fillStyle = fill;
  for (let i = 0; i < n; i++) {
    const x = rand() * PANEL_W, y = y0 + rand() * (y1 - y0), r = 0.7 + rand() * rMax;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
}
function vignette(c) {
  const g = c.createRadialGradient(280, 200, 240, 280, 210, 460);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(20,12,40,0.20)");
  c.fillStyle = g; c.fillRect(0, 0, PANEL_W, PANEL_H);
}

/* ============================ 1 · Harbor Dawn ============================ */
function drawHarbor(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 260, [[0, "#ffe0ae"], [0.55, "#bfe3e2"], [1, "#8fc9d4"]]);
  c.fillRect(0, 0, PANEL_W, 258);
  // sun + halo
  circle(c, 92, 86, 52, "rgba(255,190,90,0.30)");
  circle(c, 92, 86, 34, "#ffcf6e");
  circle(c, 92, 86, 27, "#ffe29a");
  cloud(c, 196, 58, 0.9, "rgba(255,246,230,0.92)");
  cloud(c, 404, 44, 0.75, "rgba(255,246,230,0.85)");
  cloud(c, 92, 158, 0.65, "rgba(255,240,220,0.7)");
  // gulls — the twin gains a third
  gull(c, 282, 104, 1, "#41606e");
  gull(c, 376, 70, 0.8, "#41606e");
  if (twin) gull(c, 332, 84, 1.05, "#2c4a58");
  // far headland
  poly(c, [[0, 258], [0, 216], [70, 196], [150, 222], [226, 244], [300, 258]], "#6d9a9b");
  poly(c, [[0, 258], [0, 234], [90, 218], [190, 242], [280, 258]], "#57888c");
  // sea
  c.fillStyle = grad(c, 0, 252, 0, 420, [[0, "#4fa3b5"], [0.5, "#2e7d9b"], [1, "#1f5d7d"]]);
  c.fillRect(0, 252, PANEL_W, 168);
  const rand = rng(1101);
  for (let i = 0; i < 46; i++) {
    const x = rand() * 540 + 8, y = 264 + rand() * 140, w = 14 + rand() * 30;
    arcStroke(c, x, y, w / 2, Math.PI * 1.08, Math.PI * 1.55, "rgba(255,255,255,0.35)", 2.2);
  }
  // sun path on the water
  for (let i = 0; i < 12; i++) {
    const y = 264 + i * 12, w = 20 + i * 4.5;
    rr(c, 92 - w / 2 + (rand() - 0.5) * 14, y, w, 4.5, 2.2, "rgba(255,205,110,0.55)");
  }
  // lighthouse rock + tower
  poly(c, [[418, 420], [436, 344], [470, 326], [512, 338], [534, 420]], "#5d6a72");
  poly(c, [[436, 344], [470, 326], [496, 352], [452, 372]], "#71808a");
  // tower tapers from 466..494 at the gallery to 452..508 at the rock
  const towerL = (y) => 466 - (y - 128) * (14 / 212);
  const towerR = (y) => 494 + (y - 128) * (14 / 212);
  const bands = [
    [128, 168, "#f4ead8"], [168, 208, "#d94f3d"], [208, 248, "#f4ead8"],
    [248, 288, "#d94f3d"], [288, 340, "#f4ead8"],
  ];
  for (const [y0, y1, col] of bands) {
    const paint = twin && y0 === 168 ? "#1f8a8c" : col;
    poly(c, [[towerL(y1), y1], [towerR(y1), y1], [towerR(y0), y0], [towerL(y0), y0]], paint);
  }
  // tower windows + door
  rr(c, 472, 222, 15, 22, 6, "#33566b");
  rr(c, 472, 300, 16, 40, 7, "#7a4a30");
  // gallery + lamp room (dark in the twin)
  rr(c, 452, 120, 56, 9, 3, "#33566b");
  rr(c, 464, 92, 32, 30, 3, twin ? "#2c3e4c" : "#ffd968");
  if (!twin) circle(c, 480, 107, 26, "rgba(255,205,90,0.35)");
  line(c, 480, 92, 480, 122, "#33566b", 3);
  poly(c, [[458, 94], [502, 94], [480, 70]], "#b8402f");
  circle(c, 480, 68, 4, "#33566b");
  // sailboat
  line(c, 205, 148, 205, 304, "#6b4632", 5);
  poly(c, [[205, 164], [205, 294], [272, 294]], "#fdf6e3");           // mainsail
  poly(c, [[198, 180], [198, 294], [142, 294]], "#f3e3c2");           // jib
  line(c, 205, 164, 272, 294, "rgba(140,110,70,0.5)", 2);
  if (!twin) {                                                          // sail patch
    rr(c, 182, 226, 27, 27, 3, "#ff7a66");
    c.save(); c.strokeStyle = "#fff3e0"; c.lineWidth = 2; c.setLineDash([4, 4]);
    c.strokeRect(185, 229, 21, 21); c.restore();
  }
  if (twin) rr(c, 205, 149, 27, 15, 2, "#1f8a8c");                      // flag: rectangle
  else poly(c, [[205, 148], [234, 157], [205, 167]], "#ff7a66");       // flag: pennant
  poly(c, [[124, 300], [286, 300], [258, 336], [152, 336]], "#8a5a3b"); // hull
  poly(c, [[124, 300], [286, 300], [278, 313], [133, 313]], "#d94f3d");
  circle(c, 196, 322, 6, "#f4ead8"); circle(c, 228, 322, 6, "#f4ead8");
  // buoy (repainted in the twin)
  ellipse(c, 356, 352, 30, 7, "rgba(255,255,255,0.4)");
  poly(c, [[338, 350], [374, 350], [366, 318], [346, 318]], twin ? "#f2b544" : "#d94f3d");
  rr(c, 343, 330, 26, 8, 2, twin ? "#33566b" : "#f4ead8");
  circle(c, 356, 313, 6, twin ? "#f2b544" : "#d94f3d");
  // dock foreground
  c.fillStyle = "#7a5236"; c.fillRect(0, 392, 420, 28);
  for (let x = 8; x < 420; x += 46) line(c, x, 392, x, 420, "rgba(0,0,0,0.22)", 3);
  line(c, 0, 392, 420, 392, "#96683f", 5);
  // crates (top one missing in the twin) + barrels
  const crate = (x, y, w, h) => {
    rr(c, x, y, w, h, 3, "#b9834f");
    c.strokeStyle = "#8a5f36"; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
    line(c, x + 3, y + 3, x + w - 3, y + h - 3, "rgba(138,95,54,0.7)", 3);
  };
  crate(40, 354, 82, 42);
  if (!twin) crate(52, 320, 58, 36);
  crate(130, 362, 56, 34);
  for (const bx of [212, 246]) {
    rr(c, bx, 350, 30, 44, 9, "#96683f");
    line(c, bx + 1, 362, bx + 29, 362, "#6b4632", 4);
    line(c, bx + 1, 382, bx + 29, 382, "#6b4632", 4);
  }
  // coiled rope + lantern on the dock
  arcStroke(c, 316, 386, 17, 0, Math.PI * 2, "#d9b878", 5);
  arcStroke(c, 316, 386, 9, 0, Math.PI * 2, "#c4a15e", 4);
  rr(c, 382, 356, 18, 26, 4, "#33566b");
  rr(c, 386, 361, 10, 14, 2, "#ffd968");
  speckles(c, 77, 130, 0, 420, "rgba(255,250,235,0.10)");
  vignette(c);
}

/* ============================ 2 · Alpine Market ============================ */
function drawMarket(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 300, [[0, "#a8d8ea"], [1, "#e8f3e9"]]);
  c.fillRect(0, 0, PANEL_W, 420);
  circle(c, 64, 56, 26, "#fff2c4");
  cloud(c, 452, 52, 0.8, "rgba(255,255,255,0.9)");
  cloud(c, 150, 84, 0.65, "rgba(255,255,255,0.8)");
  // mountains
  poly(c, [[-10, 300], [110, 130], [230, 300]], "#7d94ad");
  poly(c, [[86, 168], [110, 130], [136, 170], [118, 160], [104, 174]], "#ffffff");
  poly(c, [[330, 300], [470, 120], [580, 300]], "#6d87a5");
  poly(c, [[442, 162], [470, 120], [500, 164], [480, 152], [462, 170]], "#ffffff");
  poly(c, [[120, 300], [280, 170], [440, 300]], "#8fa9bd");
  // ground + cobbled lane
  c.fillStyle = "#d9c9a3"; c.fillRect(0, 296, PANEL_W, 124);
  poly(c, [[228, 420], [262, 300], [300, 300], [338, 420]], "#c9b48c");
  const rand = rng(2202);
  for (let i = 0; i < 40; i++) {
    ellipse(c, 236 + rand() * 96, 308 + rand() * 104, 7 + rand() * 7, 4 + rand() * 3, "rgba(120,100,70,0.25)");
  }
  // cable + car (repainted in the twin)
  line(c, 348, 26, 560, 128, "#4a5a6a", 2.5);
  line(c, 452, 76, 452, 88, "#4a5a6a", 4);
  rr(c, 422, 88, 60, 42, 8, twin ? "#2e9e6b" : "#d94f3d");
  rr(c, 430, 96, 44, 20, 4, "#cfeaf2");
  line(c, 452, 96, 452, 116, "rgba(74,90,106,0.7)", 3);
  rr(c, 422, 122, 60, 8, 3, "rgba(0,0,0,0.18)");
  // clock tower
  rr(c, 244, 92, 72, 212, 4, "#e6d7b8");
  rr(c, 244, 92, 72, 212, 4, "rgba(0,0,0,0)");
  for (let y = 150; y < 300; y += 30) line(c, 248, y, 312, y, "rgba(150,125,90,0.35)", 2.5);
  poly(c, [[236, 96], [324, 96], [280, 40]], "#9c4a38");                 // roof
  if (twin) poly(c, [[252, 78], [308, 78], [280, 40]], "#ffffff");      // snow cap
  circle(c, 280, 38, 5, "#f2b544");
  circle(c, 280, 122, 27, "#fdf8ec");
  c.beginPath(); c.arc(280, 122, 27, 0, Math.PI * 2);
  c.strokeStyle = "#7a5a3b"; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(c, 280 + Math.sin(a) * 21, 122 - Math.cos(a) * 21, 1.8, "#7a5a3b");
  }
  if (twin) { line(c, 280, 122, 293, 132, "#33424f", 4); line(c, 280, 122, 270, 104, "#33424f", 3); }
  else { line(c, 280, 122, 266, 110, "#33424f", 4); line(c, 280, 122, 294, 108, "#33424f", 3); }
  circle(c, 280, 122, 3.5, "#d94f3d");
  rr(c, 266, 196, 28, 40, 12, "#5d7d8c");                                // belfry window
  rr(c, 264, 256, 32, 48, 14, "#7a4a30");                                // door
  // festival bunting (centre pennant missing in the twin)
  const bunt = (x0, y0, x1, y1, sag) => {
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    c.strokeStyle = "rgba(70,60,50,0.65)"; c.lineWidth = 2; c.stroke();
    const cols = ["#ff7a66", "#f2b544", "#3fd0c9", "#7fb069", "#e07a9b"];
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      if (twin && x0 === 196 && i === 4) continue;
      poly(c, [[x - 8, y], [x + 8, y], [x, y + 17]], cols[i % cols.length]);
    }
  };
  bunt(36, 196, 196, 176, 26);
  bunt(196, 176, 364, 176, 30);
  bunt(364, 176, 526, 196, 26);
  // stalls
  const stall = (x, awningA, awningB) => {
    rr(c, x, 300, 168, 88, 5, "#a9744a");
    rr(c, x, 300, 168, 14, 5, "#c08a58");
    for (const px of [x + 8, x + 152]) rr(c, px, 238, 9, 66, 3, "#7a5236");
    for (let i = 0; i < 7; i++) {
      const sx = x - 8 + i * 26;
      poly(c, [[sx, 262], [sx + 26, 262], [sx + 20, 216], [sx + 6, 216]], i % 2 ? awningB : awningA);
      arcStroke(c, sx + 13, 262, 13, 0, Math.PI, i % 2 ? awningB : awningA, 7);
    }
  };
  stall(36, twin ? "#3a6ea5" : "#d94f3d", "#fdf6e3");                    // left awning
  stall(356, "#1f8a8c", "#fdf6e3");
  // left stall goods: bread + jars
  for (let i = 0; i < 4; i++) ellipse(c, 66 + i * 34, 292, 15, 9, "#e0aa62", -0.25);
  for (let i = 0; i < 3; i++) { rr(c, 70 + i * 40, 326, 22, 30, 5, ["#e07a9b", "#f2b544", "#7fb069"][i]); rr(c, 74 + i * 40, 320, 14, 8, 3, "#7a5236"); }
  // right stall goods: cheeses + bottles; hanging sign changes its icon
  for (let i = 0; i < 3; i++) { circle(c, 392 + i * 46, 290, 17, "#f6cf6b"); circle(c, 386 + i * 46, 286, 3.4, "#dfae45"); circle(c, 398 + i * 46, 296, 2.8, "#dfae45"); }
  for (let i = 0; i < 4; i++) { rr(c, 386 + i * 36, 326, 15, 34, 5, "#4a7d5a"); rr(c, 390 + i * 36, 316, 7, 12, 2, "#3c6649"); }
  rr(c, 414, 230, 56, 48, 7, "#fdf6e3");
  c.strokeStyle = "#7a5236"; c.lineWidth = 3.5; c.strokeRect(417, 233, 50, 42);
  if (twin) {                                                            // bread icon
    ellipse(c, 442, 256, 17, 10, "#e0aa62", -0.2);
    line(c, 434, 249, 440, 256, "#b9834f", 2.5); line(c, 444, 247, 450, 254, "#b9834f", 2.5);
  } else {                                                               // fish icon
    ellipse(c, 440, 254, 16, 8.5, "#3a9bb5");
    poly(c, [[454, 254], [464, 246], [464, 262]], "#2e7d9b");
    circle(c, 431, 252, 2.2, "#fdf6e3");
  }
  // apple crate (fruit changes colour in the twin)
  rr(c, 106, 330, 86, 48, 4, "#b9834f");
  line(c, 106, 346, 192, 346, "rgba(122,82,54,0.8)", 4);
  line(c, 106, 362, 192, 362, "rgba(122,82,54,0.8)", 4);
  const appleCols = twin ? ["#8fce62", "#7fb069", "#a5d97e"] : ["#d94f3d", "#e85d4a", "#c93f30"];
  const appleAt = [[124, 330], [148, 324], [172, 330], [136, 340], [160, 340]];
  appleAt.forEach(([x, y], i) => {
    circle(c, x, y, 11, appleCols[i % 3]);
    line(c, x, y - 10, x + 3, y - 16, "#6b4632", 2.5);
    ellipse(c, x + 7, y - 14, 6, 3, "#5da85f", -0.5);
  });
  // shoppers
  const person = (x, y, coat, hat) => {
    circle(c, x, y - 44, 10, "#f2c49b");
    arcStroke(c, x, y - 46, 11, Math.PI, Math.PI * 2, hat, 7);
    poly(c, [[x - 13, y], [x + 13, y], [x + 9, y - 36], [x - 9, y - 36]], coat);
    rr(c, x + 12, y - 24, 14, 18, 3, "#e8dcc0");
  };
  person(232, 386, "#7a4a7d", "#f2b544");
  person(330, 392, "#2e6e7d", "#d94f3d");
  pine(c, 22, 402, 120, "#2f6e4f", "#3c8560");
  pine(c, 540, 404, 132, "#2f6e4f", "#3c8560");
  speckles(c, 88, 110, 0, 420, "rgba(255,255,255,0.12)");
  vignette(c);
}

/* ============================ 3 · The Glasshouse ============================ */
function drawGreenhouse(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, "#cfead9"], [0.6, "#a8d8b9"], [1, "#7fb98e"]]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // distant foliage behind glass
  const rand = rng(3303);
  for (let i = 0; i < 34; i++) {
    ellipse(c, rand() * 560, 40 + rand() * 260, 26 + rand() * 40, 18 + rand() * 26,
      `rgba(${70 + rand() * 40 | 0},${140 + rand() * 50 | 0},90,0.35)`);
  }
  // glass arches + panes
  c.strokeStyle = "rgba(240,255,248,0.85)"; c.lineWidth = 5;
  for (const cx of [93, 280, 467]) {
    c.beginPath(); c.arc(cx, 300, 150, Math.PI, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(cx, 300, 104, Math.PI, Math.PI * 2); c.stroke();
  }
  c.lineWidth = 3; c.strokeStyle = "rgba(240,255,248,0.55)";
  for (let x = 0; x <= 560; x += 70) line(c, x, 60, x, 340, "rgba(240,255,248,0.4)", 3);
  line(c, 0, 210, 560, 210, "rgba(240,255,248,0.45)", 3);
  // floor + tiled path
  c.fillStyle = "#8a9a6b"; c.fillRect(0, 340, PANEL_W, 80);
  poly(c, [[216, 420], [252, 340], [308, 340], [348, 420]], "#e3d3ac");
  for (let i = 0; i < 4; i++) line(c, 238 - i * 8, 356 + i * 17, 326 + i * 8, 356 + i * 17, "rgba(150,125,90,0.55)", 3);
  // hanging lamps (left one out in the twin)
  const lamp = (x, lit) => {
    line(c, x, 0, x, 76, "#4a5a4a", 3);
    poly(c, [[x - 22, 108], [x + 22, 108], [x + 10, 76], [x - 10, 76]], lit ? "#2e6e5a" : "#6a7a72");
    circle(c, x, 112, 9, lit ? "#ffd968" : "#9aa79e");
    if (lit) circle(c, x, 112, 24, "rgba(255,215,110,0.30)");
  };
  lamp(148, !twin);
  lamp(280, true);
  lamp(412, true);
  // butterfly (gone in the twin)
  if (!twin) {
    ellipse(c, 380, 110, 15, 9, "#f28c38", -0.6);
    ellipse(c, 408, 110, 15, 9, "#f6a83c", 0.6);
    ellipse(c, 382, 126, 11, 7, "#e07a9b", 0.5);
    ellipse(c, 406, 126, 11, 7, "#e88bb0", -0.5);
    ellipse(c, 394, 118, 4, 13, "#4a3a5a");
    line(c, 394, 106, 384, 94, "#4a3a5a", 2);
    line(c, 394, 106, 404, 94, "#4a3a5a", 2);
  }
  // monstera, left (one great leaf missing in the twin)
  const leaf = (x, y, rx, ry, rot, col) => {
    ellipse(c, x, y, rx, ry, col, rot);
    line(c, x - Math.cos(rot) * rx * 0.85, y - Math.sin(rot) * rx * 0.85,
      x + Math.cos(rot) * rx * 0.85, y + Math.sin(rot) * rx * 0.85, "rgba(20,70,40,0.45)", 2.5);
  };
  line(c, 76, 356, 58, 250, "#2e6e46", 5);
  line(c, 84, 356, 118, 262, "#2e6e46", 5);
  line(c, 80, 356, 82, 220, "#2e6e46", 5);
  leaf(52, 238, 34, 20, -0.7, "#2f8a52");
  leaf(124, 250, 32, 19, 0.6, "#37a05e");
  if (!twin) leaf(82, 196, 40, 24, -0.15, "#2a7d4a");
  else leaf(82, 214, 22, 13, -0.15, "#37a05e");
  poly(c, [[44, 356], [116, 356], [106, 402], [54, 402]], "#b5633f");
  rr(c, 40, 348, 80, 14, 4, "#c9764f");
  // orchid on a stand (bloom colour changes)
  rr(c, 78, 368, 40, 8, 3, "#7a5236");
  line(c, 84, 376, 80, 404, "#7a5236", 5); line(c, 112, 376, 116, 404, "#7a5236", 5);
  poly(c, [[80, 338], [116, 338], [110, 368], [86, 368]], "#e8e0cc");
  arcStroke(c, 98, 336, 34, Math.PI * 1.15, Math.PI * 1.85, "#2e6e46", 3.5);
  const bloom = twin ? "#9b6dd6" : "#ef7fae";
  for (const [x, y] of [[72, 312], [90, 300], [108, 302], [122, 316], [98, 318]]) {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ellipse(c, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 7, 4.5, bloom, a);
    }
    circle(c, x, y, 3.4, "#ffe29a");
  }
  leaf(84, 344, 20, 9, -0.5, "#37a05e");
  leaf(114, 344, 20, 9, 0.5, "#2f8a52");
  // fountain with its bird (bird gone in the twin)
  ellipse(c, 280, 372, 86, 20, "#7d94a5");
  ellipse(c, 280, 366, 86, 20, "#a8c4d4");
  ellipse(c, 280, 364, 72, 15, "#5fb5c9");
  rr(c, 268, 318, 24, 44, 5, "#8fa9bd");
  ellipse(c, 280, 318, 34, 10, "#a8c4d4");
  for (const dx of [-44, -22, 22, 44]) {
    c.beginPath(); c.moveTo(280, 306);
    c.quadraticCurveTo(280 + dx * 0.7, 282, 280 + dx, 356);
    c.strokeStyle = "rgba(190,235,250,0.85)"; c.lineWidth = 3; c.stroke();
  }
  if (!twin) {
    ellipse(c, 280, 292, 15, 10, "#f2b544", -0.25);
    circle(c, 293, 284, 7.5, "#f6c453");
    poly(c, [[299, 284], [310, 287], [299, 290]], "#e07a3c");
    circle(c, 295, 282, 1.9, "#33424f");
    poly(c, [[266, 290], [250, 280], [254, 296]], "#e09a2e");
    line(c, 278, 302, 278, 310, "#8a6a3b", 2.5); line(c, 286, 302, 286, 310, "#8a6a3b", 2.5);
  } else {
    circle(c, 280, 300, 6, "#a8c4d4");
  }
  // tall cactus, right (flower closed in the twin)
  rr(c, 472, 190, 38, 168, 19, "#3c9a5f");
  rr(c, 438, 238, 26, 62, 13, "#359155");
  rr(c, 438, 286, 44, 24, 11, "#359155");
  for (let y = 212; y < 350; y += 26) {
    line(c, 482, y, 476, y - 6, "rgba(255,255,255,0.55)", 2);
    line(c, 500, y, 506, y - 6, "rgba(255,255,255,0.55)", 2);
  }
  if (!twin) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ellipse(c, 491 + Math.cos(a) * 11, 182 + Math.sin(a) * 11, 10, 6, "#ef7fae", a);
    }
    circle(c, 491, 182, 6, "#ffe29a");
  } else {
    ellipse(c, 491, 184, 7, 11, "#5da85f");
  }
  poly(c, [[458, 358], [524, 358], [514, 402], [468, 402]], "#b5633f");
  rr(c, 454, 350, 74, 14, 4, "#c9764f");
  // watering can (repainted in the twin)
  const canCol = twin ? "#ff7a66" : "#2e9bb5";
  rr(c, 424, 330, 52, 38, 9, canCol);
  poly(c, [[424, 340], [398, 322], [406, 312], [428, 330]], canCol);
  ellipse(c, 402, 316, 10, 6, canCol, -0.7);
  arcStroke(c, 450, 330, 17, Math.PI, Math.PI * 2, canCol, 6);
  line(c, 476, 338, 492, 352, canCol, 7);
  // ferns + small pots along the floor
  for (const fx of [168, 196, 368, 396]) {
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(fx, 398);
      c.quadraticCurveTo(fx + i * 12, 362, fx + i * 20, 348 + Math.abs(i) * 9);
      c.strokeStyle = i % 2 ? "#2f8a52" : "#37a05e"; c.lineWidth = 4.5; c.lineCap = "round"; c.stroke();
    }
  }
  speckles(c, 99, 120, 0, 420, "rgba(255,255,240,0.14)");
  vignette(c);
}

/* ============================ 4 · Desert Observatory ============================ */
function drawObservatory(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, "#141a3d"], [0.55, "#2c2a5e"], [0.8, "#5e4470"], [1, "#8a5f5e"]]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rand = rng(4404);
  for (let i = 0; i < 150; i++) {
    const x = rand() * 560, y = rand() * 300, r = 0.6 + rand() * 1.7;
    circle(c, x, y, r, `rgba(255,250,230,${0.35 + rand() * 0.6})`);
  }
  // a few constellations
  const constellation = (pts) => {
    for (let i = 1; i < pts.length; i++) line(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "rgba(180,200,255,0.35)", 1.6);
    for (const [x, y] of pts) circle(c, x, y, 2.6, "#fff6da");
  };
  constellation([[196, 70], [228, 96], [262, 84], [292, 116]]);
  constellation([[120, 170], [156, 150], [188, 176]]);
  if (twin) {                                                            // new bright star
    circle(c, 458, 76, 17, "rgba(255,240,190,0.35)");
    circle(c, 458, 76, 6, "#fff2c4");
    line(c, 458, 52, 458, 100, "#fff2c4", 3);
    line(c, 434, 76, 482, 76, "#fff2c4", 3);
  }
  // moon (crescent in the twin)
  circle(c, 92, 84, 44, "rgba(250,240,200,0.22)");
  circle(c, 92, 84, 31, "#f6ecd2");
  circle(c, 80, 74, 6, "rgba(200,185,150,0.6)");
  circle(c, 102, 96, 4.5, "rgba(200,185,150,0.6)");
  if (twin) circle(c, 110, 76, 27, "#232354");
  // distant mesas + dunes
  poly(c, [[0, 320], [0, 268], [90, 268], [120, 292], [210, 292], [240, 320]], "#4a3560");
  poly(c, [[430, 320], [470, 282], [560, 282], [560, 320]], "#4a3560");
  c.fillStyle = grad(c, 0, 300, 0, 420, [[0, "#a8765e"], [1, "#7d5248"]]);
  c.beginPath(); c.moveTo(0, 336);
  c.quadraticCurveTo(150, 300, 300, 330);
  c.quadraticCurveTo(450, 358, 560, 330);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fill();
  for (let i = 0; i < 8; i++) {
    c.beginPath(); c.moveTo(20 + i * 8, 372 + i * 6);
    c.quadraticCurveTo(180, 348 + i * 7, 360, 376 + i * 5);
    c.strokeStyle = "rgba(255,220,180,0.20)"; c.lineWidth = 3; c.stroke();
  }
  // observatory building + dome
  rr(c, 302, 240, 196, 134, 8, "#c9a37e");
  rr(c, 302, 240, 196, 16, 8, "#b58e66");
  for (let x = 322; x < 490; x += 34) line(c, x, 262, x, 368, "rgba(140,105,70,0.35)", 3);
  c.beginPath(); c.arc(400, 242, 98, Math.PI, Math.PI * 2);
  c.fillStyle = "#8fa9bd"; c.fill();
  c.beginPath(); c.arc(400, 242, 98, Math.PI, Math.PI * 2);
  c.strokeStyle = "rgba(40,50,80,0.4)"; c.lineWidth = 3; c.stroke();
  for (const a of [0.25, 0.5, 0.75]) {
    c.beginPath(); c.arc(400, 242, 98 * a + 24, Math.PI, Math.PI * 2);
    c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 2.5; c.stroke();
  }
  // dome slit + telescope (swung in the twin)
  poly(c, [[368, 242], [398, 152], [424, 158], [404, 242]], "#232a4a");
  if (twin) {
    line(c, 392, 212, 338, 108, "#e8dcc0", 17);
    line(c, 392, 212, 338, 108, "#b58e66", 17 - 9);
    circle(c, 334, 102, 11, "#33424f");
  } else {
    line(c, 396, 216, 312, 140, "#e8dcc0", 17);
    line(c, 396, 216, 312, 140, "#b58e66", 8);
    circle(c, 306, 136, 11, "#33424f");
  }
  circle(c, 396, 220, 13, "#5d4a36");
  // round window (dark in the twin) + door + small window
  circle(c, 432, 264, 21, twin ? "#2c3350" : "#ffd968");
  c.beginPath(); c.arc(432, 264, 21, 0, Math.PI * 2);
  c.strokeStyle = "#7a5a3b"; c.lineWidth = 5; c.stroke();
  line(c, 432, 243, 432, 285, "#7a5a3b", 3.5);
  line(c, 411, 264, 453, 264, "#7a5a3b", 3.5);
  if (!twin) circle(c, 432, 264, 34, "rgba(255,210,110,0.22)");
  rr(c, 330, 300, 36, 74, 15, "#6e4a30");
  circle(c, 358, 340, 3.5, "#f2b544");
  rr(c, 452, 312, 30, 34, 5, "#ffd968");
  line(c, 467, 312, 467, 346, "#7a5a3b", 3);
  // saguaro (arm missing in the twin)
  rr(c, 66, 206, 34, 162, 17, "#2f7d55");
  rr(c, 30, 252, 24, 58, 12, "#2a7050");
  rr(c, 30, 296, 44, 22, 10, "#2a7050");
  if (!twin) {
    rr(c, 112, 238, 24, 64, 12, "#2a7050");
    rr(c, 92, 288, 44, 22, 10, "#2a7050");
  }
  for (let y = 228; y < 360; y += 24) {
    line(c, 76, y, 70, y - 6, "rgba(255,255,255,0.5)", 2);
    line(c, 92, y, 98, y - 6, "rgba(255,255,255,0.5)", 2);
  }
  circle(c, 83, 202, 7, "#ef7fae");
  // path lanterns (middle burns teal in the twin)
  const lantern = (x, y, col) => {
    line(c, x, y + 26, x, y - 8, "#4a3a2e", 5);
    rr(c, x - 11, y - 30, 22, 26, 5, "#33424f");
    rr(c, x - 7, y - 26, 14, 18, 3, col);
    circle(c, x, y - 17, 20, col === "#ffd968" ? "rgba(255,210,110,0.25)" : "rgba(80,230,220,0.25)");
  };
  lantern(150, 388, "#ffd968");
  lantern(198, 374, twin ? "#3fd0c9" : "#ffd968");
  lantern(252, 390, "#ffd968");
  // signpost (arrow flipped in the twin)
  line(c, 486, 386, 486, 316, "#6e4a30", 7);
  if (twin) poly(c, [[452, 326], [506, 326], [522, 338], [506, 350], [452, 350]], "#a9744a");
  else poly(c, [[520, 326], [466, 326], [450, 338], [466, 350], [520, 350]], "#a9744a");
  circle(c, 486, 338, 4, "#5d3f28");
  rr(c, 462, 356, 48, 17, 4, "#8a5f36");
  // rocks + shrubs
  for (const [x, y, s] of [[140, 404, 26], [286, 408, 20], [530, 402, 30], [40, 398, 22]]) {
    poly(c, [[x - s, y], [x - s * 0.4, y - s * 0.55], [x + s * 0.5, y - s * 0.4], [x + s, y]], "#6a5570");
  }
  for (const x of [176, 300, 420]) {
    for (let i = -2; i <= 2; i++) line(c, x, 406, x + i * 9, 384 - Math.abs(i) * -4, "#5d7d55", 3.5);
  }
  speckles(c, 111, 90, 300, 420, "rgba(255,230,200,0.14)");
  vignette(c);
}

/* ============================ 5 · Snowfall Village ============================ */
function drawVillage(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, "#2c2a5e"], [0.5, "#6e4470"], [0.78, "#c97a6e"], [1, "#e8a37c"]]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rand = rng(5505);
  for (let i = 0; i < 70; i++) circle(c, rand() * 560, rand() * 190, 0.7 + rand() * 1.4, "rgba(255,250,235,0.75)");
  circle(c, 500, 58, 24, "#f6ecd2");
  circle(c, 492, 50, 5, "rgba(200,185,150,0.6)");
  // far pines silhouette
  for (const [x, h] of [[16, 130], [196, 104], [356, 96], [540, 140]]) pine(c, x, 318, h, "#33355e", "#3d4070");
  // snow ground
  c.fillStyle = grad(c, 0, 296, 0, 420, [[0, "#eef3fb"], [1, "#c3d2ea"]]);
  c.beginPath(); c.moveTo(0, 322);
  c.quadraticCurveTo(160, 296, 320, 318);
  c.quadraticCurveTo(460, 336, 560, 316);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fill();
  const house = (x, y, w, h, wall, roof) => {
    rr(c, x, y, w, h, 5, wall);
    poly(c, [[x - 12, y + 4], [x + w + 12, y + 4], [x + w / 2, y - h * 0.52]], roof);
    poly(c, [[x - 12, y + 4], [x + w + 12, y + 4], [x + w / 2, y - h * 0.52]], "rgba(255,255,255,0.0)");
    c.beginPath();
    c.moveTo(x - 12, y + 4); c.lineTo(x + w / 2, y - h * 0.52); c.lineTo(x + w + 12, y + 4);
    c.strokeStyle = "#ffffff"; c.lineWidth = 9; c.lineJoin = "round"; c.stroke();
  };
  const win = (x, y, lit) => {
    rr(c, x, y, 30, 34, 4, lit ? "#ffd968" : "#2c3350");
    c.strokeStyle = "#5d4632"; c.lineWidth = 4; c.strokeRect(x, y, 30, 34);
    line(c, x + 15, y, x + 15, y + 34, "#5d4632", 3);
    line(c, x, y + 17, x + 30, y + 17, "#5d4632", 3);
    if (lit) circle(c, x + 15, y + 17, 30, "rgba(255,210,110,0.18)");
  };
  // left cottage (one window dark in the twin)
  house(36, 212, 124, 128, "#a86a4e", "#6e3f36");
  win(56, 238, true);
  win(106, 238, !twin);
  rr(c, 82, 292, 34, 48, 14, "#5d3f28");
  // centre cottage with door wreath (gone in the twin)
  house(216, 232, 136, 124, "#c9a37e", "#7d4a3a");
  win(234, 258, true);
  win(306, 258, true);
  rr(c, 266, 288, 38, 68, 16, "#6e3f36");
  if (!twin) {
    c.beginPath(); c.arc(285, 308, 15, 0, Math.PI * 2);
    c.strokeStyle = "#2f7d55"; c.lineWidth = 9; c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      circle(c, 285 + Math.cos(a) * 15, 308 + Math.sin(a) * 15, 3, "#d94f3d");
    }
    poly(c, [[285, 326], [274, 336], [285, 334]], "#d94f3d");
    poly(c, [[285, 326], [296, 336], [285, 334]], "#d94f3d");
  }
  // right cottage + chimney smoke (stopped in the twin)
  house(384, 206, 128, 134, "#9a7d9e", "#4a3a63");
  rr(c, 396, 128, 22, 44, 3, "#7d5a4e");
  if (!twin) {
    circle(c, 406, 116, 11, "rgba(240,240,248,0.85)");
    circle(c, 396, 96, 14, "rgba(240,240,248,0.7)");
    circle(c, 410, 74, 17, "rgba(240,240,248,0.5)");
    circle(c, 398, 50, 20, "rgba(240,240,248,0.32)");
  }
  win(404, 240, true);
  win(458, 240, true);
  rr(c, 432, 294, 34, 46, 14, "#4a3560");
  // string lights across the lane (one bulb changes colour)
  c.beginPath(); c.moveTo(70, 150);
  c.quadraticCurveTo(280, 208, 492, 146);
  c.strokeStyle = "rgba(30,26,50,0.8)"; c.lineWidth = 2.5; c.stroke();
  const bulbCols = ["#ffd968", "#ff7a66", "#3fd0c9", "#f2b544", "#e07a9b"];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = (1 - t) * (1 - t) * 70 + 2 * (1 - t) * t * 280 + t * t * 492;
    const y = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 208 + t * t * 146;
    let col = bulbCols[i % bulbCols.length];
    if (i === 7) col = twin ? "#ff4fa3" : "#3fd0c9";
    circle(c, x, y + 9, i === 7 ? 13 : 10, col + "55");
    circle(c, x, y + 9, i === 7 ? 7.5 : 5.5, col);
    line(c, x, y, x, y + 4, "#2c2a4a", 2.5);
  }
  // snowman (scarf changes)
  ellipse(c, 168, 368, 42, 10, "rgba(120,140,190,0.35)");
  circle(c, 168, 342, 30, "#ffffff");
  circle(c, 168, 300, 21, "#ffffff");
  circle(c, 168, 268, 15, "#ffffff");
  circle(c, 163, 265, 2.2, "#33424f"); circle(c, 174, 265, 2.2, "#33424f");
  poly(c, [[168, 269], [186, 273], [168, 275]], "#f28c38");
  arcStroke(c, 168, 274, 7, Math.PI * 0.15, Math.PI * 0.85, "#33424f", 2);
  rr(c, 150, 252, 36, 8, 4, "#33424f");
  rr(c, 157, 232, 22, 22, 4, "#3d4a63");
  const scarf = twin ? "#2e9e6b" : "#d94f3d";
  rr(c, 149, 282, 38, 13, 6, scarf);
  rr(c, 176, 292, 13, 30, 5, scarf);
  line(c, 176, 316, 189, 316, "rgba(255,255,255,0.7)", 3);
  line(c, 142, 306, 112, 282, "#7a5236", 5);
  line(c, 194, 306, 222, 284, "#7a5236", 5);
  circle(c, 168, 330, 3.4, "#33424f"); circle(c, 168, 346, 3.4, "#33424f");
  // decorated pine (star missing in the twin)
  pine(c, 462, 392, 226, "#245c40", "#2f7350");
  const baubleCols = ["#ff7a66", "#f2b544", "#3fd0c9", "#e07a9b"];
  const baubles = [[446, 300], [478, 286], [458, 330], [486, 336], [438, 352], [468, 254], [452, 222]];
  baubles.forEach(([x, y], i) => circle(c, x, y, 5.5, baubleCols[i % 4]));
  if (!twin) {
    c.save(); c.translate(462, 162); c.fillStyle = "#ffd968";
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 7 : 16, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill(); c.restore();
    circle(c, 462, 162, 26, "rgba(255,215,110,0.30)");
  }
  // sled (repainted in the twin)
  const sledCol = twin ? "#3a6ea5" : "#d94f3d";
  ellipse(c, 356, 388, 58, 9, "rgba(120,140,190,0.35)");
  for (let i = 0; i < 4; i++) rr(c, 312 + i * 4, 348 + i * 8, 88 - i * 6, 7, 3, sledCol);
  line(c, 306, 384, 404, 384, "#8a6a4a", 5);
  c.beginPath(); c.arc(408, 376, 10, Math.PI * 0.4, Math.PI * 1.5);
  c.strokeStyle = "#8a6a4a"; c.lineWidth = 5; c.stroke();
  line(c, 322, 372, 322, 384, "#8a6a4a", 4);
  line(c, 388, 372, 388, 384, "#8a6a4a", 4);
  rr(c, 336, 330, 34, 20, 6, "#f2b544");
  line(c, 353, 330, 353, 350, "#d94f3d", 5);
  // lamp post + footprints + falling snow
  line(c, 96, 396, 96, 316, "#33424f", 6);
  circle(c, 96, 308, 13, "#ffd968");
  circle(c, 96, 308, 28, "rgba(255,210,110,0.28)");
  poly(c, [[82, 300], [110, 300], [96, 286]], "#33424f");
  for (let i = 0; i < 6; i++) ellipse(c, 214 + i * 22, 392 - (i % 2) * 9, 7, 4, "rgba(130,155,200,0.5)", 0.4);
  speckles(c, 123, 170, 0, 420, "rgba(255,255,255,0.75)", 2.6);
  vignette(c);
}

/* ============================ 6 · Coral Reef ============================ */
function drawReef(c, twin) {
  c.fillStyle = grad(c, 0, 0, 0, 420, [[0, "#3fa8c9"], [0.5, "#1f7d9b"], [1, "#14506e"]]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // god rays
  for (const [x, w] of [[90, 60], [230, 84], [400, 66], [500, 44]]) {
    poly(c, [[x, 0], [x + w, 0], [x + w + 70, 420], [x + 30, 420]], "rgba(255,250,210,0.10)");
  }
  speckles(c, 6606, 130, 0, 400, "rgba(255,255,255,0.35)", 1.8);
  // sand + rocks
  c.fillStyle = grad(c, 0, 348, 0, 420, [[0, "#e8d9ac"], [1, "#c9b47e"]]);
  c.beginPath(); c.moveTo(0, 376);
  c.quadraticCurveTo(160, 348, 320, 370);
  c.quadraticCurveTo(460, 388, 560, 366);
  c.lineTo(560, 420); c.lineTo(0, 420); c.closePath(); c.fill();
  for (const [x, y, s] of [[52, 386, 44], [300, 396, 34], [516, 384, 48], [150, 402, 28]]) {
    poly(c, [[x - s, y], [x - s * 0.5, y - s * 0.6], [x + s * 0.4, y - s * 0.5], [x + s, y]], "#5d7d8c");
    poly(c, [[x - s * 0.5, y - s * 0.6], [x + s * 0.4, y - s * 0.5], [x, y - s * 0.15]], "#7595a5");
  }
  // seaweed
  const weed = (x, h, col) => {
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(x + i * 10, 398);
      c.bezierCurveTo(x + i * 16 - 12, 398 - h * 0.4, x + i * 16 + 12, 398 - h * 0.7, x + i * 14, 398 - h);
      c.strokeStyle = col; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
    }
  };
  weed(36, 150, "#2e9e6b");
  weed(528, 120, "#359155");
  weed(322, 84, "#2e9e6b");
  // branching coral, left + right
  const coral = (x, y, s, col) => {
    const branch = (bx, by, ang, len, w, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      line(c, bx, by, ex, ey, col, w);
      circle(c, ex, ey, w * 0.62, col);
      if (depth > 0) {
        branch(ex, ey, ang - 0.45, len * 0.72, w * 0.72, depth - 1);
        branch(ex, ey, ang + 0.4, len * 0.68, w * 0.7, depth - 1);
      }
    };
    branch(x, y, -Math.PI / 2, 44 * s, 11 * s, 3);
  };
  coral(64, 392, 1.05, "#ff8a70");
  coral(120, 398, 0.7, "#e07a9b");
  coral(500, 396, 0.85, "#f6a83c");
  // jellyfish, top-left
  c.beginPath(); c.arc(66, 84, 30, Math.PI, Math.PI * 2);
  c.fillStyle = "rgba(240,160,210,0.75)"; c.fill();
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(66 + i * 11, 86);
    c.bezierCurveTo(58 + i * 11, 112, 74 + i * 11, 128, 64 + i * 11, 152);
    c.strokeStyle = "rgba(240,160,210,0.7)"; c.lineWidth = 4; c.lineCap = "round"; c.stroke();
  }
  circle(c, 56, 72, 5, "rgba(255,255,255,0.65)");
  // turtle (extra shell spot in the twin)
  ellipse(c, 222, 150, 26, 11, "#4a9e7d", 0.7);
  ellipse(c, 338, 152, 26, 11, "#4a9e7d", -0.7);
  ellipse(c, 280, 116, 74, 44, "#3c8a68");
  ellipse(c, 280, 112, 62, 36, "#57ab7f");
  const spots = [[248, 96, 13], [292, 92, 11], [322, 112, 12], [240, 126, 11], [316, 134, 10]];
  for (const [x, y, r] of spots) ellipse(c, x, y, r, r * 0.78, "#2f7355");
  if (twin) ellipse(c, 280, 116, 17, 13, "#1f5c40");
  c.beginPath(); c.arc(280, 112, 62, 0, Math.PI * 2);
  c.strokeStyle = "rgba(20,70,50,0.35)"; c.lineWidth = 3; c.stroke();
  circle(c, 362, 104, 17, "#57ab7f");
  circle(c, 368, 100, 3.2, "#17352a");
  arcStroke(c, 366, 108, 6, Math.PI * 0.1, Math.PI * 0.7, "#2f7355", 2.5);
  ellipse(c, 232, 84, 24, 10, "#4a9e7d", -0.6);
  ellipse(c, 330, 82, 24, 10, "#4a9e7d", 0.6);
  // fish school (one fish changes colour)
  const fish = (x, y, s, col, flip = 1) => {
    ellipse(c, x, y, 17 * s, 9 * s, col);
    poly(c, [[x - 15 * s * flip, y], [x - 26 * s * flip, y - 9 * s], [x - 26 * s * flip, y + 9 * s]], col);
    circle(c, x + 9 * s * flip, y - 2 * s, 2.2 * s, "#17352a");
    arcStroke(c, x + 3 * s * flip, y, 7 * s, Math.PI * 0.6, Math.PI * 1.4, "rgba(255,255,255,0.6)", 2.2 * s);
  };
  fish(84, 196, 0.9, "#f6cf6b");
  fish(126, 152, 1.05, twin ? "#9b6dd6" : "#f28c38");
  fish(168, 190, 0.85, "#7fd4e8");
  fish(104, 238, 0.8, "#e07a9b");
  fish(440, 128, 0.9, "#f6cf6b", -1);
  fish(482, 164, 0.75, "#7fd4e8", -1);
  fish(404, 96, 0.7, "#f28c38", -1);
  // bubbles (one great bubble in the twin)
  const bubble = (x, y, r) => {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "rgba(220,245,255,0.28)"; c.fill();
    c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 2; c.stroke();
    circle(c, x - r * 0.35, y - r * 0.35, r * 0.22, "rgba(255,255,255,0.9)");
  };
  bubble(462, 262, 8); bubble(478, 232, 6); bubble(466, 300, 5);
  bubble(196, 120, 6); bubble(182, 92, 4.5);
  if (twin) bubble(472, 188, 23);
  else bubble(472, 196, 7);
  // anemone (closed in the twin)
  if (!twin) {
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i / 13) * Math.PI;
      const x0 = 488 + Math.cos(a) * 16, y0 = 316 + Math.sin(a) * 8;
      c.beginPath(); c.moveTo(x0, y0);
      c.quadraticCurveTo(x0 + Math.cos(a) * 18, y0 + Math.sin(a) * 26 - 8,
        x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 34 - 14);
      c.strokeStyle = i % 2 ? "#ef7fae" : "#c95d9e"; c.lineWidth = 6; c.lineCap = "round"; c.stroke();
      circle(c, x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 34 - 14, 4.5, "#ffd1e8");
    }
    ellipse(c, 488, 320, 30, 14, "#a84a86");
  } else {
    ellipse(c, 488, 308, 27, 19, "#8a6a8c");
    arcStroke(c, 488, 308, 18, Math.PI * 1.1, Math.PI * 1.9, "rgba(255,255,255,0.35)", 3);
  }
  // clam + pearl (pearl gone in the twin)
  poly(c, [[58, 368], [138, 368], [124, 340], [72, 340]], "#c95d9e");
  c.beginPath(); c.arc(98, 344, 42, Math.PI * 1.02, Math.PI * 1.98);
  c.fillStyle = "#e88bb0"; c.fill();
  for (let i = -2; i <= 2; i++) line(c, 98, 344, 98 + i * 18, 308 + Math.abs(i) * 7, "rgba(160,70,120,0.55)", 3.5);
  ellipse(c, 98, 352, 34, 13, "#f6c9dc");
  if (!twin) {
    circle(c, 98, 344, 13, "#fdf6ec");
    circle(c, 93, 339, 4.5, "#ffffff");
    circle(c, 98, 344, 24, "rgba(255,246,220,0.30)");
  }
  // starfish (blushes orange in the twin)
  c.save(); c.translate(198, 372); c.rotate(0.35);
  c.fillStyle = twin ? "#f28c38" : "#ef7fae";
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 13 : 30, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.closePath(); c.fill();
  for (const [x, y] of [[0, -14], [-12, 6], [12, 6], [0, 2]]) circle(c, x, y, 3, "rgba(255,255,255,0.75)");
  c.restore();
  // treasure chest (jewel changes colour)
  rr(c, 356, 336, 102, 52, 7, "#7a4a30");
  c.beginPath(); c.arc(407, 338, 51, Math.PI, Math.PI * 2);
  c.fillStyle = "#96603c"; c.fill();
  for (const bx of [372, 407, 442]) rr(c, bx - 6, 292, 12, 96, 4, "rgba(60,40,24,0.55)");
  rr(c, 356, 332, 102, 10, 4, "#5d3f28");
  circle(c, 407, 340, 13, "#f2b544");
  poly(c, [[407, 328], [417, 340], [407, 352], [397, 340]], twin ? "#2ecc8a" : "#e83a4a");
  for (const [x, y] of [[348, 392], [366, 398], [452, 394], [468, 388]]) {
    circle(c, x, y, 8, "#f6cf6b");
    circle(c, x, y, 5, "#f2b544");
  }
  // little crab
  ellipse(c, 282, 392, 17, 11, "#e85d4a");
  circle(c, 262, 380, 8, "#e85d4a"); circle(c, 302, 380, 8, "#e85d4a");
  circle(c, 276, 384, 2.6, "#17352a"); circle(c, 288, 384, 2.6, "#17352a");
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    line(c, 282 + s * 14, 394 + i * 3, 282 + s * (26 + i * 4), 400 + i * 4, "#c94a3a", 3.5);
  speckles(c, 134, 80, 330, 420, "rgba(255,250,230,0.20)");
  vignette(c);
}

const PAINTERS = {
  harbor: drawHarbor,
  market: drawMarket,
  greenhouse: drawGreenhouse,
  observatory: drawObservatory,
  village: drawVillage,
  reef: drawReef,
};

export function drawScene(ctx, levelId, twin) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  (PAINTERS[levelId] ?? drawHarbor)(ctx, twin);
}
