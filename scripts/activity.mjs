// Render only the daily totals visible to the profile workflow. No repository names or activity details.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const input = JSON.parse(readFileSync(0, "utf8"));
const weeks = input.slice(-26).map((w) => w.contributionDays);
const days = weeks.flat();
const colors = {
	NONE: "#2a2345",
	FIRST_QUARTILE: "#236556",
	SECOND_QUARTILE: "#37aa80",
	THIRD_QUARTILE: "#58de96",
	FOURTH_QUARTILE: "#acffbd",
};
assert.equal(weeks.length, 26);
for (const [i, day] of days.entries()) {
	assert(
		Number.isSafeInteger(day.contributionCount) && day.contributionCount >= 0,
	);
	assert(Object.hasOwn(colors, day.contributionLevel));
	assert.equal(Date.parse(day.date), Date.parse(days[0].date) + 86400000 * i);
}
assert(days.length >= 176 && days.length <= 182);
const activeDays = days.filter((d) => d.contributionCount > 0).length;
const total = days.reduce((n, d) => n + d.contributionCount, 0);
const month = (day) =>
	new Date(day.date).toLocaleString("en-US", {
		month: "short",
		timeZone: "UTC",
	});
const dateLabel = (day) =>
	new Date(day.date).toLocaleString("en-GB", {
		day: "numeric",
		month: "short",
		timeZone: "UTC",
	});
const range = dateLabel(days[0]) + " – " + dateLabel(days.at(-1));
const board = [];
const styles = [];
const text = (x, y, size, fill, s, extra = "") =>
	`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
const rect = (x, y, w, h, r, c, extra = "") =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
const pitch = 26,
	left = 292,
	top = 88;
const position = ([x, y]) =>
	`translate(${left + x * pitch}px,${top + y * pitch}px)`;

// Pick one vertical sweep per week. Dynamic programming finds a short route
// covering every occupied cell without reversing into the worm's own tail.
const rows = [0, 1, 2, 3, 4, 5, 6];
let candidates = [{ cost: 0, ends: [6] }];
for (const week of weeks) {
	const points = week.flatMap((day, y) => (day.contributionCount ? [y] : []));
	candidates = rows.flatMap((end) => {
		const routes = candidates.flatMap(({ cost, ends }) => {
			const start = ends.at(-1);
			if (
				points.some((y) => y < Math.min(start, end) || y > Math.max(start, end))
			)
				return [];
			return [{ cost: cost + Math.abs(start - end), ends: [...ends, end] }];
		});
		return routes.sort((a, b) => a.cost - b.cost).slice(0, 1);
	});
}
const { ends } = candidates.sort((a, b) => a.cost - b.cost)[0];
const route = [];
let row = ends[0];
for (let x = -7; x < weeks.length; x++) {
	route.push([x, row]);
	if (x < 0) continue;
	const end = ends[x + 1];
	while (row !== end) {
		row += Math.sign(end - row);
		route.push([x, row]);
	}
}
for (let x = 26; x < 35; x++) route.push([x, row]);
// All segments share one animation with staggered delays. The last part of the loop
// restores the full calendar before the next pass.
const period = route.length + 14;
const seconds = 0.126;
const pct = (i) => ((100 * i) / period).toFixed(3) + "%";
const move = route
	.map((point, i) => pct(i) + "{transform:" + position(point) + "}")
	.join("");
styles.push(
	"@keyframes run{" + move + "100%{transform:" + position(route.at(-1)) + "}}",
);
let eaten = 0;
weeks.forEach((week, x) => {
	if (x < 25 && (!x || month(week[0]) !== month(weeks[x - 1][0]))) {
		if (x || month(week[0]) === month(weeks[1][0]))
			board.push(text(left + x * pitch - 9, 60, 16, "#c8badd", month(week[0])));
	}
	week.forEach((day, y) => {
		const px = left + x * pitch - 10,
			py = top + y * pitch - 10;
		board.push(rect(px, py, 20, 20, 5, colors.NONE));
		if (!day.contributionCount) return;
		const step = route.findIndex(([a, b]) => a === x && b === y);
		assert(step >= 0);
		const key = "bite" + step;
		const refresh = route.length + 7 - x / 5;
		styles.push(
			`@keyframes ${key}{0%,${pct(step - 0.48)}{opacity:1}${pct(step)},${pct(refresh)}{opacity:0}${pct(refresh + 3)},100%{opacity:1}}`,
		);
		board.push(
			rect(
				px,
				py,
				20,
				20,
				5,
				colors[day.contributionLevel],
				`class="food" style="animation-name:${key}"`,
			),
		);
		eaten++;
	});
});
assert.equal(eaten, activeDays);
const body = [
	"#7858c0",
	"#9263d7",
	"#a471f2",
	"#bb85ff",
	"#c69aff",
	"#ddbaff",
	"#eedbff",
];
const worm = body
	.map((color, j) => {
		const size = 12 + j * 2;
		const delay = -seconds * (j + 4);
		return `<g class="segment" style="animation-delay:${delay.toFixed(3)}s" transform="translate(${left + pitch * j} ${top + 6 * pitch})">${rect(-size / 2, -size / 2, size, size, 6, color)}
 ${j === 6 ? rect(-7, -5, 4, 6, 1, "#190b35") + rect(3, -5, 4, 6, 1, "#190b35") + rect(-3, 4, 6, 2, 1, "#6d3d9e") : ""}</g>`;
	})
	.join("");
const duration = (seconds * period).toFixed(3);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="300" viewBox="0 0 1000 300" role="img" aria-labelledby="title description">
<title id="title">GitHub activity · ${range}</title>
<desc id="description">${total} contributions over ${activeDays} active days in the last 26 calendar weeks. A lilac worm eats each green square.</desc>
<defs><clipPath id="area"><rect x="276" y="70" width="683" height="192"/></clipPath></defs>
<style>
text{font-family:Arial,Helvetica,sans-serif}
@media (prefers-reduced-motion:no-preference){
${styles.join("\n")}
.segment,.food{animation-duration:${duration}s;animation-iteration-count:infinite;animation-timing-function:linear}
.food{animation-delay:${(-10 * seconds).toFixed(3)}s}
.segment{animation-name:run}
}
</style>
${rect(0, 0, 1000, 300, 18, "#100d20")}
${text(39, 59, 18, "#c8acff", "GITHUB ACTIVITY", 'font-weight="bold" letter-spacing="1.6"')}
${text(37, 140, 68, "#96ffbf", total.toLocaleString("en-US"), 'font-weight="bold" letter-spacing="-3"')}
${text(41, 173, 22, "#eeeaff", "contributions")}
${text(41, 213, 20, "#d1bdff", activeDays + " active days")}
${text(41, 254, 17, "#bfb4d2", range)}
${board.join("")}
<g clip-path="url(#area)">${worm}</g>
</svg>`;
writeFileSync("assets/activity.svg", svg);
