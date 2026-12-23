import { writeFileSync } from "node:fs";
import { cream, Layer, measure, nightSky, page, random, shade, W } from "./pixel.mjs";

const login = process.env.PROFILE_LOGIN ?? "r00twr3nch";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");
const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "profile-readme" },
  body: JSON.stringify({ query: "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{weekday contributionLevel}}}}}}", variables: { login } }),
  signal: AbortSignal.timeout(20000)
});
if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
const { data, errors } = await response.json();
if (errors || !data?.user) throw new Error(`GitHub API error: ${JSON.stringify(errors)}`);
const { totalContributions, weeks } = data.user.contributionsCollection.contributionCalendar;

const H = 84;
const water = 64;
const left = 5;
const top = 23;
const total = 16;
const swim = 9;
const fps = 14;
const percent = (seconds) => `${((seconds / total) * 100).toFixed(2)}%`;

const back = nightSky(new Layer(), W, water, (y) => (y < 56 ? 1 : 1 + (y - 55) / 2), 9, 0);
const rng = random(4);
for (let i = 0; i < 50; i++) back.set(rng() * W, rng() * 18, "#2b3d68");
const label = `${totalContributions.toLocaleString("en-US")} CONTRIBUTIONS IN THE LAST YEAR`;
back.text(label, Math.round((W - measure(label)) / 2), 7, cream);
back.rect(0, water, W, H - water, (x, y) => shade(["#4b7390", "#28507a", "#1b3a66", "#132a50", "#0e1c3c"], (y - water) / 4.4, x, y));

const waves = (seed, color, rows) => {
  const l = new Layer();
  const r = random(seed);
  for (const y of rows) for (let x = 0; x < W + 16; x += 7 + Math.floor(r() * 12)) l.rect(x - 8, y, 2 + Math.floor(r() * 5), 1, color);
  return l.svg();
};

const x0 = -26;
const x1 = W + 6;
const leaps = 5;
const position = (t) => {
  const x = x0 + (x1 - x0) * t;
  const phase = (t * leaps) % 1;
  const air = Math.sin(phase * Math.PI);
  return { x, y: water + 8 - air * 52, slope: -Math.cos(phase * Math.PI), phase };
};

