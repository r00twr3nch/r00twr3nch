import { writeFileSync } from "node:fs";
import { cream, frames, Layer, nightSky, page, peach, random, shade, W } from "./pixel.mjs";

const save = (name, content) => writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), content);

const s = "XXX...XXX";
const big = {
  Y: [s, s, s, "XXXX.XXXX", ".XXXXXXX.", "..XXXXX..", "...XXX...", "...XXX...", "...XXX...", "...XXX...", "...XXX..."],
  U: [s, s, s, s, s, s, s, s, "XXXX.XXXX", "XXXXXXXXX", ".XXXXXXX."],
  N: [s, "XXXX..XXX", "XXXX..XXX", "XXXXX.XXX", "XXXXXXXXX", "XXXXXXXXX", "XXX.XXXXX", "XXX..XXXX", "XXX..XXXX", s, s],
  S: [".XXXXXXX.", "XXXXXXXXX", s, "XXX......", "XXXXXXXX.", "XXXXXXXXX", ".XXXXXXXX", "......XXX", s, "XXXXXXXXX", ".XXXXXXX."],
  E: ["XXXXXXXX", "XXXXXXXX", "XXX.....", "XXX.....", "XXXXXXX.", "XXXXXXX.", "XXX.....", "XXX.....", "XXX.....", "XXXXXXXX", "XXXXXXXX"],
  M: ["XXX.....XXX", "XXXX...XXXX", "XXXXX.XXXXX", "XXXXXXXXXXX", "XXXXXXXXXXX", "XXX.XXX.XXX", "XXX..X..XXX", "XXX.....XXX", "XXX.....XXX", "XXX.....XXX", "XXX.....XXX"],
  R: ["XXXXXXXX.", "XXXXXXXXX", s, s, "XXXXXXXXX", "XXXXXXXX.", "XXXXXX...", "XXX.XXX..", "XXX..XXX.", s, s],
  D: ["XXXXXXX..", "XXXXXXXX.", "XXX..XXXX", s, s, s, s, s, "XXX..XXXX", "XXXXXXXX.", "XXXXXXX.."],
  A: ["...XXX...", "..XXXXX..", "..XXXXX..", ".XXX.XXX.", ".XXX.XXX.", s, "XXXXXXXXX", "XXXXXXXXX", s, s, s],
  K: ["XXX..XXXX", "XXX.XXXX.", "XXXXXXX..", "XXXXXX...", "XXXXX....", "XXXXX....", "XXXXXX...", "XXXXXXX..", "XXX.XXXX.", "XXX..XXXX", s]
};
const title = (layer, word, x, y, light, dark) => {
  for (const [dx, dy, shadow] of [[1, 1, true], [0, 0, false]]) {
    let cx = x;
    for (const char of word) {
      if (char === " ") { cx += 5; continue; }
      big[char].forEach((row, j) => [...row].forEach((v, i) => v === "X" && layer.set(cx + i + dx, y + j + dy, shadow ? "#0a0f26" : j > 7 ? dark : light)));
      cx += big[char][0].length + 1;
    }
  }
};

const H = 104;
const roof = 88;
const ground = nightSky(new Layer(), W, H, (y, x) => Math.max(0, (y - 14) / 13 + (x - 110) / 260 + Math.max(0, y - 54) / (13 - 8 * Math.max(0, Math.min(1, (x - 115) / 50)))), 5, 190, 62);

const rng = random(12);
const windows = [];
for (const [color, low, high, step, lit] of [["#22355c", 66, 76, 11, 0], ["#141d3f", 72, 84, 15, 0.3]]) {
  for (let x = -3; x < W;) {
    const w = 7 + Math.floor(rng() * step);
    const top = low + Math.floor(rng() * (high - low));
    ground.rect(x, top, w, roof - top, (px) => (px >= 0 && px < W ? color : null));
    if (rng() < 0.35) ground.rect(x + 3, top - 4, 1, 4, color);
    for (let wy = top + 2; wy < roof - 1; wy += 3) for (let wx = x + 2; wx < x + w - 1; wx += 3) if (rng() < lit && wx > 0 && wx < W) windows.push([wx, wy]);
    x += w + (rng() < 0.3 ? 2 : 0);
  }
}
windows.forEach(([x, y], i) => i % 5 && ground.set(x, y, i % 3 ? "#f2b765" : "#c77f4c"));
const blinking = new Layer();
windows.forEach(([x, y], i) => i % 5 || blinking.set(x, y, "#ffd98a"));

