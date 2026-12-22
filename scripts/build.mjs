import { mkdirSync, writeFileSync } from "node:fs";
import { cards } from "./cards.mjs";
import { n, random, sans, serif, sky, svg, themes, twinkleCss } from "./theme.mjs";

const out = new URL("../assets/", import.meta.url);
mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(new URL(name, out), content);

const delphinus = [[0.784, 0.92], [0.597, 0.347], [0.509, 0.118], [0.216, 0.08], [0.349, 0.264]].map(([x, y]) => [n(560 + x * 250), n(48 + y * 230)]);
const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]];

const banner = (t) => {
  const rng = random(21);
  const [cx, cy] = [680, 150];
  const css = `${twinkleCss}
.l{stroke-dasharray:1;animation:draw 1.1s ease-in-out both}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.s{animation:pop .7s ease-out both;transform-box:fill-box;transform-origin:center}@keyframes pop{from{transform:scale(0)}60%{transform:scale(1.5)}to{transform:scale(1)}}
.h{animation:halo 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes halo{0%,100%{opacity:.12;transform:scale(1)}50%{opacity:.3;transform:scale(1.35)}}
.r{transform-origin:${cx}px ${cy}px;animation:turn 180s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}
.m{opacity:0;animation:met 11s linear infinite}@keyframes met{0%,60%{transform:translate(0,0);opacity:0}61%{opacity:1}67%{transform:translate(-300px,130px);opacity:0}100%{transform:translate(-300px,130px);opacity:0}}`;
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i * Math.PI) / 36;
    const inner = i % 6 ? 186 : 180;
    return `M${n(cx + Math.cos(a) * inner)} ${n(cy + Math.sin(a) * inner)}L${n(cx + Math.cos(a) * 192)} ${n(cy + Math.sin(a) * 192)}`;
  }).join("");
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return `M${n(cx + Math.cos(a) * 60)} ${n(cy + Math.sin(a) * 60)}L${n(cx + Math.cos(a) * 180)} ${n(cy + Math.sin(a) * 180)}`;
  }).join("");
  const lines = links.map(([a, b], i) => `<path class="l" pathLength="1" style="animation-delay:${n(0.5 + i * 0.55)}s" d="M${delphinus[a].join(" ")}L${delphinus[b].join(" ")}"/>`).join("");
  const stars = delphinus.map(([x, y], i) => `<circle class="h" cx="${x}" cy="${y}" r="13" fill="${t.gold}" opacity=".16" style="animation-delay:-${i}s"/><circle class="s" cx="${x}" cy="${y}" r="${[4, 5, 5.5, 5, 4.5][i]}" fill="${t.gold}" style="animation-delay:${n(0.3 + i * 0.5)}s"/>`).join("");
  const body = `<defs><radialGradient id="g" cx=".8" cy=".45" r=".8"><stop offset="0" stop-color="${t.bg2}"/><stop offset="1" stop-color="${t.bg}"/></radialGradient><linearGradient id="tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.gold}" stop-opacity="0"/><stop offset="1" stop-color="${t.gold}"/></linearGradient><clipPath id="c"><rect width="860" height="310" rx="14"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="860" height="310" fill="url(#g)"/>
${sky(rng, 150, 860, 310, t.star, (x, y) => (x < 510 && y > 85 && y < 270 ? 0.3 : 1))}
<g class="r" fill="none" stroke="${t.line}" stroke-opacity="${t.faint}"><circle cx="${cx}" cy="${cy}" r="60"/><circle cx="${cx}" cy="${cy}" r="120"/><circle cx="${cx}" cy="${cy}" r="180"/><circle cx="${cx}" cy="${cy}" r="192"/><path d="${ticks}${spokes}"/></g>
<g class="motion"><path class="m" d="M330 4L274 28" stroke="url(#tail)" stroke-width="2" stroke-linecap="round"/><path class="m" style="animation-delay:-5s" d="M870 40L814 64" stroke="url(#tail)" stroke-width="2" stroke-linecap="round"/></g>
<g stroke="${t.gold}" stroke-width="1.4" stroke-opacity=".8" fill="none">${lines}</g>${stars}
<text ${serif} x="${delphinus[1][0] + 20}" y="${delphinus[1][1] + 6}" font-size="17" font-style="italic" fill="${t.muted}">Delphinus</text>
<text ${serif} x="44" y="146" font-size="50" letter-spacing="-1" fill="${t.ink}">Yunus Emre Durak</text>
<text ${sans} x="46" y="186" font-size="21" fill="${t.ink}">Software Engineer</text>
<text ${sans} x="46" y="214" font-size="18" fill="${t.muted}">AI engineering and information security</text>
<text ${serif} x="46" y="262" font-size="18" font-style="italic" fill="${t.gold}">Her yunus yeryüzünde değildir.</text>
<rect x=".5" y=".5" width="859" height="309" rx="13.5" fill="none" stroke="${t.line}" stroke-opacity="${t.faint}"/></g>`;
  return svg(860, 310, "Yunus Emre Durak, Software Engineer: AI engineering and information security", css, body);
};

