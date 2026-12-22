// Original pixel skyline. Run with node scripts/skyline.mjs to rebuild the banner.
import { writeFileSync } from "node:fs";

let seed = 2785;
function random(n) {
	seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
	return Math.floor((n * seed) / 4294967296);
}
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const rect = (x, y, w, h, c) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const line = (d, c) => `<path d="${d}" fill="${c}"/>`;
const stars = repeat(142, (i) => {
	const x = random(400),
		y = random(88);
	const star = rect(x, y, 1, 1, ["#e9dbff", "#83fec2", "#bfa4fb"][random(3)]);
	if (i > 20) return star;
	return `<g class="shine" style="animation-delay:-${i * 0.23}s">${star}${line(`M${x - 1} ${y}h3v1h-3z M${x} ${y - 1}h1v3h-1z`, "#e4d5ff")}</g>`;
});
const moon = repeat(54, (i) => {
	const w = Math.round(Math.sqrt(729 - (26.5 - i) ** 2));
	return line(`M${300 - w} ${i + 16}h${2 * w}v1h-${2 * w}z`, "#acffdf");
});
const clouds = repeat(9, (i) => {
	const x = [194, 284, 312, 237, 359, 272, 164, 91, 9][i],
		y = [40, 56, 48, 27, 34, 62, 59, 81, 91][i];
	return (
		`<g transform="translate(${x} ${y})"><g class="cloud" style="animation-delay:-${i * 3}s">` +
		line(
			"M0 3h6v-1h5V0h7v1h4v1h6v1h9v1H0z M-6 5h10v1h-10z M15 6h14v1H15z",
			i % 2 ? "#986ada" : "#bf91f9",
		) +
		"</g></g>"
	);
});
function hills(y, color, features) {
	let d = "M0 120";
	for (let i = 0; i < 400; i++) {
		const peak = features.reduce(
			(max, [p, h, w]) => Math.max(max, h - Math.abs(i - p) * w),
			0,
		);
		const height = Math.round(
			y - peak + Math.sin(i * 0.2) + Math.sin(i * 0.52) * 0.65 + random(2),
		);
		d += "H" + i + "V" + height;
	}
	return line(d + "H400V120Z", color);
}
function buildings(y, color, distant) {
	let art = "";
	for (let x = 0; x < 400; ) {
		const w = 4 + random(distant ? 6 : 13),
			h = 5 + random(20) + Math.floor(Math.abs(280 - x) * 0.04),
			top = y - h;
		art += rect(x, top, w, h, color);
		if (random(2)) art += rect(x + 1, top - 2, w - 3, 2, color);
		if (!random(4)) {
			art +=
				rect(x + 2, top - 8, 1, 9, color) +
				'<g class="shine">' +
				rect(x + 2, top - 9, 1, 1, "#ff8be9") +
				"</g>";
		}
		if (!distant) {
			art += rect(x, top, 1, h, "#554985");
			for (let j = x + 2; j < x + w - 1; j += 3)
				for (let k = top + 2; k < y - 1; k += 3) {
					if (random(4)) continue;
					const window = rect(
						j,
						k,
						random(2) + 1,
						1,
						["#8d73d5", "#78f7c4", "#d7aaff", "#ffb5eb"][random(4)],
					);
					art += random(8) ? window : '<g class="shine">' + window + "</g>";
				}
		}
		x += w + random(2);
	}
	return art;
}
const cat = `<g transform="translate(331 105)">
  <path d="M-4 0v-7l2-4v-3h-2v-5h1v-4l4 3h4l4-3v8H7v4l2 4v7" fill="#100e22" stroke="#b798ff" stroke-width=".8"/>
  <path d="M8 -2h5v3h4v4h5v-2h3" fill="none" stroke="#100e22" stroke-width="3" class="tail"/>
  <g class="eyes"><path d="M-1 -17h2v1h-2z M5 -17h2v1H5z" fill="#8cffba"/></g>
  <path d="M-2 -12h9v1h-9z" fill="#ad85ff"/>
</g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="300" viewBox="0 0 1000 300" role="img" aria-labelledby="title">
<title id="title">Enzo Dantas · Full-stack developer · Brazil</title>
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0d0925"/><stop offset=".42" stop-color="#462780"/><stop offset=".7" stop-color="#a371ea"/><stop offset="1" stop-color="#80edc1"/></linearGradient>
<linearGradient id="shade"><stop stop-color="#0c0a1b" stop-opacity=".99"/><stop offset=".28" stop-color="#100d26" stop-opacity=".92"/><stop offset=".56" stop-color="#17102b" stop-opacity=".3"/><stop offset=".7" stop-color="#271040" stop-opacity="0"/></linearGradient>
<radialGradient id="aura"><stop stop-color="#91ffc8" stop-opacity=".52"/><stop offset="1" stop-color="#bf93ff" stop-opacity="0"/></radialGradient>
<clipPath id="edges"><rect width="1000" height="300" rx="18"/></clipPath>
</defs>
<style>
@media (prefers-reduced-motion:no-preference){
.shine{animation:pulse 2.6s ease-in-out infinite alternate}
.cloud{animation:float 17s ease-in-out infinite alternate}
.meteor{animation:fall 8s linear infinite;opacity:0}
.tail{animation:wag 2.4s steps(5) infinite alternate;transform-origin:8px -2px}
.eyes{animation:blink 5s steps(1) infinite}
.cursor{animation:type 1.35s steps(1) infinite}
}
@keyframes pulse{from{opacity:.15}to{opacity:1}}
@keyframes float{to{transform:translateX(23px)}}
@keyframes fall{0%,68%,85%,100%{opacity:0}68%{transform:translate(0,0)}72%,80%{opacity:1}85%{transform:translate(-72px,36px)}}
@keyframes wag{to{transform:rotate(-40deg)}}
@keyframes blink{93%{opacity:0}96%{opacity:1}}
@keyframes type{62%{opacity:0}}
</style>
<g clip-path="url(#edges)">
<g transform="scale(2.5)" shape-rendering="crispEdges">
${rect(0, 0, 400, 120, "url(#sky)")}${stars}
<g class="meteor" style="animation-delay:-5.2s"><path d="M253 13l19 -9 -16 9z" fill="#baffe5"/></g>
<circle cx="300" cy="43" r="60" fill="url(#aura)"/>${moon}
<path d="M280 32h3v-3h6v2h-4v2h-5z M305 25h7v2h3v4h-5v-3h-5z M297 45h-6v3h9v-2h-3z" fill="#92efd2"/>
${clouds}
${hills(78, "#7252b8", [
	[215, 25, 0.5],
	[245, 17, 0.5],
	[333, 21, 0.6],
	[383, 31, 0.45],
])}
${hills(89, "#513a93", [
	[202, 27, 0.55],
	[260, 20, 0.7],
	[360, 32, 0.54],
])}
${buildings(95, "#453578", true)}${buildings(109, "#251e4d", false)}
${rect(0, 106, 400, 14, "#100d23")}${rect(0, 105, 400, 1, "#8060ba")}
<path d="M380 108V42h3v66M369 47h25v2h-25z M371 43h2v5h-2z M390 43h2v5h-2z" fill="#151124"/>
<path d="M371 44Q342 73 263 80 M390 44Q350 85 256 87 M390 45L400 52 M372 44L400 60" stroke="#1e163e" fill="none" stroke-width=".8"/>
${cat}
${rect(0, 0, 400, 120, "url(#shade)")}
</g>
<g font-family="monospace" letter-spacing="2" font-size="17" fill="#95ffc5">
<circle class="shine" cx="54" cy="63" r="6" fill="#84ffb5"/>
<text x="72" y="69">@enzoodantas</text>
<text x="45" y="218" font-size="22" letter-spacing="0"><tspan fill="#ba94ff">~/</tspan> full-stack developer</text>
<path class="cursor" d="M353 221h14v3h-14z"/>
</g>
<text x="42" y="159" font-family="Arial,Helvetica,sans-serif" font-size="77" font-weight="bold" letter-spacing="-4" fill="#faf7ff">Enzo <tspan fill="#c4a1ff">Dantas</tspan></text>
</g></svg>`;
writeFileSync("assets/skyline.svg", svg);
