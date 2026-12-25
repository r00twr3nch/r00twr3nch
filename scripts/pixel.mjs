export const W = 220;
export const sky = ["#0a0f26", "#10183a", "#18244f", "#223765", "#30507c", "#4b7390", "#86a096", "#d9b184", "#ec9562"];
export const cream = "#f6ecd2";
export const peach = "#f4b27a";

export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const threshold = (x, y) => (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
export const shade = (ramp, value, x, y) => {
  const v = Math.max(0, Math.min(ramp.length - 1, value));
  const base = Math.floor(v);
  return ramp[Math.min(ramp.length - 1, base + (v - base > threshold(x, y) ? 1 : 0))];
};

const marks = { İ: ["I", [[1, -2]]], Ö: ["O", [[1, -2], [3, -2]]], Ü: ["U", [[1, -2], [3, -2]]], Ğ: ["G", [[1, -3], [3, -3], [2, -2]]] };
const plain = (char) => marks[char]?.[0] ?? char;

export class Layer {
  cells = new Map();
  set(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (color) this.cells.set(y * 1000 + x, color);
    return this;
  }
  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, typeof color === "function" ? color(x + i, y + j) : color);
    return this;
  }
  map(rows, x, y, palette, offset = () => 0) {
    rows.forEach((row, j) => [...row].forEach((key, i) => this.set(x + i, y + j + offset(i), palette[key])));
    return this;
  }
  line(x0, y0, x1, y1, color, every = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) if (i % every === 0) this.set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color);
    return this;
  }
  text(string, x, y, color) {
    for (const char of string) {
      if (char === " ") { x += 4; continue; }
      const glyph = font[plain(char)];
      glyph.forEach((bits, i) => { for (let j = 0; j < 7; j++) if (bits & (1 << j)) this.set(x + i, y + j, color); });
      (marks[char]?.[1] ?? []).forEach(([i, j]) => this.set(x + i, y + j, color));
      x += glyph.length + 1;
    }
    return this;
  }
  svg() {
    const paths = new Map();
    const keys = [...this.cells.keys()].sort((a, b) => a - b);
    for (let i = 0; i < keys.length; i++) {
      const color = this.cells.get(keys[i]);
      let run = 1;
      while (keys[i + run] === keys[i] + run && this.cells.get(keys[i + run]) === color) run++;
      const y = Math.round(keys[i] / 1000);
      paths.set(color, `${paths.get(color) ?? ""}M${keys[i] - y * 1000} ${y}h${run}v1h-${run}z`);
      i += run - 1;
    }
    return [...paths].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join("");
  }
}

export const measure = (string) => [...string].reduce((w, c) => w + (c === " " ? 4 : font[plain(c)].length + 1), -1);

const raw = "A7E1111117EB7F49494936C3E41414122D7F4141221CE7F49494941F7F09090901G3E4149497AH7F0808087FI41417F4141J2040413F01K7F08142241L7F40404040M7F020C027FN7F0408107FO3E4141413EP7F09090906R7F09192946S4649494931T01017F0101U3F4040403FV1F2040201FW3F4038403FX6314081463Y0708700807Z6151494543";
const font = {};
for (let i = 0; i < raw.length; i += 11) font[raw[i]] = raw.slice(i + 1, i + 11).match(/../g).map((h) => parseInt(h, 16));
font.I = [0x41, 0x7f, 0x41];
Object.assign(font, { 0: [62, 81, 73, 69, 62], 1: [66, 127, 64], 2: [66, 97, 81, 73, 70], 3: [33, 65, 69, 75, 49], 4: [24, 20, 18, 127, 16], 5: [39, 69, 69, 69, 57], 6: [60, 74, 73, 73, 48], 7: [1, 113, 9, 5, 3], 8: [54, 73, 73, 73, 54], 9: [6, 73, 73, 41, 30], ",": [80, 48], "5×5": [] });

export const nightSky = (layer, w, h, glow, seed, count, until = h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) layer.set(x, y, shade(sky, glow(y, x), x, y));
  const rng = random(seed);
  for (let i = 0; i < count; i++) layer.set(rng() * w, rng() ** 1.3 * until, ["#33456f", "#5b7296", "#93abc0", cream][Math.floor(rng() ** 1.6 * 4)]);
  return layer;
};

export const frames = (layers, seconds, name) => {
  const share = 100 / layers.length;
  return {
    css: `.${name}{opacity:0;animation:${name} ${seconds}s step-end infinite}.${name}:first-of-type{opacity:1}@keyframes ${name}{0%{opacity:1}${(share + 0.5).toFixed(3)}%,100%{opacity:0}}`,
    body: `<g>${layers.map((l, i) => `<g class="${name}" style="animation-delay:${((i * seconds) / layers.length - seconds).toFixed(3)}s">${l.svg()}</g>`).join("")}</g>`
  };
};

export const page = (w, h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 4}" height="${h * 4}" shape-rendering="crispEdges" role="img" aria-label="${label}"><style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}}</style>${body}</svg>\n`;