const card = (t, item) => {
  const body = `<defs><clipPath id="c"><rect width="420" height="276" rx="12"/></clipPath><clipPath id="a"><rect width="420" height="160"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="420" height="276" fill="${t.bg}"/><g clip-path="url(#a)" ${sans}>${item.art.body}</g>
<text ${serif} x="20" y="194" font-size="24" fill="${t.ink}">${item.title}</text>
<text ${sans} font-size="15" fill="${t.muted}"><tspan x="20" y="217">${item.text[0]}</tspan><tspan x="20" y="236">${item.text[1]}</tspan></text>
<text ${sans} x="20" y="261" font-size="14" fill="${t.gold}">${item.tech}</text></g>
<rect x=".5" y=".5" width="419" height="275" rx="11.5" fill="none" stroke="${t.line}" stroke-opacity="${t.faint}"/>`;
  return svg(420, 276, `${item.title}: ${item.text.join(" ")}`, item.art.css, body);
};

const groups = [
  { name: "Backend", nodes: [["C#", 58, 88], [".NET", 132, 140], ["PostgreSQL", 214, 84], ["MongoDB", 196, 206], ["REST", 66, 212]], links: [[0, 1], [1, 2], [1, 3], [1, 4]] },
  { name: "Apps", nodes: [["TypeScript", 356, 92], ["React", 442, 146], ["Socket.IO", 520, 84], ["Flutter", 388, 214], ["Dart", 498, 208]], links: [[0, 1], [1, 2], [0, 3], [3, 4]] },
  { name: "AI and security", nodes: [["Python", 634, 86], ["RAG", 716, 132], ["Linux", 800, 86], ["Pentest", 790, 206], ["SIEM", 660, 212]], links: [[0, 1], [1, 2], [2, 3], [3, 4]] }
];

const stack = (t) => {
  const css = `${twinkleCss}.p{stroke-dasharray:.12 1.4;animation:run 6s linear infinite}@keyframes run{from{stroke-dashoffset:.12}to{stroke-dashoffset:-1.4}}
.h{animation:halo 4.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes halo{0%,100%{opacity:.1}50%{opacity:.32}}`;
  const figures = groups.map((g, k) => {
    const paths = g.links.map(([a, b]) => `M${g.nodes[a][1]} ${g.nodes[a][2]}L${g.nodes[b][1]} ${g.nodes[b][2]}`);
    return `<text ${serif} x="${[136, 438, 716][k]}" y="40" text-anchor="middle" font-size="20" font-style="italic" fill="${t.gold}">${g.name}</text>
<g stroke="${t.line}" stroke-opacity=".32" stroke-width="1.2">${paths.map((d) => `<path d="${d}"/>`).join("")}</g>
<g class="motion" stroke="${t.gold}" stroke-width="2" stroke-linecap="round">${paths.map((d, i) => `<path class="p" pathLength="1" d="${d}" style="animation-delay:-${n(i * 1.3 + k * 0.7)}s"/>`).join("")}</g>
${g.nodes.map(([label, x, y], i) => `<circle class="h" cx="${x}" cy="${y}" r="11" fill="${t.gold}" opacity=".15" style="animation-delay:-${i * 0.9}s"/><circle cx="${x}" cy="${y}" r="4.5" fill="${t.gold}"/><text ${sans} x="${x}" y="${y + 27}" text-anchor="middle" font-size="16" fill="${t.ink}" stroke="${t.bg}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${label}</text>`).join("")}`;
  }).join("");
  const body = `<rect x=".5" y=".5" width="859" height="259" rx="13.5" fill="${t.bg}" stroke="${t.line}" stroke-opacity="${t.faint}"/>${sky(random(8), 70, 860, 260, t.star, () => 0.6)}${figures}`;
  return svg(860, 260, groups.map((g) => `${g.name}: ${g.nodes.map(([l]) => l).join(", ")}`).join(". "), css, body);
};

for (const [name, t] of Object.entries(themes)) {
  save(`banner-${name}.svg`, banner(t));
  save(`stack-${name}.svg`, stack(t));
  for (const item of cards) save(`${item.file}-${name}.svg`, card(t, item));
}
