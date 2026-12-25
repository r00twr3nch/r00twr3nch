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

const slate = ["#0b141b", "#13212b", "#1d313e", "#2c4757"];
const bit = ["#152631", "#223a48", "#365767", "#557c8c"];
const packet = ["#b9c6cc", "#eef5f6", "#ffffff", "#ffffff"];
const wires = [["#5a3420", "#8f5636", "#bd7b52", "#e0a880"], ["#6b1715", "#b52a24", "#e6483a", "#ff8a78"], ["#74360c", "#bd5f17", "#f08a2b", "#ffbe77"], ["#6f5706", "#b8920f", "#f0c72c", "#ffe98a"], ["#12472a", "#207a46", "#38ad66", "#84dfa4"], ["#173c70", "#2767b5", "#4a93e8", "#9cc8ff"], ["#3f2566", "#6b42a6", "#9a6fdc", "#cfb0ff"]];
const cable = planet((lon, lat, t) => {
  const bend = 0.34 * Math.tanh(Math.sin(lon * 3) * 2.6);
  const place = (lat + bend + 0.56) / 0.16;
  const wire = Math.floor(place);
  if (wire >= 0 && wire < 7) {
    return Math.abs(mod(lon / third - t * 2 - wire * 0.29, 1) - 0.5) < 0.05 ? packet : wires[wire];
  }
  const u = mod(lon, third / 7) / (third / 7);
  const v = mod(lat + 2.1, 0.26) / 0.26;
  const cell = mod(Math.floor(lon / (third / 7)), 7) * 5 + Math.floor((lat + 2.1) / 0.26) * 3;
  return u > 0.28 && u < 0.74 && v > 0.24 && v < 0.76 && mod(cell * cell, 7) < 4 ? bit : slate;
}, third, 16);

