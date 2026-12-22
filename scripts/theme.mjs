export const themes = {
  dark: { bg: "#070b12", bg2: "#111a2b", ink: "#efe7d6", muted: "#b7ad9c", gold: "#e4c27a", line: "#efe7d6", faint: 0.14, star: "#f4ecdc", empty: 0.16 },
  light: { bg: "#f7f0e1", bg2: "#ecdfc4", ink: "#1b2233", muted: "#5f5748", gold: "#8f6212", line: "#1b2233", faint: 0.16, star: "#3a3f52", empty: 0.2 }
};

export const serif = `font-family="'Instrument Serif', Georgia, 'Times New Roman', serif"`;
export const sans = `font-family="'Instrument Sans', 'Segoe UI', -apple-system, Helvetica, Arial, sans-serif"`;

export const still = `@media (prefers-reduced-motion: reduce) { * { animation: none !important; } .motion { display: none; } }`;

export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const n = (value) => Number(value.toFixed(2));

export const svg = (width, height, title, style, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${style}${still}</style>
${body}
</svg>
`;

export const sky = (rng, count, width, height, color, calm = () => 1) =>
  Array.from({ length: count }, () => {
    const x = rng() * width;
    const y = rng() * height;
    const r = 0.4 + rng() ** 3 * 1.3;
    const o = (0.25 + rng() * 0.6) * calm(x, y);
    const twinkle = rng() < 0.4 ? ` class="tw" style="animation-delay:-${n(rng() * 6)}s;animation-duration:${n(3 + rng() * 4)}s"` : "";
    return `<g opacity="${n(o)}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color}"${twinkle}/></g>`;
  }).join("");

export const twinkleCss = `.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{0%,100%{opacity:1}50%{opacity:.2}}`;