const levels = { FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
let columns = "";
let css = "";
const empty = new Layer();
weeks.forEach((week, w) => {
  const cx = left + w * 4;
  const lit = new Layer();
  for (const day of week.contributionDays) {
    const y = top + day.weekday * 5;
    const level = levels[day.contributionLevel] ?? 0;
    empty.set(cx, y, level ? "#7f97b4" : "#2f4470");
    if (!level) continue;
    const arm = [null, "#7d92a8", "#d99a55", "#ffc56e", "#ffe2a0"][level];
    lit.set(cx - 1, y, arm).set(cx + 1, y, arm).set(cx, y - 1, arm).set(cx, y + 1, arm);
    if (level > 2) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lit.set(cx + dx, y + dy, level > 3 ? "#ffc56e" : "#a8743f");
    lit.set(cx, y, level > 1 ? "#ffffff" : cream);
  }
  if (!lit.cells.size) return;
  const at = ((cx - 10 - x0) / (x1 - x0)) * swim;
  css += `.c${w}{animation:c${w} ${total}s step-end infinite}@keyframes c${w}{0%{opacity:0}${percent(at)}{opacity:1}${percent(at + 0.15)}{opacity:.4}${percent(at + 0.3)}{opacity:1}${percent(total - 0.5)}{opacity:.5}${percent(total - 0.25)}{opacity:.15}}`;
  columns += `<g class="c${w}">${lit.svg()}</g>`;
});

const body = [
  "...........DD...........",
  "..........DDD...........",
  "......HHHHHHHHHHH.......",
  "....DDDDDDDDDDDDDHH.....",
  "T..DDDDDDDDDDDDDDEDDH...",
  "TTDDDDDDLLLLLLLLLDDDDDDD",
  "TTDDDLLLLLLLLLLLLLLLLLL.",
  "T...DDLLLLDDLLLLLL......",
  "..........DDD...........",
  ".........DD............."
];
const colors = { D: "#5f9cc4", H: "#a5d5e8", L: "#f1f6ee", T: "#4a82ad", E: "#0a0f26" };
const slopes = [-0.75, -0.4, 0, 0.4, 0.75];
const poses = slopes.map((slope) => new Layer().map(body, 0, 0, colors, (i) => Math.round((i - 12) * slope + ((i - 12) ** 2) * 0.022)));
const steps = Array.from({ length: swim * fps + 1 }, (_, i) => i / (swim * fps));
css += `.dv{animation:dv ${total}s step-end infinite}@keyframes dv{${steps.map((t) => { const p = position(t); return `${percent(t * swim)}{transform:translate(${Math.round(p.x)}px,${Math.round(p.y) - 5}px)}`; }).join("")}100%{transform:translate(${x1}px,90px)}}`;
const poseAt = steps.map((t) => { const s = position(t).slope; return s < -0.7 ? 0 : s < -0.25 ? 1 : s < 0.25 ? 2 : s < 0.7 ? 3 : 4; });
poses.forEach((_, k) => {
  const marks = poseAt.flatMap((pose, i) => (i === 0 || (pose === k) !== (poseAt[i - 1] === k) ? `${percent(steps[i] * swim)}{opacity:${pose === k ? 1 : 0}}` : []));
  css += `.p${k}{animation:p${k} ${total}s step-end infinite}@keyframes p${k}{${marks.join("")}}`;
});
const dolphin = `<g class="dv motion">${poses.map((p, k) => `<g class="p${k}">${p.svg()}</g>`).join("")}</g>`;

let splashes = "";
const crossing = Math.asin(8 / 52) / Math.PI;
for (let i = 0; i < leaps; i++) for (const [k, phase] of [[0, crossing], [1, 1 - crossing]]) {
  const t = (i + phase) / leaps;
  const x = Math.round(position(t).x) + (k ? 18 : 14);
  const at = t * swim;
  [[[0, -2], [-2, -1], [2, -1], [-1, -3], [1, -4]], [[-4, -3], [4, -3], [-2, -6], [2, -7], [0, -4]], [[-6, -1], [6, -1], [-4, -4], [4, -4]]].forEach((dots, f) => {
    const l = new Layer();
    dots.forEach(([dx, dy]) => l.set(x + dx, water + dy, f === 2 ? "#a5d5e8" : "#ffffff"));
    l.rect(x - 3 - f * 2, water, 6 + f * 4, 1, "#dff1f5");
    const name = `s${i}${k}${f}`;
    css += `.${name}{opacity:0;animation:${name} ${total}s step-end infinite}@keyframes ${name}{0%{opacity:0}${percent(at + f * 0.14)}{opacity:1}${percent(at + f * 0.14 + 0.14)}{opacity:0}}`;
    splashes += `<g class="${name}">${l.svg()}</g>`;
  });
}
css += `.wa{animation:wa 4s step-end infinite}@keyframes wa{0%{transform:translateX(0)}25%{transform:translateX(1px)}50%{transform:translateX(2px)}75%{transform:translateX(1px)}}.wb{animation:wa 5s step-end -2s infinite reverse}`;

const sea = new Layer().rect(0, water + 6, W, H - water - 6, (x, y) => shade(["#28507a", "#1b3a66", "#132a50", "#0e1c3c"], (y - water - 2) / 4.6, x, y));
writeFileSync(new URL("../assets/activity.svg", import.meta.url), page(W, H, `${totalContributions} contributions in the last year. A pixel dolphin leaps across the sky and lights up a star for every active day.`, css, `${back.svg()}${empty.svg()}${columns}${dolphin}<g>${sea.svg()}</g><g class="wa">${waves(3, "#7fa9bd", [water, water + 3])}</g><g class="wb">${waves(6, "#3b6a93", [water + 7, water + 11, water + 15])}</g>${splashes}`));
