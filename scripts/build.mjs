import { writeFileSync } from "node:fs";
import { loadFont } from "./font.mjs";

const [display, text] = process.argv.slice(2);
if (!display || !text) throw new Error("Usage: node scripts/build.mjs <DelaGothicOne.ttf> <Onest-SemiBold.ttf>");
const D = loadFont(display);
const T = loadFont(text);

const navy = "#161a4a";
const red = "#d92b1c";
const fit = (s, width) => (100 * width) / D.line(s, 0, 0, 100).end;
const hang = (delay) => `.hang{animation:hang .9s cubic-bezier(.2,.7,.2,1) ${delay}s both}@keyframes hang{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}`;
const still = `@media (prefers-reduced-motion:reduce){*{animation:none!important}.drop{display:none}}`;
const save = (name, width, height, label, css, body) =>
  writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}"><style>${css}${still}</style>${body}</svg>\n`);

const size = fit("YUNUS EMRE", 780);
save("name", 860, 296, "Yunus Emre Durak, software engineer. AI, backend, security.", hang(0), `<rect width="860" height="296" fill="#8fb5ad"/>
<g class="hang"><rect x="16" y="16" width="828" height="264" fill="#fff"/>
<path d="M430 16V280" stroke="${navy}" stroke-opacity=".1"/><path d="M16 148H844" stroke="${navy}" stroke-opacity=".08"/>
${D.path("YUNUS EMRE", 38, 128, size, navy)}${D.path("DURAK", 38, 244, size, red)}
${T.path("Software engineer", 480, 206, 32, navy)}${T.path("AI, backend, security", 480, 243, 27, navy)}</g>`);

const ricochet = {
  css: `.ball{animation:ball 8s linear 2s infinite}@keyframes ball{0%,50%{transform:translate(0,0);opacity:1}53%{transform:translate(0,0);opacity:0}54%{transform:translate(-20px,104px);opacity:0}58%{transform:translate(-20px,104px);opacity:1}74%{transform:translate(76px,46px)}87%,100%{transform:translate(0,0);opacity:1}}
.trail{stroke-dasharray:1 2;animation:trail 8s linear 2s infinite}@keyframes trail{0%,50%{stroke-dashoffset:0;opacity:1}53%{stroke-dashoffset:0;opacity:0}54%,58%{stroke-dashoffset:1;opacity:0}58.1%{opacity:1}74%{stroke-dashoffset:.443}87%,100%{stroke-dashoffset:0;opacity:1}}
.wall{animation:wall 8s linear 2s infinite}@keyframes wall{0%,50%{stroke:#2fe6f5}54%,74%{stroke:#4b3f9e}75%,100%{stroke:#2fe6f5}}
.cube{transform-box:fill-box;transform-origin:center;animation:cube 8s ease-out 2s infinite}@keyframes cube{0%,86%{transform:scale(1)}89%{transform:scale(1.35)}94%,100%{transform:scale(1)}}`,
  art: `<g fill="none" stroke="#2fe6f5" stroke-linecap="round" stroke-linejoin="round"><path class="trail" pathLength="1" stroke-width="14" d="M42 166L138 108L62 62"/><path class="wall" stroke-width="22" d="M166 50V172"/></g><g transform="rotate(20 32 36)"><rect class="cube" x="18" y="22" width="28" height="28" fill="#ffc21a"/></g><circle class="ball" cx="62" cy="62" r="17" fill="#ff2ba6"/>`
};

const buzdoku = {
  css: `.melt{transform-box:fill-box;transform-origin:50% 0;animation:melt 5s ease-in-out 1.6s infinite}@keyframes melt{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.6)}}
.drop{animation:drop 5s cubic-bezier(.5,0,.9,.6) 1.6s infinite both}@keyframes drop{0%,2%{transform:translateY(-14px);opacity:0}4%{transform:translateY(-6px);opacity:1}18%{transform:translateY(34px);opacity:1}19%,100%{transform:translateY(34px);opacity:0}}`,
  art: `<g transform="translate(20 4) scale(.8)"><path d="M38 28h129v106h-129z" fill="#fff"/><path class="melt" d="M38 133h129v7q0 26-14 26t-14-18q-4-10-10 0v28q0 14-12 14t-12-14v-24q-6-10-12 0t-14 10-12-10q-8-10-14 6t-14 0z" fill="#fff"/>${D.path("9", 102.5, 126, 118, "#1f5f94", 0, 0.5)}</g><circle class="drop" cx="113.6" cy="156" r="6" fill="#fff"/>`
};

const heads = [[46, 72], [102, 72], [158, 72], [46, 132], [158, 132]];
const sinyal = {
  css: `.ring{animation:ring 9s step-end 2s infinite}@keyframes ring{0%{transform:translate(0,0)}50%{transform:translate(-56px,-60px)}58%{transform:translate(56px,-60px)}66%{transform:translate(-56px,0)}74%{transform:translate(0,-60px)}82%{transform:translate(56px,0)}90%,100%{transform:translate(0,0)}}
.spy{animation:spy 9s step-end 2s infinite}@keyframes spy{0%{fill:${red}}50%{fill:${navy}}91%,100%{fill:${red}}}`,
  art: `<g fill="${navy}">${heads.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20"/>`).join("")}</g><circle class="spy" cx="102" cy="132" r="20" fill="${red}"/><circle class="ring" cx="102" cy="132" r="26.5" fill="none" stroke="${red}" stroke-width="5"/>`
};

const kiraathane = {
  css: `.spoon{transform-origin:102px 104px;animation:spoon 6s ease-in-out 2s infinite}@keyframes spoon{0%,50%,100%{transform:rotate(0)}58%,74%{transform:rotate(-24deg)}66%,82%{transform:rotate(16deg)}}`,
  art: `<circle cx="102" cy="104" r="80" fill="#fff3dc"/><circle cx="102" cy="104" r="68" fill="none" stroke="${red}" stroke-width="7"/><rect x="42" y="58" width="19" height="19" fill="#fff" stroke="#0b6b4f" stroke-width="2" transform="rotate(-18 51 67)"/><circle cx="102" cy="104" r="42" fill="#a52f16" stroke="#fff" stroke-width="5"/><path class="spoon" d="M110 112L170 172" stroke="#c9ccd6" stroke-width="8" stroke-linecap="round"/>`
};

const posters = [
  ["ricochet-ink", "Ricochet Ink", "RICOCHET", "INK", "#19124f", "#fff", ricochet],
  ["buzdoku", "Buzdoku", "BUZ", "DOKU", "#86d2f2", navy, buzdoku],
  ["sinyal", "Sinyal", "SİNYAL", "", "#ffc21a", navy, sinyal],
  ["kiraathane-tactics", "Kıraathane Tactics", "KIRAATHANE", "TACTICS", "#0b6b4f", "#fff3dc", kiraathane]
];

posters.forEach(([file, label, first, second, ground, ink, { css, art }], i) => {
  const a = Math.min(fit(first, 177), 60);
  const b = second ? Math.min(fit(second, 177), 60) : 0;
  const base = 278;
  save(file, 205, 292, label, hang(0.3 + i * 0.12) + css, `<g class="hang"><rect width="205" height="292" fill="${ground}"/>${art}${D.path(first, 14, second ? base - b * 0.86 - 8 : base, a, ink)}${second ? D.path(second, 14, base, b, ink) : ""}</g>`);
});