ground.rect(0, roof, W, 2, "#6d6f8f").rect(0, roof + 2, W, 1, "#1a1c38");
ground.rect(0, roof + 3, W, H - roof - 3, (x, y) => {
  const row = Math.floor((y - roof - 3) / 4);
  if ((y - roof - 3) % 4 === 3 || (x + row * 6) % 12 === 0) return "#23254a";
  return shade(["#343660", "#40426d"], ((x + row * 6) % 12) / 16 + 0.1, x, y);
});

for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 60 && (x + 4) ** 2 + (y + 2) ** 2 > 46) ground.set(203 + x, 15 + y, x + y > 6 ? cream : "#e4d7b5");

title(ground, "YUNUS EMRE", 10, 14, cream, "#e2cfa6");
title(ground, "DURAK", 10, 29, "#ffc48c", peach);
for (const [d, a, b] of [[1, "#0a0f26", "#0a0f26"], [0, cream, "#d5e4ea"]]) ground.text("SOFTWARE ENGINEER", 10 + d, 47 + d, a).text("AI, BACKEND, SECURITY", 10 + d, 58 + d, b);

const tube = (l, x, y) => {
  l.line(x, y + 9, x - 5, y + 24, "#4a4668").line(x, y + 9, x + 5, y + 24, "#4a4668").line(x, y + 9, x, y + 23, "#6d6890");
  for (let i = -8; i < 11; i++) for (let j = 0; j < 5; j++) l.set(x + i, y + 7 - i * 0.6 + j, j === 0 ? "#f3e6cc" : j > 3 ? "#8f7d80" : i > 7 ? "#e2653d" : "#cdbfae");
  l.rect(x - 10, y + 13, 3, 3, "#4a4668");
};
tube(ground, 200, roof - 25);

const P = { k: "#1b1420", h: "#43313f", s: "#e9b48c", d: "#c48762", g: "#2a2030", l: "#a9e3ee", e: "#1b1420", b: "#4a3230", m: "#b9634f" };
const face = [
  "....kkkkkkkkkk....", "...kkhhhhhkkkkk...", "..kkhhkkkhhkkkkk..", "..kkkkkkkkkkkkkk..", "..kkkksssssskkkk..", "..kksssssssssskk..", "..ksssssssssssdk..", "..kskkksssskkkdk..",
  ".skggggssssggggkd.", ".sgllllggggllllgd.", ".sgllelgssglellgd.", ".dgllllgssgllllgd.", "..sggggsddsggggd..", "..ssssssddssssdd..", "..bssbbbbbbbbsdb..", "..bbsbbmmmmbbdbb..", "..bbbbbbbbbbbbbb..", "...bbbbbbbbbbbb...", "....bbbbbbbbbb....", ".....ddddddds....."
];
const me = new Layer();
const px = 144;
const py = roof - 44;
const shirt = (x, y) => shade(["#8fa3c4", "#cfd9e6", "#ffffff"], 1.9 - Math.abs(x - (px + 19)) / 14 - (x > px + 24 ? 0.5 : 0), x, y);
for (let y = 0; y < 21; y++) {
  const half = y < 1 ? 8 : y < 3 ? 12 : y < 6 ? 14 : 15;
  me.rect(px + 20 - half, py + 19 + y, half * 2, 1, shirt);
}
me.map(["cc....cc", ".cc..cc.", "..cccc..", "...cc..."], px + 16, py + 19, { c: "#7488ac" }).rect(px + 18, py + 19, 4, 2, P.d);
me.line(px + 9, py + 27, px + 10, py + 38, "#8fa3c4").line(px + 30, py + 27, px + 29, py + 38, "#7488ac");
for (let y = 0; y < 7; y++) {
  const half = [15, 18, 20, 21, 21, 20, 18][y];
  me.rect(px + 20 - half, py + 37 + y, half * 2, 1, (x, yy) => shade(["#1d2445", "#2c3866", "#3f5085"], 1.5 - y / 4 + (x < px + 20 ? 0.3 : 0), x, yy));
}
me.rect(px + 2, py + 41, 9, 3, cream).rect(px + 29, py + 41, 9, 3, "#d8ccb2").rect(px + 2, py + 43, 9, 1, "#c96b46").rect(px + 29, py + 43, 9, 1, "#a65335");
me.rect(px + 7, py + 26, 26, 1, "#dfe6ee").rect(px + 7, py + 27, 26, 13, (x, y) => shade(["#5d6b8c", "#8494b0", "#a9b7cb"], 2 - (x - px - 7 + y - py - 27) / 20, x, y)).rect(px + 5, py + 40, 30, 2, "#46506f").rect(px + 5, py + 40, 30, 1, "#c4cfdd");
me.map(["..d....", ".ddd..d", "dddddd.", "..d...d"], px + 17, py + 31, { d: "#f6ecd2" });
me.rect(px + 5, py + 36, 3, 4, P.s).rect(px + 32, py + 36, 3, 4, P.d);
me.map(face, px + 11, py, P);

