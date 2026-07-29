/**
 * Generative schematic cover art.
 *
 * Every project and article gets a deterministic, hand-tuned diagram rather than
 * a stock photo - the artwork *is* the idea. One geometry function serves two
 * consumers: inline themable SVG in the page, and a rasterised 1200x630 OG card
 * produced at build time by sharp.
 *
 * Determinism matters: a seeded LCG (never Math.random) keeps a cover byte-identical
 * across builds, so caches and OG scrapers stay stable.
 */

export type Motif =
	| 'frontier'
	| 'dedupe'
	| 'stream'
	| 'tenant'
	| 'infra'
	| 'package'
	| 'agent'
	| 'vector'
	| 'mesh'
	| 'fanout'
	| 'device'
	| 'pool';

export const MOTIFS: Motif[] = [
	'frontier',
	'dedupe',
	'stream',
	'tenant',
	'infra',
	'package',
	'agent',
	'vector',
	'mesh',
	'fanout',
	'device',
	'pool',
];

const W = 800;
const H = 450;

/* -------------------------------------------------------------------------- */
/* Seeded RNG                                                                 */
/* -------------------------------------------------------------------------- */

function hashSeed(str: string): number {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

function makeRng(seed: string) {
	let s = hashSeed(seed) || 1;
	return () => {
		// xorshift32 - small, fast, deterministic.
		s ^= s << 13;
		s >>>= 0;
		s ^= s >> 17;
		s ^= s << 5;
		s >>>= 0;
		return s / 4294967296;
	};
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/* -------------------------------------------------------------------------- */
/* Motif geometry                                                             */
/* -------------------------------------------------------------------------- */

type Ctx = {
	rng: () => number;
	/** CSS colour expression for the accent - a var() inline, a hex for OG. */
	a: string;
	/** Hairline colour. */
	line: string;
	/** Dim ink for secondary geometry. */
	dim: string;
	animate: boolean;
};

/** Lease-based work queue: lanes of URLs, some leased, some backing off. */
function frontier({ rng, a, line, dim, animate }: Ctx): string {
	const lanes = 6;
	let out = '';
	for (let i = 0; i < lanes; i++) {
		const y = 96 + i * 44;
		const cells = 9;
		out += `<line x1="72" y1="${y}" x2="728" y2="${y}" stroke="${line}" stroke-width="1"/>`;
		for (let c = 0; c < cells; c++) {
			const x = 84 + c * 72;
			const state = rng();
			const leased = state > 0.72;
			const done = state < 0.34;
			const w = 44;
			const h = 16;
			const fill = leased ? a : done ? dim : 'none';
			const op = leased ? 0.9 : done ? 0.28 : 1;
			out += `<rect x="${x}" y="${r2(y - h / 2)}" width="${w}" height="${h}" rx="3" fill="${fill}" fill-opacity="${op}" stroke="${leased ? a : line}" stroke-width="1"/>`;
			if (leased && animate) {
				out += `<rect x="${x}" y="${r2(y - h / 2)}" width="${w}" height="${h}" rx="3" fill="none" stroke="${a}" stroke-width="1.5"><animate attributeName="stroke-opacity" values="1;0.15;1" dur="${r2(2.2 + rng() * 2)}s" repeatCount="indefinite" begin="${r2(rng() * 2)}s"/></rect>`;
			}
		}
		// lease-expiry tick on the right gutter
		out += `<circle cx="746" cy="${y}" r="2.5" fill="${a}" fill-opacity="${r2(0.25 + rng() * 0.7)}"/>`;
	}
	out += `<rect x="60" y="72" width="680" height="${lanes * 44 + 6}" rx="10" fill="none" stroke="${line}" stroke-width="1"/>`;
	return out;
}

/** Four-stage funnel that narrows as cheap filters short-circuit expensive ones. */
function dedupe({ rng, a, dim, animate }: Ctx): string {
	const stages = [
		{ label: 'url', w: 600 },
		{ label: 'hash', w: 430 },
		{ label: 'simhash', w: 280 },
		{ label: 'semantic', w: 150 },
	];
	let out = '';
	stages.forEach((s, i) => {
		const y = 92 + i * 74;
		const x = (W - s.w) / 2;
		out += `<rect x="${r2(x)}" y="${y}" width="${s.w}" height="46" rx="8" fill="${a}" fill-opacity="${r2(0.06 + i * 0.055)}" stroke="${a}" stroke-opacity="${r2(0.3 + i * 0.16)}" stroke-width="1"/>`;
		// dropped items spraying out of the sides
		const drops = 7 - i;
		for (let d = 0; d < drops; d++) {
			const side = rng() > 0.5 ? 1 : -1;
			const dx = x + (side > 0 ? s.w + 12 + rng() * 40 : -12 - rng() * 40);
			const dy = y + 8 + rng() * 30;
			out += `<circle cx="${r2(dx)}" cy="${r2(dy)}" r="${r2(1.6 + rng() * 2)}" fill="${dim}" fill-opacity="0.45"/>`;
		}
		if (i < stages.length - 1) {
			const ny = y + 46;
			out += `<path d="M400 ${ny} v28" stroke="${a}" stroke-opacity="0.5" stroke-width="1.5"/>`;
			if (animate) {
				out += `<circle r="3" fill="${a}"><animateMotion path="M400 ${ny} v28" dur="1.4s" begin="${r2(i * 0.35)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.4s" begin="${r2(i * 0.35)}s" repeatCount="indefinite"/></circle>`;
			}
		}
	});
	out += `<circle cx="400" cy="404" r="14" fill="none" stroke="${a}" stroke-width="1.5"/><circle cx="400" cy="404" r="5" fill="${a}"/>`;
	return out;
}

/** Redis Streams: parallel lanes, consumer groups, a DLQ siding. */
function stream({ rng, a, line, dim, animate }: Ctx): string {
	let out = '';
	const lanes = [130, 200, 270];
	lanes.forEach((y, i) => {
		out += `<path d="M70 ${y} H560 q40 0 40 40 v0" fill="none" stroke="${line}" stroke-width="1.5"/>`;
		out += `<path d="M70 ${y} H560" fill="none" stroke="${a}" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="6 10"/>`;
		for (let m = 0; m < 8; m++) {
			const x = 92 + m * 60;
			const ack = rng() > 0.3;
			out += `<rect x="${x}" y="${y - 9}" width="26" height="18" rx="3" fill="${ack ? a : 'none'}" fill-opacity="${ack ? 0.8 : 1}" stroke="${ack ? a : dim}" stroke-width="1"/>`;
		}
		if (animate) {
			out += `<circle r="4" fill="${a}"><animateMotion path="M70 ${y} H600" dur="${r2(3 + i * 0.6)}s" begin="${r2(i * 0.5)}s" repeatCount="indefinite"/></circle>`;
		}
		out += `<text x="600" y="${y + 4}" font-family="ui-monospace, monospace" font-size="13" fill="${dim}" opacity="0.8">g${i}</text>`;
	});
	// dead-letter siding
	out += `<path d="M560 270 q60 0 60 60 v20 h90" fill="none" stroke="${dim}" stroke-width="1.5" stroke-dasharray="4 6"/>`;
	out += `<rect x="646" y="330" width="96" height="42" rx="8" fill="none" stroke="${dim}" stroke-width="1"/>`;
	out += `<text x="694" y="356" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" fill="${dim}">DLQ</text>`;
	// reclaim arc
	out += `<path d="M646 351 q-120 -40 -230 -80 T 90 210" fill="none" stroke="${a}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="3 7"/>`;
	return out;
}

/** Schema-per-tenant: isolated boxes sharing one substrate. */
function tenant({ rng, a, line, dim, animate }: Ctx): string {
	let out = `<rect x="64" y="300" width="672" height="94" rx="12" fill="none" stroke="${line}" stroke-width="1"/>`;
	out += `<text x="80" y="356" font-family="ui-monospace, monospace" font-size="14" fill="${dim}">shared cluster</text>`;
	const cols = 4;
	for (let i = 0; i < cols; i++) {
		const x = 74 + i * 168;
		const active = i === 1;
		out += `<rect x="${x}" y="70" width="148" height="200" rx="10" fill="${active ? a : 'none'}" fill-opacity="${active ? 0.08 : 1}" stroke="${active ? a : line}" stroke-width="${active ? 1.5 : 1}"/>`;
		for (let t = 0; t < 5; t++) {
			const ty = 96 + t * 34;
			const wRow = 60 + Math.floor(rng() * 66);
			out += `<rect x="${x + 16}" y="${ty}" width="${wRow}" height="9" rx="4" fill="${active ? a : dim}" fill-opacity="${active ? r2(0.4 + rng() * 0.5) : 0.28}"/>`;
		}
		out += `<path d="M${x + 74} 270 v30" stroke="${active ? a : line}" stroke-width="1" stroke-dasharray="${active ? '0' : '3 4'}"/>`;
		if (active && animate) {
			out += `<rect x="${x}" y="70" width="148" height="200" rx="10" fill="none" stroke="${a}" stroke-width="1.5"><animate attributeName="stroke-opacity" values="0.2;1;0.2" dur="3s" repeatCount="indefinite"/></rect>`;
		}
	}
	return out;
}

/** Layered infrastructure: edge → proxy → containers → data. */
function infra({ rng, a, line, animate }: Ctx): string {
	const layers = [
		{ y: 74, h: 52, n: 1 },
		{ y: 148, h: 52, n: 2 },
		{ y: 222, h: 68, n: 5 },
		{ y: 312, h: 62, n: 3 },
	];
	let out = '';
	layers.forEach((L, li) => {
		const gap = 14;
		const total = 660;
		const w = (total - gap * (L.n - 1)) / L.n;
		for (let i = 0; i < L.n; i++) {
			const x = 70 + i * (w + gap);
			const hot = li === 2 && i === 2;
			out += `<rect x="${r2(x)}" y="${L.y}" width="${r2(w)}" height="${L.h}" rx="8" fill="${hot ? a : a}" fill-opacity="${hot ? 0.18 : 0.05}" stroke="${hot ? a : line}" stroke-width="1"/>`;
			for (let d = 0; d < 3; d++) {
				out += `<rect x="${r2(x + 12 + d * 10)}" y="${L.y + L.h - 16}" width="5" height="5" rx="1" fill="${a}" fill-opacity="${r2(0.25 + rng() * 0.6)}"/>`;
			}
			if (hot && animate) {
				out += `<rect x="${r2(x)}" y="${L.y}" width="${r2(w)}" height="${L.h}" rx="8" fill="none" stroke="${a}" stroke-width="1.5"><animate attributeName="stroke-opacity" values="0.15;1;0.15" dur="2.6s" repeatCount="indefinite"/></rect>`;
			}
		}
		if (li < layers.length - 1) {
			out += `<line x1="70" y1="${L.y + L.h + 11}" x2="730" y2="${L.y + L.h + 11}" stroke="${line}" stroke-width="1" stroke-dasharray="2 6"/>`;
		}
	});
	if (animate) {
		out += `<circle r="3.5" fill="${a}"><animateMotion path="M400 60 V386" dur="3.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="3.4s" repeatCount="indefinite"/></circle>`;
	}
	return out;
}

/** A versioned artifact: isometric cube plus release tags. */
function packageMotif({ a, line, dim, animate }: Ctx): string {
	const cx = 300;
	const cy = 230;
	const s = 96;
	const top = `M${cx} ${cy - s} L${cx + s} ${cy - s / 2} L${cx} ${cy} L${cx - s} ${cy - s / 2} Z`;
	const left = `M${cx - s} ${cy - s / 2} L${cx} ${cy} L${cx} ${cy + s} L${cx - s} ${cy + s / 2} Z`;
	const right = `M${cx + s} ${cy - s / 2} L${cx} ${cy} L${cx} ${cy + s} L${cx + s} ${cy + s / 2} Z`;
	let out = `<path d="${top}" fill="${a}" fill-opacity="0.24" stroke="${a}" stroke-width="1.5"/>`;
	out += `<path d="${left}" fill="${a}" fill-opacity="0.1" stroke="${a}" stroke-width="1.5"/>`;
	out += `<path d="${right}" fill="${a}" fill-opacity="0.04" stroke="${a}" stroke-width="1.5"/>`;
	const tags = ['v1.0.0', 'v1.1.0', 'v1.2.3', 'v2.0.0'];
	tags.forEach((t, i) => {
		const y = 108 + i * 62;
		out += `<line x1="470" y1="${y}" x2="512" y2="${y}" stroke="${line}" stroke-width="1"/>`;
		out += `<circle cx="470" cy="${y}" r="5" fill="${i === tags.length - 1 ? a : 'none'}" stroke="${a}" stroke-width="1.5"/>`;
		out += `<rect x="520" y="${y - 16}" width="112" height="32" rx="6" fill="none" stroke="${line}" stroke-width="1"/>`;
		out += `<text x="536" y="${y + 5}" font-family="ui-monospace, monospace" font-size="15" fill="${i === tags.length - 1 ? a : dim}">${t}</text>`;
		if (i < tags.length - 1) out += `<line x1="470" y1="${y + 5}" x2="470" y2="${y + 57}" stroke="${line}" stroke-width="1"/>`;
	});
	if (animate) {
		out += `<path d="${top}" fill="none" stroke="${a}" stroke-width="2"><animate attributeName="stroke-opacity" values="0.1;0.9;0.1" dur="3.2s" repeatCount="indefinite"/></path>`;
	}
	return out;
}

/** Agent loop: intent → plan → validated tool call → state. */
function agent({ a, line, dim, animate }: Ctx): string {
	const nodes = [
		{ x: 130, y: 226, label: 'intent' },
		{ x: 320, y: 130, label: 'plan' },
		{ x: 320, y: 322, label: 'guard' },
		{ x: 520, y: 226, label: 'tool' },
		{ x: 690, y: 226, label: 'state' },
	];
	let out = '';
	const links: [number, number][] = [
		[0, 1],
		[0, 2],
		[1, 3],
		[2, 3],
		[3, 4],
	];
	links.forEach(([i, j], k) => {
		const A = nodes[i];
		const B = nodes[j];
		const d = `M${A.x} ${A.y} Q${(A.x + B.x) / 2} ${(A.y + B.y) / 2 + (k % 2 ? 26 : -26)} ${B.x} ${B.y}`;
		out += `<path d="${d}" fill="none" stroke="${line}" stroke-width="1.5"/>`;
		if (animate) {
			out += `<circle r="3.5" fill="${a}"><animateMotion path="${d}" dur="2.4s" begin="${r2(k * 0.4)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="2.4s" begin="${r2(k * 0.4)}s" repeatCount="indefinite"/></circle>`;
		}
	});
	// feedback edge
	const back = `M690 260 q0 90 -180 90 H240 q-110 0 -110 -84`;
	out += `<path d="${back}" fill="none" stroke="${a}" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="4 6"/>`;
	nodes.forEach((n, i) => {
		const primary = i === 2 || i === 4;
		out += `<circle cx="${n.x}" cy="${n.y}" r="${i === 2 ? 34 : 30}" fill="${primary ? a : 'none'}" fill-opacity="${primary ? 0.14 : 1}" stroke="${primary ? a : line}" stroke-width="1.5"/>`;
		out += `<text x="${n.x}" y="${n.y + 5}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13" fill="${primary ? a : dim}">${n.label}</text>`;
	});
	return out;
}

/** Embedding space: a query radius over scattered points. */
function vector({ rng, a, dim, animate }: Ctx): string {
	let out = '';
	const qx = 400;
	const qy = 225;
	const pts: [number, number, number][] = [];
	for (let i = 0; i < 90; i++) {
		const x = 80 + rng() * 640;
		const y = 66 + rng() * 320;
		const d = Math.hypot(x - qx, y - qy);
		pts.push([x, y, d]);
	}
	// rings
	[70, 122, 176].forEach((r, i) => {
		out += `<circle cx="${qx}" cy="${qy}" r="${r}" fill="none" stroke="${a}" stroke-opacity="${r2(0.28 - i * 0.07)}" stroke-width="1" stroke-dasharray="${i === 0 ? '0' : '3 7'}"/>`;
		if (animate && i === 0) {
			out += `<circle cx="${qx}" cy="${qy}" r="${r}" fill="none" stroke="${a}" stroke-width="1.5"><animate attributeName="r" values="18;180" dur="3.6s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="0.8;0" dur="3.6s" repeatCount="indefinite"/></circle>`;
		}
	});
	pts.forEach(([x, y, d]) => {
		const near = d < 70;
		const mid = d < 122;
		out += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${near ? 3.6 : 2.4}" fill="${near || mid ? a : dim}" fill-opacity="${near ? 0.95 : mid ? 0.55 : 0.3}"/>`;
		if (near) out += `<line x1="${qx}" y1="${qy}" x2="${r2(x)}" y2="${r2(y)}" stroke="${a}" stroke-opacity="0.3" stroke-width="1"/>`;
	});
	out += `<circle cx="${qx}" cy="${qy}" r="7" fill="${a}"/>`;
	return out;
}

/** Generic distributed mesh with a highlighted spanning path. */
function mesh({ rng, a, line, dim, animate }: Ctx): string {
	const nodes: { x: number; y: number }[] = [];
	const cols = 6;
	const rows = 4;
	for (let c = 0; c < cols; c++) {
		for (let r = 0; r < rows; r++) {
			nodes.push({
				x: r2(96 + c * 122 + (rng() - 0.5) * 34),
				y: r2(94 + r * 88 + (rng() - 0.5) * 30),
			});
		}
	}
	let out = '';
	for (let i = 0; i < nodes.length; i++) {
		for (let j = i + 1; j < nodes.length; j++) {
			const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
			if (d < 132) {
				out += `<line x1="${nodes[i].x}" y1="${nodes[i].y}" x2="${nodes[j].x}" y2="${nodes[j].y}" stroke="${line}" stroke-width="1"/>`;
			}
		}
	}
	const path = [0, 5, 9, 14, 18, 23].map((i) => nodes[i % nodes.length]);
	const d = path.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
	out += `<path d="${d}" fill="none" stroke="${a}" stroke-width="2" stroke-opacity="0.85"/>`;
	if (animate) {
		out += `<circle r="4.5" fill="${a}"><animateMotion path="${d}" dur="4s" repeatCount="indefinite"/></circle>`;
	}
	nodes.forEach((n) => {
		const on = path.includes(n);
		out += `<circle cx="${n.x}" cy="${n.y}" r="${on ? 6 : 3.4}" fill="${on ? a : dim}" fill-opacity="${on ? 1 : 0.5}"/>`;
	});
	return out;
}

/** Fan-out delivery with per-recipient status. */
function fanout({ rng, a, line, dim, animate }: Ctx): string {
	let out = `<rect x="60" y="196" width="140" height="60" rx="10" fill="${a}" fill-opacity="0.14" stroke="${a}" stroke-width="1.5"/>`;
	out += `<text x="130" y="232" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" fill="${a}">batch</text>`;
	const rowsN = 8;
	for (let i = 0; i < rowsN; i++) {
		const y = 74 + i * 44;
		const d = `M200 226 C300 226 300 ${y} 400 ${y}`;
		out += `<path d="${d}" fill="none" stroke="${line}" stroke-width="1"/>`;
		out += `<rect x="404" y="${y - 13}" width="200" height="26" rx="5" fill="none" stroke="${line}" stroke-width="1"/>`;
		const roll = rng();
		const status = roll > 0.86 ? 'bounce' : roll > 0.66 ? 'click' : roll > 0.32 ? 'open' : 'sent';
		const col = status === 'bounce' ? dim : a;
		const op = status === 'bounce' ? 0.5 : status === 'sent' ? 0.55 : 0.95;
		out += `<circle cx="${624}" cy="${y}" r="5" fill="${col}" fill-opacity="${op}"/>`;
		out += `<text x="640" y="${y + 5}" font-family="ui-monospace, monospace" font-size="13" fill="${col}" opacity="${op}">${status}</text>`;
		for (let b = 0; b < 4; b++) {
			out += `<rect x="${418 + b * 44}" y="${y - 4}" width="${r2(16 + rng() * 22)}" height="8" rx="4" fill="${dim}" fill-opacity="0.3"/>`;
		}
		if (animate && i % 3 === 0) {
			out += `<circle r="3.5" fill="${a}"><animateMotion path="${d}" dur="${r2(2 + rng() * 1.4)}s" begin="${r2(rng() * 2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${r2(rng() * 2)}s" repeatCount="indefinite"/></circle>`;
		}
	}
	return out;
}

/** LAN device bridge: hardware on the left, cloud on the right. */
function device({ rng, a, line, dim, animate }: Ctx): string {
	let out = '';
	for (let i = 0; i < 3; i++) {
		const y = 96 + i * 112;
		out += `<rect x="66" y="${y}" width="128" height="80" rx="8" fill="none" stroke="${line}" stroke-width="1.5"/>`;
		out += `<circle cx="106" cy="${y + 30}" r="12" fill="none" stroke="${a}" stroke-width="1.5"/>`;
		for (let f = 0; f < 4; f++) {
			out += `<path d="M${98 + f * 5} ${y + 24} q4 6 0 12" fill="none" stroke="${a}" stroke-opacity="0.5" stroke-width="1"/>`;
		}
		out += `<rect x="130" y="${y + 22}" width="48" height="7" rx="3" fill="${dim}" fill-opacity="0.4"/>`;
		out += `<rect x="130" y="${y + 36}" width="34" height="7" rx="3" fill="${dim}" fill-opacity="0.3"/>`;
		out += `<rect x="82" y="${y + 58}" width="96" height="10" rx="3" fill="${a}" fill-opacity="${r2(0.15 + rng() * 0.3)}"/>`;
		const d = `M194 ${y + 40} H320 q40 0 40 -40 V266 q0 -40 40 -40 H520`;
		out += `<path d="${d}" fill="none" stroke="${line}" stroke-width="1" stroke-dasharray="4 6"/>`;
		if (animate) {
			out += `<circle r="3.5" fill="${a}"><animateMotion path="${d}" dur="${r2(2.6 + i * 0.5)}s" repeatCount="indefinite"/></circle>`;
		}
	}
	out += `<rect x="524" y="176" width="180" height="100" rx="12" fill="${a}" fill-opacity="0.1" stroke="${a}" stroke-width="1.5"/>`;
	out += `<text x="614" y="232" text-anchor="middle" font-family="ui-monospace, monospace" font-size="15" fill="${a}">agent → api</text>`;
	return out;
}

/** Connection pooling: many clients, few real connections. */
function pool({ rng, a, line, dim, animate }: Ctx): string {
	let out = '';
	const clients = 14;
	for (let i = 0; i < clients; i++) {
		const y = 62 + i * 24;
		out += `<rect x="60" y="${y}" width="54" height="14" rx="4" fill="${dim}" fill-opacity="${r2(0.2 + rng() * 0.35)}"/>`;
		out += `<path d="M118 ${y + 7} C200 ${y + 7} 240 225 320 225" fill="none" stroke="${line}" stroke-width="1"/>`;
	}
	out += `<rect x="322" y="164" width="132" height="122" rx="10" fill="${a}" fill-opacity="0.12" stroke="${a}" stroke-width="1.5"/>`;
	out += `<text x="388" y="230" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" fill="${a}">pool</text>`;
	for (let i = 0; i < 4; i++) {
		const y = 150 + i * 50;
		const d = `M454 225 C520 225 540 ${y} 606 ${y}`;
		out += `<path d="${d}" fill="none" stroke="${a}" stroke-opacity="0.5" stroke-width="1.5"/>`;
		out += `<rect x="610" y="${y - 18}" width="128" height="36" rx="7" fill="none" stroke="${a}" stroke-opacity="0.55" stroke-width="1"/>`;
		if (animate) {
			out += `<circle r="3.5" fill="${a}"><animateMotion path="${d}" dur="${r2(1.8 + i * 0.3)}s" repeatCount="indefinite"/></circle>`;
		}
	}
	return out;
}

const RENDERERS: Record<Motif, (c: Ctx) => string> = {
	frontier,
	dedupe,
	stream,
	tenant,
	infra,
	package: packageMotif,
	agent,
	vector,
	mesh,
	fanout,
	device,
	pool,
};

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export type CoverOptions = {
	motif: Motif;
	seed: string;
	/** Colour expression for the accent. Defaults to the themed CSS variable. */
	accent?: string;
	line?: string;
	dim?: string;
	animate?: boolean;
};

/** The motif geometry only - no <svg> wrapper, no background. */
export function coverGeometry(opts: CoverOptions): string {
	const ctx: Ctx = {
		rng: makeRng(opts.seed + ':' + opts.motif),
		a: opts.accent ?? 'var(--accent)',
		line: opts.line ?? 'var(--line-strong)',
		dim: opts.dim ?? 'var(--ink-faint)',
		animate: opts.animate ?? true,
	};
	return RENDERERS[opts.motif](ctx);
}

/** Themable inline SVG for use inside the page (inherits CSS custom properties). */
export function inlineCover(opts: CoverOptions & { id: string }): string {
	const gridId = `g-${opts.id}`;
	return [
		`<svg class="cover-svg" viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">`,
		`<defs><pattern id="${gridId}" width="32" height="32" patternUnits="userSpaceOnUse">`,
		`<path d="M32 0 H0 V32" fill="none" stroke="var(--grid-line-major)" stroke-width="1"/>`,
		`</pattern></defs>`,
		`<rect width="${W}" height="${H}" fill="url(#${gridId})"/>`,
		coverGeometry(opts),
		`</svg>`,
	].join('');
}

const ESC: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&apos;',
};

export function escapeXml(s: string): string {
	return s.replace(/[&<>"']/g, (c) => ESC[c]);
}

/**
 * Greedy word wrap for OG card text. Fills up to `maxLines` lines and ellipsises
 * the last one only if words genuinely remain - so a subtitle that fits is never
 * truncated.
 */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
	const words = text.split(/\s+/).filter(Boolean);
	const lines: string[] = [];
	let cur = '';

	for (let i = 0; i < words.length; i++) {
		const next = cur ? `${cur} ${words[i]}` : words[i];
		if (next.length <= maxChars || !cur) {
			cur = next;
			continue;
		}
		lines.push(cur);
		cur = words[i];
		if (lines.length === maxLines) break;
	}

	if (lines.length < maxLines && cur) {
		lines.push(cur);
		cur = '';
	}

	// Anything still unplaced means we ran out of lines - mark the overflow.
	const placed = lines.join(' ');
	if (placed.split(/\s+/).filter(Boolean).length < words.length && lines.length) {
		const last = lines[lines.length - 1].replace(/[\s.,;:]+$/, '');
		lines[lines.length - 1] = last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
	}

	return lines;
}

export type OgOptions = {
	motif: Motif;
	seed: string;
	accentHex: string;
	kicker: string;
	title: string;
	subtitle?: string;
};

/**
 * A 1200x630 social card. Absolute colours only - sharp rasterises this without
 * a CSS cascade, and text is rendered with the fonts present on the build host.
 */
export function ogCoverSvg(o: OgOptions): string {
	const bg = '#070b14';
	const line = 'rgba(255,255,255,0.14)';
	const dim = '#64708a';
	const sans = 'DejaVu Sans, Liberation Sans, Helvetica, Arial, sans-serif';
	const mono = 'DejaVu Sans Mono, Liberation Mono, monospace';

	const geom = coverGeometry({
		motif: o.motif,
		seed: o.seed,
		accent: o.accentHex,
		line,
		dim,
		animate: false,
	});

	// The text column is 604px wide (72 → 676). DejaVu Sans Bold averages ~0.62em
	// per character, so ~23 characters is the widest safe line at 46px.
	const titleLines = wrap(o.title, 22, 3);
	const titleSize = titleLines.length >= 3 ? 46 : titleLines.length === 2 ? 54 : 60;
	const titleTop = 226 + (3 - titleLines.length) * 20;

	const sub = o.subtitle ? wrap(o.subtitle, 52, 3) : [];

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${o.accentHex}" stop-opacity="0.20"/>
    <stop offset="55%" stop-color="${o.accentHex}" stop-opacity="0.03"/>
    <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.10"/>
  </linearGradient>
  <pattern id="og-grid" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M40 0 H0 V40" fill="none" stroke="rgba(120,160,220,0.10)" stroke-width="1"/>
  </pattern>
  <clipPath id="art-clip"><rect x="676" y="0" width="524" height="630"/></clipPath>
</defs>

<rect width="1200" height="630" fill="${bg}"/>
<rect width="1200" height="630" fill="url(#og-grid)"/>
<rect width="1200" height="630" fill="url(#sheen)"/>

<g clip-path="url(#art-clip)" opacity="0.92">
  <g transform="translate(676,169) scale(0.655)">${geom}</g>
</g>
<rect x="676" y="0" width="1" height="630" fill="${line}"/>

<rect x="0" y="0" width="6" height="630" fill="${o.accentHex}"/>

<text x="72" y="104" font-family="${mono}" font-size="21" letter-spacing="4" fill="${o.accentHex}">${escapeXml(o.kicker.toUpperCase())}</text>
<rect x="72" y="128" width="72" height="3" fill="${o.accentHex}"/>

${titleLines
	.map(
		(l, i) =>
			`<text x="72" y="${titleTop + i * (titleSize + 12)}" font-family="${sans}" font-size="${titleSize}" font-weight="bold" fill="#ffffff">${escapeXml(l)}</text>`
	)
	.join('\n')}

${sub
	.map(
		(l, i) =>
			`<text x="72" y="${titleTop + (titleLines.length - 1) * (titleSize + 12) + 52 + i * 32}" font-family="${sans}" font-size="23" fill="#97a3ba">${escapeXml(l)}</text>`
	)
	.join('\n')}

<line x1="72" y1="536" x2="604" y2="536" stroke="${line}" stroke-width="1"/>
<text x="72" y="576" font-family="${sans}" font-size="26" font-weight="bold" fill="#e8edf7">Md. Musfiqur Rahaman</text>
<text x="72" y="604" font-family="${mono}" font-size="19" fill="${dim}">musfiqdehan.com</text>
</svg>`;
}