const night = ["#080d22", "#101a40", "#1a2a5e", "#28407f"];
const chart = ["#3b568c", "#6c8cc0", "#a5bfe4", "#dfeaff"];
const gilt = ["#c9a25a", "#ffe2a0", "#fff4d2", "#ffffff"];
const points = [[0.2, -0.8], [0.75, -0.45], [1.3, -0.7], [1.75, -0.25], [1.05, 0.1], [0.4, 0.25], [0.8, 0.75], [1.55, 0.6]];
const joins = [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 7], [5, 6], [6, 7]];
const dust = random(77);
const faint = Array.from({ length: 26 }, () => [dust() * third, dust() * 2.6 - 1.3]);
const orrery = (l, t, side) => {
  for (let a = 0; a < Math.PI * 2; a += 0.008) if ((Math.sin(a) > 0) === (side === "front")) l.set(29 + Math.cos(a) * 27, 30 + Math.sin(a) * 6 + Math.cos(a) * 9, "#c99a4e");
  const a = t * Math.PI * 2;
  if ((Math.sin(a) > 0) !== (side === "front")) return;
  const cx = Math.round(29 + Math.cos(a) * 27);
  const cy = Math.round(30 + Math.sin(a) * 6 + Math.cos(a) * 9);
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) l.set(cx + x, cy + y, x + y > 1 ? "#c9b98f" : cream);
};
const gok = planet((lon, lat) => {
  const u = mod(lon, third);
  const stretch = Math.cos(lat);
  let best = night;
  for (const shift of [-third, 0, third]) {
    const x = u + shift;
    for (const [a, b] of points) if (Math.hypot((x - a) * stretch, lat - b) < 0.075) return gilt;
    for (const [a, b] of faint) if (Math.hypot((x - a) * stretch, lat - b) < 0.03) best = chart;
    for (const [from, to] of joins) {
      const [ax, ay] = points[from];
      const [bx, by] = points[to];
      const p = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (lat - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      if (Math.hypot((x - ax - p * (bx - ax)) * stretch, lat - ay - p * (by - ay)) < 0.028) best = chart;
    }
  }
  return best;
}, third, 24, orrery);

const field = ["#3d3a2a", "#6f7040", "#a8a456", "#e3d08a"];
const grove = ["#223527", "#3b5a38", "#5f8449", "#9ab566"];
const river = ["#4a4a78", "#7f7fb0", "#e0a7a0", "#ffe0bd"];
const wall = ["#15151d", "#26262f", "#3c3b46", "#5d5a64"];
const cloud = ["#8d6f8f", "#d49a9c", "#f8c9ae", "#fff0dc"];
const wings = [["..gg.........", "..ggg........", "...ggg.......", "...gggg..ww..", "t..ggggwwwwo.", "ttggwwwwwww..", ".tt.wwwww...."], [".............", ".............", ".............", ".........ww..", "t.ggggggwwwo.", "ttggggggwww..", ".tt.wwwww...."], [".............", ".............", ".............", ".........ww..", "t...wwwwwwwo.", "ttgggggwwww..", ".ttgggg......", "..ggg........", ".gg.........."], [".............", ".............", ".............", ".........ww..", "t.ggggggwwwo.", "ttggggggwww..", ".tt.wwwww...."]];
const dicle = planet((lon, lat) => {
  const bank = lat - 0.28 - Math.sin(lon * 3) * 0.24;
  if (Math.sin(lon * 6 + 1) + Math.sin(lat * 13 + Math.sin(lon * 3) * 2) > 1.62) return cloud;
  if (Math.abs(bank) < 0.13) return river;
  if (Math.abs(lat + 0.42 + Math.sin(lon * 3 + 1) * 0.1) < 0.055) return wall;
  return Math.sin(lon * 9 + lat * 4) + Math.cos(lat * 11 - lon * 3) > 0.4 ? grove : field;
}, third, 16, (l, t, side) => {
  if (side !== "front") return;
  const a = t * Math.PI * 2;
  l.map(wings[Math.floor(t * 16) % 4], Math.round(40 + Math.sin(a) * 3), Math.round(4 + Math.cos(a) * 2), { g: "#9fb0cc", t: "#6f80a4", w: "#ffffff", o: "#f0915a" });
});

const paper = ["#0c1a3e", "#12265a", "#193474", "#22438e"];
const ink = ["#3c5da6", "#6d92d8", "#a9c5f5", "#e4efff"];
const built = ["#8a5a24", "#c98d3c", "#efc27c", "#ffe9bd"];
const draft = planet((lon, lat) => {
  const u = mod(lon, third / 3) / (third / 3);
  const v = mod(lat + 2.1, 0.42) / 0.42;
  const cell = mod(Math.floor(lon / (third / 3)), 3) + Math.floor((lat + 2.1) / 0.42) * 2;
  if (u < 0.09 || v < 0.13) return ink;
  return mod(cell, 5) === 1 && lat > -0.2 ? built : paper;
}, third, 12, (l, t, side) => {
  for (let k = 0; k < 3; k++) {
    const a = (t / 3 + k / 3) * Math.PI * 2;
    if ((Math.sin(a) > 0) !== (side === "front")) continue;
    l.rect(Math.round(28 + Math.cos(a) * 26), Math.round(29 + Math.sin(a) * 7 - Math.cos(a) * 6), 3, 3, "#efc27c");
  }
});

[
  ["synapsis", "Synapsis", ["SYNAPSIS"], synapsis, "#8ff5c6", 6.4, 1],
  ["buzdoku", "Buzdoku", ["BUZDOKU"], buz, "#b5e4f5", 4.8, 2],
  ["everybyte", "everybyte", ["EVERYBYTE"], cable, "#ffbe77", 6.4, 3],
  ["o-anin-gogu", "O Anın Göğü", ["O ANIN", "GÖĞÜ"], gok, "#ffe2a0", 9.6, 4],
  ["boran", "Boran", ["BORAN"], dicle, "#f8c9ae", 6.4, 5],
  ["planned", "dekont, hakem and nobet", ["DEKONT", "HAKEM", "NOBET"], draft, "#efc27c", 4.8, 6]
].forEach(([file, label, words, layers, color, seconds, seed]) => {
  const back = nightSky(new Layer(), PW, PH, (y, x) => 0.35 + (y / PH) * 1.2, seed * 7, 46);
  words.forEach((word, i) => { const y = 30 - words.length * 5 + i * 11 + (words.length > 2 ? 0 : 1); back.text(word, 64, y + 1, "#060a1c").text(word, 63, y, i ? cream : color); });
  const spin = frames(layers, seconds, "fr");
  save(file, page(PW, PH, `${label}, drawn as a small pixel planet`, spin.css, back.svg() + spin.body));
});