const blink = new Layer().rect(px + 15, py + 10, 4, 1, P.l).rect(px + 22, py + 10, 4, 1, P.l).rect(px + 16, py + 11, 3, 1, P.e).rect(px + 22, py + 11, 3, 1, P.e);
const glint = new Layer().set(px + 15, py + 9, "#ffffff").set(px + 16, py + 9, "#ffffff").set(px + 22, py + 9, "#ffffff").set(px + 23, py + 9, "#ffffff");

const tea = new Layer().map(["w....w", "wrrrrw", ".wrrw.", ".wRRw.", "wRRRRw", ".wRRw.", "cccccc"], 131, roof - 7, { w: "#d5e2e8", r: "#d0522c", R: "#a93418", c: cream });
const steam = frames([["..x", ".x.", "x..", ".x."], [".x.", "..x", ".x.", "x.."], ["x..", ".x.", "..x", ".x."], [".x.", "x..", ".x.", "..x"]].map((m) => new Layer().map(m, 132, roof - 13, { x: "#aebccb" })), 2.4, "st");

const catPalette = { k: "#d98245", o: "#1b1420", n: "#a9572c" };
const cat = new Layer().map(["k...k.....", "kkkkk.....", "kokok.....", "kkkkkk....", ".kkkkkkk..", ".kkkkkkkk.", ".kknkkkkk.", ".kk.kkkkkk"], 104, roof - 8, catPalette);
const tail = frames([["....", "....", ".kkk", "kk.."], [".k..", "..k.", "..k.", "kk.."]].map((m) => new Layer().map(m, 113, roof - 4, catPalette)), 2.6, "tl");

const star = (l, x, y, c, dim) => l.set(x, y, c).set(x - 1, y, dim).set(x + 1, y, dim).set(x, y - 1, dim).set(x, y + 1, dim);
const delphinus = [[179, 45], [167, 22], [161, 12], [140, 10], [148, 19]].map(([x, y]) => [x, y - 3]);
const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]];
const lines = links.map(([a, b], i) => `<g class="ln" style="animation-delay:${(0.6 + i * 0.5).toFixed(1)}s">${new Layer().line(...delphinus[a], ...delphinus[b], "#8fb6c9", 2).svg()}</g>`).join("");
const figure = delphinus.map(([x, y], i) => `<g class="pt" style="animation-delay:-${i * 0.7}s">${star(new Layer(), x, y, "#ffffff", "#ffd98a").svg()}</g>`).join("");

const flicker = random(31);
const twinkles = Array.from({ length: 26 }, (_, i) => {
  const l = new Layer();
  const x = 4 + flicker() * 212;
  const y = 2 + flicker() * 58;
  if (x > 6 && x < 128 && y > 10 && y < 68) return "";
  (i % 4 ? l.set(x, y, cream) : star(l, Math.round(x), Math.round(y), cream, "#7f97b4"));
  return `<g class="tw" style="animation-delay:-${(flicker() * 5).toFixed(1)}s">${l.svg()}</g>`;
}).join("");
const meteor = new Layer();
for (let i = 0; i < 13; i++) meteor.set(148 + i, 2 - Math.floor(i / 2) + 6, ["#ffffff", cream, "#c3d3da", "#93abc0", "#5b7296", "#33456f"][Math.min(5, Math.floor(i / 2))]);

