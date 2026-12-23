import { writeFileSync } from "node:fs";
import { Layer } from "./pixel.mjs";

const login = process.env.PROFILE_LOGIN ?? "r00twr3nch";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");
const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "profile-readme" },
  body: JSON.stringify({ query: "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions months{name totalWeeks} weeks{contributionDays{weekday contributionLevel}}}}}}", variables: { login } }),
  signal: AbortSignal.timeout(20000)
});
if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
const { data, errors } = await response.json();
if (errors || !data?.user) throw new Error(`GitHub API error: ${JSON.stringify(errors)}`);
const { totalContributions, months, weeks } = data.user.contributionsCollection.contributionCalendar;

const themes = {
  light: { text: "#1f2328", muted: "#59636e", border: "#d1d9e0", cells: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"], edge: "#1f2328", edgeOpacity: 0.05, outline: "#23496a" },
  dark: { text: "#f0f6fc", muted: "#9198a1", border: "#3d444d", cells: ["#151b23", "#033a16", "#196c2e", "#2ea043", "#56d364"], edge: "#ffffff", edgeOpacity: 0.05 }
};
const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const W = 846;
const H = 226;
const pitch = 15;
const size = 12;
const left = 42;
const top = 80;
const bottom = top + 7 * pitch;
const total = 15;
const swim = 8;
const leaps = 5;
const x0 = -40;
const x1 = W + 40;
const n = (value) => Number(value.toFixed(2));
const percent = (seconds) => `${n((seconds / total) * 100)}%`;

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
const poses = slopes.map((slope) => new Layer().map(body, -12, -5, colors, (i) => Math.round((i - 12) * slope + (i - 12) ** 2 * 0.022)));
const outlined = (pose, color) => {
  if (!color) return pose;
  const l = new Layer();
  for (const key of pose.cells.keys()) {
    const y = Math.round(key / 1000);
    const x = key - y * 1000;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) l.set(x + dx, y + dy, color);
  }
  pose.cells.forEach((value, key) => l.cells.set(key, value));
  return l;
};
const position = (t) => {
  const phase = (t * leaps) % 1;
  return { x: x0 + (x1 - x0) * t, y: bottom + 34 - Math.sin(phase * Math.PI) * 142, slope: -Math.cos(phase * Math.PI) };
};

const count = leaps * 24;
const steps = Array.from({ length: count + 1 }, (_, i) => i / count);
const poseAt = steps.map((t) => { const { slope } = position(Math.min(t, 0.9999)); return slope < -0.8 ? 0 : slope < -0.3 ? 1 : slope < 0.3 ? 2 : slope < 0.8 ? 3 : 4; });
let css = `text{font-family:"Mona Sans VF",-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}
.dolphin{animation:swim ${total}s linear infinite}@keyframes swim{${steps.map((t) => { const p = position(Math.min(t, 0.9999)); return `${percent(t * swim)}{transform:translate(${n(p.x)}px,${n(p.y)}px)}`; }).join("")}100%{transform:translate(${x1}px,${bottom + 60}px)}}
.lit{animation:lit ${total}s linear infinite backwards}@keyframes lit{0%{opacity:0}1.2%,93%{opacity:1}96%,100%{opacity:0}}
.wave{animation:wave ${total}s ease-in-out infinite backwards}@keyframes wave{0%{transform:translateY(0)}1.3%{transform:translateY(-7px)}3.2%{transform:translateY(3px)}5%{transform:translateY(-1px)}6.5%,100%{transform:translateY(0)}}
.drop{opacity:0;animation:drop ${total}s linear infinite}@keyframes drop{0%{transform:translate(0,0);opacity:1;animation-timing-function:cubic-bezier(.2,.7,.4,1)}2.2%{transform:translate(calc(var(--x)*.55),var(--y));opacity:1;animation-timing-function:cubic-bezier(.6,0,.8,.3)}4.6%{transform:translate(var(--x),6px);opacity:1}4.7%,100%{transform:translate(var(--x),6px);opacity:0}}`;
poses.forEach((_, k) => {
  const marks = poseAt.flatMap((pose, i) => (i === 0 || (pose === k) !== (poseAt[i - 1] === k) ? `${percent(steps[i] * swim)}{opacity:${pose === k ? 1 : 0}}` : []));
  css += `.p${k}{animation:p${k} ${total}s step-end infinite}@keyframes p${k}{${marks.join("")}}`;
});
css += "@media (prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}}";

