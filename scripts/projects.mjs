import { writeFileSync } from "node:fs";
const mint = "#94ffbd",
	purple = "#c9a2ff";
const cards = [
	[
		"finance",
		"Nosso Futuro",
		"Couples’ budget planner",
		"Next.js  /  Supabase",
		mint,
		'<g class="float"><path fill="#4d966f" d="M4 2h8v1h2v2h1v7h-1v2h-2v1H4v-1H2v-2H1V5h1V3h2z"/><path d="M4 1h8v1h2v2h1v7h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2z"/><path fill="#172941" d="M4 5h1V4h2v1h2V4h2v1h1v3h-1v1h-1v1H9v1H7v-1H6V9H5V8H4z"/></g>',
	],
	[
		"health",
		"Clinical Assets",
		"Hospital equipment tracking",
		"Node.js  /  SQLite",
		purple,
		'<path d="M5 1h6v3h3v1h1v9H1V5h1V4h3z"/><path fill="#211638" d="M6 2h4v2H6z M2 6h12v6H2z"/><path d="M7 6h2v2h2v2H9v2H7v-2H5V8h2z" class="pulse"/>',
	],
	[
		"tasks",
		"Tasks API",
		"HTTP &amp; JSON endpoints",
		"Go  /  net/http",
		purple,
		'<path d="M1 2h14v12H1z"/><path fill="#181628" d="M2 5h12v8H2z M3 3h1v1H3zM5 3h1v1H5z"/><path d="M4 6h1v1h1v1h1v2H6v1H5v1H4v-2h1V8H4z"/><path class="blink" d="M8 10h4v1H8z"/>',
	],
	[
		"midi",
		"OpenSonicX · fork",
		"Matribox II on Linux",
		"TypeScript  /  USB MIDI",
		mint,
		'<path d="M1 7h1v3H1z M4 4h1v9H4z M7 1h2v14H7z M11 5h1v7h-1z M14 6h1v5h-1z" class="pulse"/>',
	],
];
for (const [slug, name, detail, stack, color, icon] of cards) {
	const body = `<svg xmlns="http://www.w3.org/2000/svg" width="490" height="164" viewBox="0 0 490 164" role="img">
<title>${name} · ${detail}</title>
<style>
text{font-family:Arial,Helvetica,sans-serif}
@media (prefers-reduced-motion:no-preference){
.float{animation:bob 1.8s steps(3) infinite alternate}
.pulse{animation:pulse 1.3s ease-in-out infinite alternate;transform-origin:8px 9px}
.blink{animation:blink 1.5s steps(1) infinite}}
@keyframes bob{to{transform:translateY(-1.5px)}}
@keyframes pulse{to{transform:scaleY(.68)}}
@keyframes blink{55%{opacity:0}}
</style>
<rect width="490" height="164" rx="16" fill="#151127"/>
<rect x="22" y="38" width="86" height="86" rx="16" fill="${color}" fill-opacity=".08"/>
<g transform="translate(33 49) scale(4)" fill="${color}" shape-rendering="crispEdges">${icon}</g>
<text x="131" y="54" fill="#faf7ff" font-size="29" font-weight="bold">${name}</text>
<text x="132" y="88" fill="#ddd4ed" font-size="21">${detail}</text>
<text x="132" y="123" fill="${color}" font-size="17" style="font-family:monospace">${stack}</text>
<path d="M444 46l17 -17m-15 0h15v15" stroke="${color}" stroke-width="3" fill="none"/>
</svg>`;
	writeFileSync("assets/" + slug + ".svg", body);
}