save("sky", page(W, H, "Pixel art of Yunus Emre Durak on a rooftop at night with a laptop, under the constellation Delphinus. Software engineer: AI, backend, security.", `${steam.css}${tail.css}
.tw{animation:tw 4s step-end infinite}@keyframes tw{0%{opacity:1}60%{opacity:.35}70%{opacity:.1}85%{opacity:.5}}
.pt{animation:pt 4s step-end infinite}@keyframes pt{0%{opacity:1}70%{opacity:.6}80%{opacity:1}}
.ln{animation:ln .4s steps(4) both}@keyframes ln{from{opacity:0}to{opacity:1}}
.wn{animation:wn 9s step-end infinite}@keyframes wn{0%{opacity:1}45%{opacity:0}80%{opacity:1}}
.bl{opacity:0;animation:bl 5s step-end infinite}@keyframes bl{0%,100%{opacity:0}94%{opacity:1}97%{opacity:0}}
.gl{animation:gl 1.7s step-end infinite}@keyframes gl{0%{opacity:.9}35%{opacity:.2}55%{opacity:.7}80%{opacity:.35}}
.mt{opacity:0;animation:mt 9s steps(90) 3s infinite}@keyframes mt{0%{transform:translate(0,0);opacity:1}5%{transform:translate(-36px,18px);opacity:1}5.1%,100%{transform:translate(-36px,18px);opacity:0}}`,
`${ground.svg()}<g class="wn">${blinking.svg()}</g>${twinkles}${lines}${figure}<g class="mt motion">${meteor.svg()}</g>${me.svg()}<g class="gl">${glint.svg()}</g><g class="bl">${blink.svg()}</g>${tea.svg()}${steam.body}${cat.svg()}${tail.body}`));

const R = 21;
const PH = 60;
const PW = 122;
const mod = (a, b) => ((a % b) + b) % b;
const planet = (texture, period, count, extra = () => {}) => Array.from({ length: count }, (_, f) => {
  const l = new Layer();
  extra(l, f / count, "back");
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = (x * x + y * y) / (R * R + 6);
    if (d > 1) continue;
    const z = Math.sqrt(1 - d);
    const ty = y * 0.94 - x * 0.34;
    const tx = x * 0.94 + y * 0.34;
    const lat = Math.asin(Math.max(-1, Math.min(1, ty / Math.sqrt(R * R + 6))));
    const lon = Math.atan2(tx / Math.sqrt(R * R + 6), z) + (f / count) * period;
    const light = (-x * 0.55 - y * 0.6) / R + z * 0.75;
    l.set(29 + x, 30 + y, shade(texture(lon, lat, f / count), light * 2.6 + 0.35, x + 40, y + 40));
  }
  extra(l, f / count, "front");
  return l;
});
const third = (Math.PI * 2) / 3;

const tissue = ["#0a2420", "#10423a", "#1a6654", "#2b8f70"];
const nerve = ["#1d7a5c", "#36b887", "#6ff0b4", "#d3ffe6"];
const soma = ["#3fae86", "#8ff5c6", "#e2fff0", "#ffffff"];
const spark = ["#a8743f", "#ffc56e", "#ffe2a0", "#ffffff"];
const neurons = [[0.25, -1.0], [1.35, -0.85], [0.75, -0.35], [1.75, -0.2], [0.15, 0.2], [1.15, 0.35], [1.8, 0.7], [0.5, 0.85], [1.25, 1.1]];
const axons = [[0, 2], [2, 1], [1, 3], [2, 5], [2, 4], [5, 3], [5, 6], [4, 7], [7, 5], [7, 8], [8, 6], [3, 9], [6, 16], [1, 9]];
const node = (i) => [neurons[i % 9][0] + Math.floor(i / 9) * third, neurons[i % 9][1]];
const synapsis = planet((lon, lat, t) => {
  const u = mod(lon, third);
  const stretch = Math.cos(lat);
  let best = tissue;
  for (const shift of [-third, 0, third]) {
    const x = u + shift;
    for (let i = 0; i < 9; i++) if (Math.hypot((x - neurons[i][0]) * stretch, lat - neurons[i][1]) < (i % 3 === 2 ? 0.17 : 0.12)) return soma;
    axons.forEach(([from, to], k) => {
      const [ax, ay] = node(from);
      const [bx, by] = node(to);
      const dx = bx - ax;
      const dy = by - ay;
      const p = Math.max(0, Math.min(1, ((x - ax) * dx + (lat - ay) * dy) / (dx * dx + dy * dy)));
      const distance = Math.hypot((x - ax - p * dx) * stretch, lat - ay - p * dy);
      if (distance < 0.085 && k % 2 === 0 && Math.abs(p - mod(t * 2 + k * 0.17, 1)) < 0.14) best = spark;
      else if (distance < 0.045 && best !== spark) best = nerve;
    });
  }
  return best;
}, third, 16);