const arrival = (x) => n(((x - x0) / (x1 - x0)) * swim);
const crossing = Math.asin(34 / 142) / Math.PI;
const label = `${totalContributions.toLocaleString("en-US")} contributions in the last year`;

for (const [name, t] of Object.entries(themes)) {
  const cell = (x, y, level) => `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.4" fill="${t.cells[level]}"/><rect x="${x + 0.5}" y="${y + 0.5}" width="${size - 1}" height="${size - 1}" rx="2" fill="none" stroke="${t.edge}" stroke-opacity="${t.edgeOpacity}"/>`;
  const grid = weeks.map((week, w) => {
    const x = left + w * pitch;
    const empty = week.contributionDays.map((d) => cell(x, top + d.weekday * pitch, 0)).join("");
    const lit = week.contributionDays.filter((d) => levels[d.contributionLevel]).map((d) => cell(x, top + d.weekday * pitch, levels[d.contributionLevel])).join("");
    const delay = arrival(x + size / 2);
    return `<g class="wave" style="animation-delay:${delay}s">${empty}${lit && `<g class="lit" style="animation-delay:${delay}s">${lit}</g>`}</g>`;
  }).join("");
  let column = 0;
  const monthLabels = months.map((m) => {
    const x = left + column * pitch;
    column += m.totalWeeks;
    return m.totalWeeks > 1 ? `<text x="${x}" y="${top - 9}">${m.name.slice(0, 3)}</text>` : "";
  }).join("");
  let drops = "";
  for (let i = 0; i < leaps; i++) for (const [side, phase] of [[1, crossing], [-1, 1 - crossing]]) {
    const at = (i + phase) / leaps;
    const x = position(at).x + side * 8;
    for (let k = 0; k < 7; k++) drops += `<rect class="drop" x="${n(x + (k - 3) * 3)}" y="${bottom - 6}" width="${k % 2 ? 4 : 6}" height="${k % 2 ? 4 : 6}" rx="1.2" fill="${t.cells[1 + ((k + i) % 4)]}" style="--x:${(k - 3) * 13}px;--y:-${22 + ((k * 7) % 5) * 7}px;animation-delay:${n(at * swim)}s"/>`;
  }
  const legend = t.cells.map((_, i) => cell(W - 122 + i * pitch, bottom + 12, i)).join("");
  writeFileSync(new URL(`../assets/activity-${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}. A pixel dolphin leaps through the calendar and colours in every active day."><style>${css}</style>
<defs><clipPath id="water"><path d="M1 0H${W - 1}V${bottom}H1z"/></clipPath></defs>
<text x="0" y="17" font-size="16" fill="${t.text}">${label}</text>
<rect x=".5" y="32.5" width="${W - 1}" height="${H - 33}" rx="6" fill="none" stroke="${t.border}"/>
<g font-size="12" fill="${t.text}">${monthLabels}${[["Mon", 1], ["Wed", 3], ["Fri", 5]].map(([day, row]) => `<text x="10" y="${top + row * pitch + 10}">${day}</text>`).join("")}</g>
<g font-size="12" fill="${t.muted}"><text x="${W - 128}" y="${bottom + 22}" text-anchor="end">Less</text><text x="${W - 42}" y="${bottom + 22}">More</text></g>${legend}
${grid}<g class="motion" clip-path="url(#water)"><g class="dolphin"><g transform="scale(3)" shape-rendering="crispEdges">${poses.map((p, k) => `<g class="p${k}">${outlined(p, t.outline).svg()}</g>`).join("")}</g></g>${drops}</g></svg>\n`);
}
