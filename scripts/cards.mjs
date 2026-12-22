import { n } from "./theme.mjs";

const ricochet = () => {
  const p = [[50, 132], [130, 28], [210, 132], [290, 28], [370, 132]];
  const at = [10, 25, 40, 55, 70];
  const wall = (x, y, i) => `<rect class="w w${i}" x="${x - 30}" y="${y}" width="60" height="7" rx="3.5"/>`;
  const cube = (i) => {
    const x = (p[i][0] + p[i + 1][0]) / 2;
    const y = (p[i][1] + p[i + 1][1]) / 2;
    return `<g transform="translate(${x} ${y})"><rect class="c c${i}" x="-9" y="-9" width="18" height="18" rx="3"/><circle class="b b${i}" r="12"/></g>`;
  };
  const move = p.map(([x, y], i) => `${at[i]}%{transform:translate(${x}px,${y}px)}`).join("");
  const css = `.ball{animation:move 7s linear infinite}@keyframes move{0%{transform:translate(50px,132px)}${move}100%{transform:translate(370px,132px)}}
.fade{animation:fade 7s linear infinite}@keyframes fade{0%{opacity:0}4%,70%{opacity:1}76%,100%{opacity:0}}
.trail{stroke-dasharray:1;animation:trail 7s linear infinite}@keyframes trail{0%,10%{stroke-dashoffset:1;opacity:.75}70%{stroke-dashoffset:0;opacity:.75}90%,100%{stroke-dashoffset:0;opacity:0}}
.w{fill:#00f0ff}.c{fill:#00f0ff;transform-box:fill-box;transform-origin:center}.b{fill:none;stroke:#00f0ff;stroke-width:2;opacity:0;transform-box:fill-box;transform-origin:center}
${[1, 2, 3].map((i) => `.w${i}{animation:w${i} 7s linear infinite}@keyframes w${i}{0%,${at[i] - 0.5}%{fill:#3a3358}${at[i]}%{fill:#fff}${at[i] + 4}%,94%{fill:#00f0ff}100%{fill:#3a3358}}
.c${i}{animation:c${i} 7s linear infinite}@keyframes c${i}{0%,${at[i] + 6}%{transform:scale(1);opacity:1}${at[i] + 10}%,95%{transform:scale(0);opacity:0}100%{transform:scale(1);opacity:1}}
.b${i}{animation:b${i} 7s linear infinite}@keyframes b${i}{0%,${at[i] + 6.5}%{transform:scale(.4);opacity:0}${at[i] + 7.5}%{opacity:1}${at[i] + 15}%,100%{transform:scale(2.2);opacity:0}}`).join("")}`;
  const body = `<rect width="420" height="160" fill="#07050f"/>
<g stroke="#3a3358" stroke-opacity=".28">${Array.from({ length: 13 }, (_, i) => `<path d="M${30 * (i + 1)} 0V160"/>`).join("")}${[32, 64, 96, 128].map((y) => `<path d="M0 ${y}H420"/>`).join("")}</g>
<polyline class="trail" pathLength="1" points="${p.map((q) => q.join(",")).join(" ")}" fill="none" stroke="#00f0ff" stroke-width="2.5" stroke-linejoin="round" opacity=".75"/>
${wall(130, 13, 1)}${wall(210, 140, 2)}${wall(290, 13, 3)}${cube(1)}${cube(2)}${cube(3)}
<g class="ball motion"><g class="fade"><circle r="15" fill="#00f0ff" opacity=".2"/><circle r="8" fill="#e9feff"/></g></g>`;
  return { css, body };
};

const buzdoku = () => {
  const size = 34;
  const left = 57;
  const top = 29;
  const rows = ["5.4.7.9.2", "672195348", "19.3.25.7"];
  const filled = { 1: [14, 100], 4: [28, 100], 7: [46, 100] };
  let cells = "";
  let css = "";
  rows.forEach((row, r) => [...row].forEach((digit, c) => {
    const x = left + c * size;
    const y = top + r * size;
    cells += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#10283c" stroke="#2c5672"/>`;
    if (digit === ".") return;
    const text = (cls, d = digit, fill = "#a9cfe4") => `<text class="${cls}" x="${x + size / 2}" y="${y + 24}" text-anchor="middle" font-size="19" font-weight="600" fill="${fill}">${d}</text>`;
    if (r === 1 && filled[c]) {
      const s = filled[c][0];
      cells += `<rect class="i i${c}" x="${x + 2}" y="${y + 2}" width="${size - 4}" height="${size - 4}" rx="3" fill="#8fdcff"/>${text(`d${c}`, digit, "#06283d")}`;
      css += `.i{transform-box:fill-box;transform-origin:50% 100%}.i${c}{animation:i${c} 8s linear infinite}@keyframes i${c}{0%,${s}%{transform:scaleY(0)}${s + 2}%{transform:scaleY(1)}46%{transform:scaleY(${n(1 - (46 - s) / 60)})}50%,94%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.d${c}{animation:d${c} 8s linear infinite}@keyframes d${c}{0%,${s}%{opacity:0}${s + 2}%,94%{opacity:1}100%{opacity:0}}`;
    } else cells += text("g");
  }));
  css += `.frost{animation:frost 8s ease-out infinite}@keyframes frost{0%,48%{opacity:0}52%,92%{opacity:1}100%{opacity:0}}
.gleam{opacity:0;animation:gleam 8s ease-out infinite}@keyframes gleam{0%,50%{transform:translateX(0);opacity:0}52%{opacity:.7}66%{transform:translateX(280px);opacity:.7}67%,100%{transform:translateX(280px);opacity:0}}
.flake{animation:flake 9s linear infinite}@keyframes flake{from{transform:translateY(-20px)}to{transform:translateY(180px)}}`;
  const y = top + size;
  const flakes = Array.from({ length: 14 }, (_, i) => `<circle class="flake" cx="${(i * 97) % 420}" cy="0" r="${1 + (i % 3) * 0.6}" fill="#cfefff" opacity=".45" style="animation-delay:-${n(i * 0.67)}s"/>`).join("");
  const body = `<defs><clipPath id="row"><rect x="${left}" y="${y}" width="${size * 9}" height="${size}"/></clipPath></defs>
<rect width="420" height="160" fill="#081a29"/><g class="motion">${flakes}</g>${cells}
<g stroke="#6fb4d6" stroke-width="2" fill="none"><rect x="${left}" y="${top}" width="${size * 9}" height="${size * 3}"/><path d="M${left + size * 3} ${top}v${size * 3}M${left + size * 6} ${top}v${size * 3}"/></g>
<rect class="frost" x="${left}" y="${y}" width="${size * 9}" height="${size}" fill="#8fdcff" fill-opacity=".22" stroke="#d8f5ff" stroke-width="2.5"/>
<g clip-path="url(#row)"><path class="gleam" d="M${left - 24} ${y + size}l18 ${-size}h14l-18 ${size}z" fill="#fff"/></g>`;
  return { css, body };
};

const sinyal = () => {
  const people = [[70, 98], [140, 98], [210, 98], [280, 98], [350, 98]];
  const says = [0, 2, 4, 1, 3];
  const secret = 3;
  let css = `.bub{transform-box:fill-box;transform-origin:50% 100%}.ring{transform-box:fill-box;transform-origin:center;animation:ring 8s ease-out infinite}
@keyframes ring{0%,62%{transform:scale(1);opacity:0}64%{opacity:.9}80%,100%{transform:scale(2.7);opacity:0}}
.scan{animation:scan 8s cubic-bezier(.6,0,.3,1) infinite}@keyframes scan{0%,8%{transform:translateX(0);opacity:0}10%{opacity:1;transform:translateX(0)}14%{transform:translateX(0)}20%,26%{transform:translateX(140px)}32%,38%{transform:translateX(280px)}44%,50%{transform:translateX(70px)}58%,92%{transform:translateX(210px);opacity:1}100%{transform:translateX(210px);opacity:0}}
.found{animation:found 8s linear infinite}@keyframes found{0%,60%{fill:#6c8cff}63%,94%{fill:#ff6b9d}100%{fill:#6c8cff}}`;
  const bubbles = people.map(([x], i) => {
    const s = 4 + says.indexOf(i) * 10;
    css += `.u${i}{animation:u${i} 8s ease-out infinite}@keyframes u${i}{0%,${s}%{transform:scale(0)}${s + 3}%,${s + 32}%{transform:scale(1)}${s + 35}%,100%{transform:scale(0)}}`;
    return `<g class="bub u${i}"><path d="M${x - 22} 30h44a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-16l-6 8-6-8h-16a8 8 0 0 1-8-8v-14a8 8 0 0 1 8-8z" fill="#232b52"/><path d="M${x - 18} 41h${28 + (i % 3) * 4}M${x - 18} 50h${16 + (i % 2) * 10}" stroke="#aebcff" stroke-width="3" stroke-linecap="round"/></g>`;
  }).join("");
  const folk = people.map(([x, y], i) => {
    const cls = i === secret ? ` class="found"` : "";
    return `<g fill="${i === secret ? "#ff6b9d" : "#6c8cff"}"${cls}><circle cx="${x}" cy="${y}" r="11"/><path d="M${x - 19} ${y + 36}a19 21 0 0 1 38 0z"/></g>`;
  }).join("");
  const [sx, sy] = people[secret];
  const rings = [0, 0.5, 1].map((d) => `<circle class="ring" cx="${sx}" cy="${sy}" r="16" fill="none" stroke="#ff6b9d" stroke-width="1.5" opacity="0" style="animation-delay:${d}s"/>`).join("");
  const body = `<rect width="420" height="160" fill="#0e1126"/><path d="M30 134H390" stroke="#2f3866" stroke-width="2" stroke-linecap="round"/>${rings}${bubbles}${folk}
<g class="motion"><g class="scan"><path d="M44 88v-10h10M96 88v-10h-10M44 128v10h10M96 128v10h-10" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
  return { css, body };
};

const kiraathane = () => {
  const size = 26;
  const left = 62;
  const top = 15;
  const plays = [[2, 2, 0], [1, 2, 1], [2, 1, 0], [3, 1, 1], [2, 3, 0], [1, 3, 1], [3, 3, 0], [2, 4, 1], [2, 0, 0], [0, 2, 1]];
  let css = `.t{transform-box:fill-box;transform-origin:center}.steam{stroke-dasharray:14 40;animation:steam 4s linear infinite}@keyframes steam{from{stroke-dashoffset:0}to{stroke-dashoffset:-54}}
.spoon{animation:spoon 3s ease-in-out infinite;transform-origin:322px 112px}@keyframes spoon{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}`;
  let board = "";
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) board += `<rect x="${left + c * size + 1}" y="${top + r * size + 1}" width="${size - 2}" height="${size - 2}" rx="3" fill="${(r + c) % 2 ? "#23594a" : "#1c4c3f"}"/>`;
  const tiles = plays.map(([c, r, side], i) => {
    const s = 5 + i * 7;
    css += `.t${i}{animation:t${i} 10s ease-out infinite}@keyframes t${i}{0%,${s}%{transform:scale(1.7);opacity:0}${s + 2.5}%,93%{transform:scale(1);opacity:1}98%,100%{transform:scale(1);opacity:0}}`;
    const x = left + c * size + size / 2;
    const y = top + r * size + size / 2;
    const mark = side ? `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#fff3dc" stroke-width="2"/>` : `<path d="M${x} ${y - 5}l5 5-5 5-5-5z" fill="#8a3518"/>`;
    return `<g class="t t${i}"><rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="4" fill="${side ? "#b8431f" : "#f3e3c3"}"/>${mark}</g>`;
  }).join("");
  const body = `<rect width="420" height="160" fill="#3a2013"/><g stroke="#4a2b1a" stroke-width="2" fill="none"><path d="M0 34q120-10 220 2t200-6M0 78q90 10 210 0t210 6M0 122q140-8 240 4t180-6"/></g>
<rect x="${left - 7}" y="${top - 7}" width="${size * 5 + 14}" height="${size * 5 + 14}" rx="8" fill="#123329"/>${board}${tiles}
<ellipse cx="312" cy="132" rx="50" ry="12" fill="#e9dcc4"/><ellipse cx="312" cy="129" rx="38" ry="8" fill="#b8431f"/><ellipse cx="312" cy="128" rx="30" ry="6" fill="#e9dcc4"/>
<path d="M294 72q3 16-1 26-5 16 6 28 13 6 26 0 11-12 6-28-4-10-1-26z" fill="#a8331a"/><path d="M291 60q6 22 1 36-6 18 6 31 14 7 28 0 12-13 6-31-5-14 1-36" fill="none" stroke="#f7ead6" stroke-opacity=".75" stroke-width="2"/><ellipse cx="312" cy="72" rx="18" ry="4" fill="#d2552c"/><ellipse cx="312" cy="60" rx="21" ry="4.5" fill="none" stroke="#f7ead6" stroke-opacity=".75" stroke-width="2"/>
<path class="spoon" d="M322 112L334 44" stroke="#d9d2c4" stroke-width="2.5" stroke-linecap="round"/>
<g fill="none" stroke="#fff3dc" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"><path class="steam" d="M303 54q-8-10 0-20t0-20"/><path class="steam" style="animation-delay:-1.8s" d="M317 54q-8-10 0-20t0-20"/></g>`;
  return { css, body };
};

export const cards = [
  { file: "ricochet-ink", title: "Ricochet Ink", text: ["A neon physics puzzle. Every wall the ball", "touches takes its colour."], tech: "Flutter, no game engine", art: ricochet() },
  { file: "buzdoku", title: "Buzdoku", text: ["Sudoku on ice. Close the row before", "your digits melt."], tech: "HTML, single file", art: buzdoku() },
  { file: "sinyal", title: "Sinyal", text: ["A real-time party game. One player has a", "secret task; the rest try to spot them."], tech: "TypeScript, React, Socket.IO", art: sinyal() },
  { file: "kiraathane-tactics", title: "Kıraathane Tactics", text: ["Turn-based tile tactics on a 5×5", "coffeehouse table."], tech: "C#, .NET 10, EF Core", art: kiraathane() }
];