const ice = ["#2b6fa0", "#5fb0d8", "#b5e4f5", "#ffffff"];
const iceDim = ["#235b88", "#4693c0", "#8fd0ec", "#d8f3fb"];
const crack = ["#143a5e", "#1f5684", "#2b6fa0", "#3f8cbc"];
const buz = planet((lon, lat) => {
  const u = mod(lon, third / 3) / (third / 3);
  const v = mod(lat + 2.1, 0.42) / 0.42;
  const cell = mod(Math.floor(lon / (third / 3)), 3) + Math.floor((lat + 2.1) / 0.42) * 2;
  if (u < 0.1 || v < 0.14) return crack;
  if (mod(cell, 3) === 0 && u > 0.38 && u < 0.72 && v > 0.36 && v < 0.78) return crack;
  return mod(cell, 2) ? ice : iceDim;
}, third, 12, (l, t, side) => {
  if (side === "front") for (let i = 0; i < 9; i++) l.set(3 + ((i * 17) % 53), mod(i * 23 + t * 60, 60), i % 2 ? "#dff5fb" : "#8fb6c9");
});

const sun = ["#8a3a1c", "#d9782a", "#ffc21a", "#ffe99a"];
const sea = ["#5c2417", "#a84a20", "#e08a22", "#f7b733"];
const beacon = planet((lon, lat) => (Math.sin(lon * 3 + Math.sin(lat * 5) * 1.3) + Math.cos(lat * 6 + Math.sin(lon * 3)) > 0.35 ? sea : sun), third, 12, (l, t, side) => {
  if (side !== "front") return;
  l.rect(43, 10, 2, 7, "#d5e2e8").rect(41, 8, 6, 2, "#f6ecd2").rect(43, 6, 2, 2, t < 0.5 ? "#ff4d3a" : "#8a2a2a");
  const ring = Math.floor(t * 4);
  for (let k = 0; k < 2; k++) {
    const r = 4 + mod(ring + k * 2, 4) * 3;
    for (let a = -1.25; a <= 0.45; a += 0.05) l.set(44 + Math.cos(a) * r, 7 + Math.sin(a) * r, r > 10 ? "#8f4650" : "#ff7a62");
  }
});

const brew = ["#4a130c", "#8a2413", "#c4431f", "#f08a4c"];
const brewDark = ["#380d09", "#6b1a0f", "#a03317", "#d2602f"];
const saucer = (l, t, side) => {
  for (let a = 0; a < Math.PI * 2; a += 0.008) {
    if ((Math.sin(a) > 0) !== (side === "front")) continue;
    for (let r = 24; r <= 30; r += 0.5) l.set(29 + Math.cos(a) * r * 0.96, 30 + Math.sin(a) * r * 0.27 - Math.cos(a) * r * 0.2, r > 28 ? "#fff6e0" : r > 26 ? "#d92b1c" : r > 25 ? "#e4d3b0" : "#bda988");
  }
  if (side === "front") for (const [k, x] of [[0, 23], [1, 30], [2, 36]]) for (let i = 0; i < 7; i++) l.set(x + Math.round(Math.sin(i * 0.9 + t * Math.PI * 2 + k) * 1.2), 1 + i, i < 2 ? "#4f5f83" : "#aebccb");
};
const cay = planet((lon, lat) => (Math.sin(lat * 9 + Math.sin(lon * 3) * 1.1) > 0.25 ? brewDark : brew), third, 12, saucer);

[
  ["synapsis", "Synapsis", ["SYNAPSIS"], synapsis, "#8ff5c6", 6.4, 1],
  ["buzdoku", "Buzdoku", ["BUZDOKU"], buz, "#b5e4f5", 4.8, 2],
  ["sinyal", "Sinyal", ["SİNYAL"], beacon, "#ffc21a", 4.8, 3],
  ["kiraathane-tactics", "Kıraathane Tactics", ["KIRAATHANE", "TACTICS"], cay, "#f5a06a", 4.8, 4]
].forEach(([file, label, words, layers, color, seconds, seed]) => {
  const back = nightSky(new Layer(), PW, PH, (y, x) => 0.35 + (y / PH) * 1.2, seed * 7, 46);
  words.forEach((word, i) => { const y = 30 - words.length * 5 + i * 11 + 1; back.text(word, 64, y + 1, "#060a1c").text(word, 63, y, i ? cream : color); });
  const spin = frames(layers, seconds, "fr");
  save(file, page(PW, PH, `${label}, drawn as a small pixel planet`, spin.css, back.svg() + spin.body));
});
