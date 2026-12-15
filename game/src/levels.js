// The six galleries of the Twinlight Atelier. Each level names its scene
// painter and the seven differences hidden in the twin, in panel coordinates
// (every panel is 560x420). `r` is the click radius that counts as a find.

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: "harbor",
    name: "Harbor Dawn",
    subtitle: "first light on the water",
    time: 150,
    hints: 3,
    diffs: [
      { id: "lighthouse-stripe", x: 480, y: 208, r: 42, label: "the lighthouse changed its stripes" },
      { id: "sail-patch", x: 196, y: 240, r: 40, label: "the sail lost its patch" },
      { id: "extra-gull", x: 332, y: 82, r: 38, label: "a third gull joined the sky" },
      { id: "buoy-color", x: 356, y: 332, r: 38, label: "the buoy was repainted" },
      { id: "lamp-room", x: 480, y: 112, r: 36, label: "the lamp room went dark" },
      { id: "mast-flag", x: 216, y: 158, r: 36, label: "the mast flag changed shape" },
      { id: "top-crate", x: 80, y: 348, r: 44, label: "the top crate vanished from the dock" },
    ],
  },
  {
    id: "market",
    name: "Alpine Market",
    subtitle: "bells, bread and thin mountain air",
    time: 150,
    hints: 3,
    diffs: [
      { id: "awning", x: 118, y: 238, r: 46, label: "the left awning swapped its stripes" },
      { id: "clock", x: 280, y: 122, r: 40, label: "the tower clock tells another hour" },
      { id: "cable-car", x: 452, y: 98, r: 42, label: "the cable car was repainted" },
      { id: "apples", x: 148, y: 350, r: 42, label: "the apples ripened to a different colour" },
      { id: "pennant", x: 280, y: 200, r: 40, label: "the festival pennant is gone" },
      { id: "tower-roof", x: 280, y: 66, r: 38, label: "snow settled on the tower roof" },
      { id: "stall-sign", x: 442, y: 254, r: 42, label: "the right stall changed its sign" },
    ],
  },
  {
    id: "greenhouse",
    name: "The Glasshouse",
    subtitle: "orchids under a green sky",
    time: 140,
    hints: 3,
    diffs: [
      { id: "butterfly", x: 394, y: 118, r: 38, label: "the butterfly fluttered away" },
      { id: "hanging-lamp", x: 148, y: 94, r: 38, label: "one hanging lamp went out" },
      { id: "orchid", x: 98, y: 328, r: 42, label: "the orchid bloomed in another colour" },
      { id: "watering-can", x: 450, y: 346, r: 42, label: "the watering can was repainted" },
      { id: "fountain-bird", x: 280, y: 292, r: 42, label: "the fountain bird flew off" },
      { id: "cactus-flower", x: 490, y: 186, r: 38, label: "the cactus flower closed" },
      { id: "monstera-leaf", x: 82, y: 196, r: 46, label: "a monstera leaf is missing" },
    ],
  },
  {
    id: "observatory",
    name: "Desert Observatory",
    subtitle: "where the night is inventoried",
    time: 140,
    hints: 3,
    diffs: [
      { id: "moon", x: 92, y: 84, r: 42, label: "the moon thinned to a crescent" },
      { id: "telescope", x: 352, y: 148, r: 46, label: "the telescope swung to another star" },
      { id: "cactus-arm", x: 88, y: 266, r: 44, label: "the old cactus lost an arm" },
      { id: "path-lantern", x: 198, y: 356, r: 38, label: "a path lantern burns teal now" },
      { id: "bright-star", x: 458, y: 76, r: 38, label: "a new bright star appeared" },
      { id: "dome-window", x: 432, y: 264, r: 40, label: "the dome window went dark" },
      { id: "signpost", x: 486, y: 340, r: 42, label: "the signpost points the other way" },
    ],
  },
  {
    id: "village",
    name: "Snowfall Village",
    subtitle: "lamplight and woodsmoke",
    time: 130,
    hints: 3,
    diffs: [
      { id: "scarf", x: 168, y: 302, r: 42, label: "the snowman changed his scarf" },
      { id: "dark-window", x: 94, y: 240, r: 40, label: "one cottage window went dark" },
      { id: "string-bulb", x: 302, y: 130, r: 42, label: "a string-light bulb changed colour" },
      { id: "pine-star", x: 462, y: 164, r: 40, label: "the pine lost its star" },
      { id: "chimney-smoke", x: 404, y: 104, r: 42, label: "the chimney smoke stopped" },
      { id: "sled", x: 356, y: 358, r: 44, label: "the sled was repainted" },
      { id: "door-wreath", x: 284, y: 302, r: 40, label: "the door wreath is gone" },
    ],
  },
  {
    id: "reef",
    name: "Coral Reef",
    subtitle: "the quietest gallery of all",
    time: 130,
    hints: 3,
    diffs: [
      { id: "turtle-spot", x: 280, y: 116, r: 48, label: "the turtle grew a new shell spot" },
      { id: "odd-fish", x: 126, y: 152, r: 42, label: "one fish changed its colours" },
      { id: "pearl", x: 98, y: 346, r: 42, label: "the clam lost its pearl" },
      { id: "chest-jewel", x: 406, y: 340, r: 46, label: "the chest jewel changed colour" },
      { id: "starfish", x: 198, y: 370, r: 40, label: "the starfish blushed orange" },
      { id: "big-bubble", x: 472, y: 188, r: 40, label: "a great bubble rose from the deep" },
      { id: "anemone", x: 488, y: 302, r: 44, label: "the anemone closed its tentacles" },
    ],
  },
];

export function levelByIndex(i) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
