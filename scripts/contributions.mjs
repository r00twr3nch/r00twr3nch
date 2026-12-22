import { writeFileSync } from "node:fs";
import { n, sans, serif, svg, themes } from "./theme.mjs";

const login = process.env.PROFILE_LOGIN ?? "r00twr3nch";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}`;
const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "profile-readme" },
  body: JSON.stringify({ query, variables: { login } }),
  signal: AbortSignal.timeout(20000)
});
if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
const { data, errors } = await response.json();
if (errors || !data?.user) throw new Error(`GitHub API error: ${JSON.stringify(errors)}`);

const { totalContributions, weeks } = data.user.contributionsCollection.contributionCalendar;
const radius = { NONE: 1, FIRST_QUARTILE: 2.4, SECOND_QUARTILE: 3.4, THIRD_QUARTILE: 4.5, FOURTH_QUARTILE: 5.6 };
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const step = 15;
const left = 32;
const top = 68;

const days = weeks.flatMap((week, w) => week.contributionDays.map((d) => ({ ...d, x: left + w * step, y: top + d.weekday * step })));
const peaks = Object.values(Object.groupBy(days, (d) => d.date.slice(0, 7)))
  .map((list) => list.reduce((best, d) => (d.contributionCount > best.contributionCount ? d : best)))
  .filter((d) => d.contributionCount > 0);

let last = -4;
const labels = weeks.flatMap((week, w) => {
  const first = week.contributionDays.find((d) => d.date.endsWith("-01"));
  if (!first || w - last < 3) return [];
  last = w;
  return `<text x="${left + w * step - 4}" y="190">${months[Number(first.date.slice(5, 7)) - 1]}</text>`;
}).join("");

const css = `.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{50%{opacity:.65}}.l{stroke-dasharray:1;animation:draw 5s ease-in-out both}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`;
const label = `${totalContributions.toLocaleString("en-US")} contributions in the last year`;

for (const [name, t] of Object.entries(themes)) {
  const stars = days.map((d, i) => {
    if (d.contributionLevel === "NONE") return `<circle cx="${d.x}" cy="${d.y}" r="1" fill="${t.star}" opacity="${t.empty * 2}"/>`;
    const twinkle = i % 3 === 0 ? ` class="tw" style="animation-delay:-${n((i * 0.37) % 5)}s"` : "";
    return `<circle cx="${d.x}" cy="${d.y}" r="${radius[d.contributionLevel]}" fill="${t.gold}"${twinkle}/>`;
  }).join("");
  const line = peaks.length > 1 ? `<path class="l" pathLength="1" d="M${peaks.map((d) => `${d.x} ${d.y}`).join("L")}" fill="none" stroke="${t.gold}" stroke-opacity=".5" stroke-width="1.2"/>` : "";
  const body = `<rect x=".5" y=".5" width="859" height="207" rx="13.5" fill="${t.bg}" stroke="${t.line}" stroke-opacity="${t.faint}"/>
<text ${serif} x="28" y="40" font-size="20" font-style="italic" fill="${t.ink}">${label}</text>${line}${stars}<g ${sans} font-size="13" fill="${t.muted}">${labels}</g>`;
  writeFileSync(new URL(`../assets/contributions-${name}.svg`, import.meta.url), svg(860, 208, label, css, body));
}
