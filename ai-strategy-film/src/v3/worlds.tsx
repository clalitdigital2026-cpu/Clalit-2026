/* v3.3: "dive into each capability". Each pillar opens into its own colour world (infrastructure = emerald,
 * data = turquoise, models = amber-gold). Every item the narrator names gets a card with its own
 * micro-animation, synced to the word. All graphics are abstract and synthetic; no numbers, no real data. */
import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {FONT} from '../theme';
import {CanvasLayer, mulberry} from '../components/Canvas';
import {useT} from './kit';
import {TXT} from './text';

export type RGB = [number, number, number];
export const WORLD_COL: RGB[] = [
	[24, 214, 132], // 01 infrastructure: emerald
	[0, 205, 230], // 02 data: turquoise
	[247, 186, 62], // 03 models: amber-gold
];
const WORLD_BG = ['#04301f', '#032a38', '#33220a'];
const CX = [1420, 960, 500]; // RTL: first item on the right
const BOX = {w: 440, h: 390, top: 285};
const c = (col: RGB, a: number) => `rgba(${col[0]},${col[1]},${col[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const hot = (col: RGB): RGB => [Math.min(255, col[0] + 140), Math.min(255, col[1] + 70), Math.min(255, col[2] + 60)];

const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: RGB, a: number) => {
	if (a <= 0) return;
	ctx.fillStyle = c(col, a * 0.2);
	ctx.beginPath();
	ctx.arc(x, y, r * 3, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = c(hot(col), a);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fill();
};
const glow = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: RGB, a: number) => {
	if (a <= 0) return;
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, c(hot(col), a));
	g.addColorStop(0.35, c(col, a * 0.45));
	g.addColorStop(1, c(col, 0));
	ctx.fillStyle = g;
	ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
const cloud = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
	ctx.beginPath();
	ctx.arc(x - 70 * s, y + 10 * s, 45 * s, Math.PI * 0.5, Math.PI * 1.5);
	ctx.arc(x - 25 * s, y - 30 * s, 55 * s, Math.PI * 1.0, Math.PI * 1.85);
	ctx.arc(x + 45 * s, y - 15 * s, 50 * s, Math.PI * 1.25, Math.PI * 2.0);
	ctx.arc(x + 80 * s, y + 15 * s, 40 * s, Math.PI * 1.5, Math.PI * 0.5);
	ctx.closePath();
};

type Art = (ctx: CanvasRenderingContext2D, cx: number, cy: number, lt: number, t: number, col: RGB, a: number) => void;

// ---------------------------------------------------------------- 01 infrastructure
const chip: Art = (ctx, cx, cy, lt, t, col, a) => {
	const s = 150;
	const k = ramp(lt, 0, 0.5, ease);
	// traces with travelling packets
	for (let i = 0; i < 12; i++) {
		const side = i % 4, j = Math.floor(i / 4) - 1;
		const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][side];
		const ox = cx + dx * s * 0.5 + (dy ? j * 40 : 0), oy = cy + dy * s * 0.5 + (dx ? j * 40 : 0);
		const len = 110 * ramp(lt, 0.1 + i * 0.03, 0.6 + i * 0.03, ease);
		ctx.strokeStyle = c(col, 0.55 * a);
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(ox, oy);
		ctx.lineTo(ox + dx * len, oy + dy * len);
		ctx.stroke();
		const u = (t * 0.9 + i * 0.37) % 1;
		if (len > 20) dot(ctx, ox + dx * len * u, oy + dy * len * u, 2.6, col, a);
	}
	ctx.fillStyle = `rgba(4,24,20,${0.95 * a})`;
	ctx.fillRect(cx - (s / 2) * k, cy - (s / 2) * k, s * k, s * k);
	ctx.strokeStyle = c(col, 0.95 * a);
	ctx.lineWidth = 3;
	ctx.strokeRect(cx - (s / 2) * k, cy - (s / 2) * k, s * k, s * k);
	// die cells light ring by ring from the core
	for (let gx = 0; gx < 6; gx++)
		for (let gy = 0; gy < 6; gy++) {
			const d = Math.max(Math.abs(gx - 2.5), Math.abs(gy - 2.5));
			const on = ramp(lt, 0.25 + d * 0.18, 0.45 + d * 0.18) * (0.55 + 0.45 * Math.sin(t * 6 + gx + gy * 2));
			ctx.fillStyle = c(col, on * 0.85 * a);
			ctx.fillRect(cx - 60 + gx * 20 + 2, cy - 60 + gy * 20 + 2, 16, 16);
		}
	glow(ctx, cx, cy, 120, col, 0.35 * a * ramp(lt, 0.3, 0.8));
};
const clouds: Art = (ctx, cx, cy, lt, t, col, a) => {
	const C3: [number, number, number][] = [[cx + 110, cy - 30, 0.55], [cx, cy - 85, 0.7], [cx - 110, cy - 30, 0.55]];
	// uplinks
	ctx.strokeStyle = c(col, 0.4 * a);
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(cx - 170, cy + 120);
	ctx.lineTo(cx + 170, cy + 120);
	ctx.stroke();
	C3.forEach(([x, y, s], i) => {
		const k = ramp(lt, 0.1 + i * 0.22, 0.6 + i * 0.22, ease);
		if (k <= 0) return;
		for (let p = 0; p < 4; p++) {
			const u = (t * 0.8 + p / 4 + i * 0.2) % 1;
			dot(ctx, x, mix(cy + 120, y + 40 * s, u), 2.4, col, a * k * Math.sin(Math.PI * u));
		}
		ctx.save();
		ctx.setLineDash([900 * k, 900]);
		cloud(ctx, x, y, s);
		ctx.fillStyle = `rgba(4,30,24,${0.85 * a * k})`;
		ctx.fill();
		ctx.strokeStyle = c(col, 0.95 * a);
		ctx.lineWidth = 3;
		ctx.stroke();
		ctx.restore();
		glow(ctx, x, y, 90 * s, col, 0.25 * a * k);
	});
};
const compute: Art = (ctx, cx, cy, lt, t, col, a) => {
	const wave = (t * 0.9) % 1; // energy band running up the racks
	for (let r = 0; r < 4; r++) {
		const x = cx - 150 + r * 78, h = 230, y0 = cy + 115;
		const k = ramp(lt, r * 0.1, 0.4 + r * 0.1, ease);
		ctx.fillStyle = `rgba(4,22,18,${0.95 * a * k})`;
		ctx.fillRect(x, y0 - h * k, 64, h * k);
		ctx.strokeStyle = c(col, 0.8 * a * k);
		ctx.lineWidth = 2;
		ctx.strokeRect(x, y0 - h * k, 64, h * k);
		for (let b = 0; b < 10; b++) {
			const by = y0 - 14 - b * 21;
			if (by < y0 - h * k) continue;
			const near = Math.max(0, 1 - Math.abs((1 - b / 10) - (1 - wave)) * 5);
			const lvl = 0.35 + 0.65 * Math.abs(Math.sin(t * 7 + b * 1.3 + r * 2.1));
			ctx.fillStyle = c(near > 0.2 ? hot(col) : col, a * k * (0.35 + 0.65 * Math.max(near, lvl * 0.6)));
			ctx.fillRect(x + 8, by, 48 * (0.4 + 0.6 * lvl), 6);
		}
	}
	const wy = cy + 115 - wave * 230;
	ctx.fillStyle = c(col, 0.18 * a * ramp(lt, 0.4, 0.8));
	ctx.fillRect(cx - 160, wy - 8, 320, 16);
	glow(ctx, cx, wy, 200, col, 0.25 * a * ramp(lt, 0.4, 0.8));
};

// ---------------------------------------------------------------- 02 data
const pulse: Art = (ctx, cx, cy, lt, t, col, a) => {
	// synthetic heartbeat-like stream, scrolling, with the live head at the leading edge
	const W = 380, x0 = cx - W / 2;
	const k = ramp(lt, 0, 0.6, ease);
	const f = (x: number) => {
		const ph = ((x / 140 + t * 1.4) % 1 + 1) % 1;
		if (ph < 0.08) return -Math.sin((ph / 0.08) * Math.PI) * 12;
		if (ph < 0.14) return Math.sin(((ph - 0.08) / 0.06) * Math.PI) * 95;
		if (ph < 0.2) return -Math.sin(((ph - 0.14) / 0.06) * Math.PI) * 35;
		if (ph > 0.4 && ph < 0.55) return -Math.sin(((ph - 0.4) / 0.15) * Math.PI) * 18;
		return 0;
	};
	ctx.strokeStyle = c(col, 0.18 * a);
	ctx.lineWidth = 1;
	for (let g = -2; g <= 2; g++) {
		ctx.beginPath();
		ctx.moveTo(x0, cy + g * 45);
		ctx.lineTo(x0 + W, cy + g * 45);
		ctx.stroke();
	}
	ctx.lineWidth = 3.5;
	ctx.strokeStyle = c(hot(col), 0.95 * a);
	ctx.shadowColor = c(col, a);
	ctx.shadowBlur = 16;
	ctx.beginPath();
	const end = W * k;
	for (let x = 0; x <= end; x += 3) {
		const y = cy - f(W - x);
		if (x === 0) ctx.moveTo(x0 + W - x, y);
		else ctx.lineTo(x0 + W - x, y);
	}
	ctx.stroke();
	ctx.shadowBlur = 0;
	dot(ctx, x0 + W, cy - f(0), 6, col, a);
	glow(ctx, x0 + W, cy - f(0), 70, col, 0.5 * a * (0.6 + 0.4 * Math.sin(t * 9)));
};
const lake: Art = (ctx, cx, cy, lt, t, col, a) => {
	const ly = cy + 95, rx = 175, ry = 46;
	const k = ramp(lt, 0, 0.6, ease);
	const g = ctx.createRadialGradient(cx, ly, 0, cx, ly, rx);
	g.addColorStop(0, c(hot(col), 0.55 * a * k));
	g.addColorStop(0.6, c(col, 0.25 * a * k));
	g.addColorStop(1, c(col, 0));
	ctx.save();
	ctx.translate(cx, ly);
	ctx.scale(1, ry / rx);
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(0, 0, rx, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	ctx.strokeStyle = c(col, 0.8 * a * k);
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.ellipse(cx, ly, rx * k, ry * k, 0, 0, Math.PI * 2);
	ctx.stroke();
	// streams pouring in from above, ripples where they land
	const r = mulberry(5);
	for (let i = 0; i < 90; i++) {
		const sx = cx + (r() - 0.5) * 300, spd = 0.7 + r() * 0.6, ph = (r() + t * spd) % 1;
		const tx = cx + (sx - cx) * 0.35, ty = ly + (r() - 0.5) * ry;
		dot(ctx, mix(sx, tx, ph * ph), mix(cy - 170, ty, ph * ph), 1.8, r() > 0.6 ? WORLD_COL[0] : col, a * ramp(lt, 0.1, 0.4) * Math.sin(Math.PI * ph));
	}
	for (let i = 0; i < 4; i++) {
		const ph = (t * 0.7 + i / 4) % 1;
		ctx.strokeStyle = c(col, (1 - ph) * 0.6 * a * k);
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.ellipse(cx + (i - 1.5) * 50, ly, 10 + ph * 90, (10 + ph * 90) * 0.26, 0, 0, Math.PI * 2);
		ctx.stroke();
	}
};
const textproc: Art = (ctx, cx, cy, lt, t, col, a) => {
	const w = 230, h = 280, x0 = cx - w / 2, y0 = cy - h / 2 + 5;
	const k = ramp(lt, 0, 0.45, ease);
	ctx.fillStyle = `rgba(6,26,36,${0.95 * a * k})`;
	ctx.fillRect(x0, y0, w, h * k);
	ctx.strokeStyle = c(col, 0.7 * a * k);
	ctx.lineWidth = 2;
	ctx.strokeRect(x0, y0, w, h * k);
	const scan = ramp(lt, 0.3, 1.5, easeInOut);
	const tags: RGB[] = [WORLD_COL[1], WORLD_COL[0], [150, 200, 255]];
	const r = mulberry(31);
	for (let i = 0; i < 10; i++) {
		const ly = y0 + 28 + i * 25;
		if (ly > y0 + h * k - 10) continue;
		const lw = 150 + r() * 40;
		const lx = x0 + w - 20 - lw; // RTL text lines
		ctx.fillStyle = `rgba(150,180,200,${0.35 * a})`;
		ctx.fillRect(lx, ly, lw, 7);
		// once the scan has passed: words become coloured tags
		const done = scan * (h - 20) > ly - y0;
		const ts = r() * (lw - 60), tw = 30 + r() * 40, tc = tags[Math.floor(r() * 3)];
		if (done && r() > 0.25) {
			const kk = ramp(lt, 0.3 + (i / 10) * 1.2, 0.55 + (i / 10) * 1.2, ease);
			ctx.fillStyle = c(tc, 0.85 * a * kk);
			ctx.fillRect(lx + ts, ly - 3, tw, 13);
			glow(ctx, lx + ts + tw / 2, ly + 3, 30, tc, 0.25 * a * kk);
		}
	}
	if (scan > 0 && scan < 1) {
		const sy = y0 + 10 + scan * (h - 20);
		ctx.fillStyle = c(hot(col), 0.8 * a);
		ctx.fillRect(x0 - 10, sy, w + 20, 3);
		glow(ctx, cx, sy, 160, col, 0.3 * a);
	}
};

// ---------------------------------------------------------------- 03 models
const language: Art = (ctx, cx, cy, lt, t, col, a) => {
	// tokens flow (right to left, as Hebrew reads) into a small neural network
	const layers = [4, 5, 3], lx = [cx + 20, cx - 70, cx - 160];
	const nodes: [number, number][][] = layers.map((n, L) => Array.from({length: n}, (_, i) => [lx[L], cy + (i - (n - 1) / 2) * 52] as [number, number]));
	const k = ramp(lt, 0, 0.5, ease);
	for (let L = 0; L < 2; L++)
		for (const p of nodes[L])
			for (const q of nodes[L + 1]) {
				const fl = 0.5 + 0.5 * Math.sin(t * 6 + p[1] * 0.05 + q[1] * 0.03 + L);
				ctx.strokeStyle = c(col, (0.12 + 0.35 * fl) * a * k);
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				ctx.moveTo(p[0], p[1]);
				ctx.lineTo(q[0], q[1]);
				ctx.stroke();
			}
	nodes.flat().forEach((p, i) => dot(ctx, p[0], p[1], 6, col, a * k * (0.6 + 0.4 * Math.sin(t * 5 + i))));
	glow(ctx, lx[2], cy, 110, col, 0.35 * a * k);
	const r = mulberry(9);
	for (let i = 0; i < 7; i++) {
		const ph = (t * 0.55 + i / 7) % 1;
		const x = mix(cx + 210, cx + 40, ph), y = cy + (r() - 0.5) * 200 * (1 - ph);
		const tw = 26 + r() * 30;
		ctx.fillStyle = c(col, 0.75 * a * Math.sin(Math.PI * ph) * ramp(lt, 0.15, 0.5));
		ctx.beginPath();
		ctx.roundRect(x - tw / 2, y - 8, tw, 16, 6);
		ctx.fill();
	}
};
const forecast: Art = (ctx, cx, cy, lt, t, col, a) => {
	const x0 = cx - 180, x1 = cx + 180, yb = cy + 110;
	const k = ramp(lt, 0, 0.4, ease);
	ctx.strokeStyle = `rgba(220,200,160,${0.35 * a * k})`;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(x0, cy - 130);
	ctx.lineTo(x0, yb);
	ctx.lineTo(x1, yb);
	ctx.stroke();
	const f = (u: number) => yb - 40 - u * 120 - Math.sin(u * 11) * 18;
	const split = 0.55;
	const hist = ramp(lt, 0.15, 0.8, ease) * split;
	ctx.strokeStyle = c([235, 225, 205], 0.9 * a);
	ctx.lineWidth = 3;
	ctx.beginPath();
	for (let u = 0; u <= hist; u += 0.01) {
		const x = mix(x0, x1, u);
		if (u === 0) ctx.moveTo(x, f(u));
		else ctx.lineTo(x, f(u));
	}
	ctx.stroke();
	// forecast: dashed projection inside a widening confidence cone
	const fc = ramp(lt, 0.75, 1.5, ease);
	if (fc > 0) {
		const ue = split + (1 - split) * fc;
		ctx.fillStyle = c(col, 0.22 * a);
		ctx.beginPath();
		for (let u = split; u <= ue; u += 0.01) ctx.lineTo(mix(x0, x1, u), f(u) - (u - split) * 140);
		for (let u = ue; u >= split; u -= 0.01) ctx.lineTo(mix(x0, x1, u), f(u) + (u - split) * 140);
		ctx.closePath();
		ctx.fill();
		ctx.save();
		ctx.setLineDash([10, 8]);
		ctx.strokeStyle = c(hot(col), 0.95 * a);
		ctx.lineWidth = 3.5;
		ctx.beginPath();
		for (let u = split; u <= ue; u += 0.01) ctx.lineTo(mix(x0, x1, u), f(u));
		ctx.stroke();
		ctx.restore();
		dot(ctx, mix(x0, x1, ue), f(ue), 6, col, a);
		glow(ctx, mix(x0, x1, ue), f(ue), 70, col, 0.5 * a);
	}
};
const precision: Art = (ctx, cx, cy, lt, t, col, a) => {
	const lock = ramp(lt, 0.1, 0.9, easeInOut);
	for (let i = 0; i < 3; i++) {
		const rad = mix(170 - i * 35, 95 - i * 28, lock);
		const rot = t * (i % 2 ? -1.4 : 1.1) * (1 - lock * 0.85) + i;
		ctx.strokeStyle = c(col, (0.5 + 0.4 * lock) * a);
		ctx.lineWidth = 3 - i * 0.6;
		for (let s = 0; s < 4; s++) {
			ctx.beginPath();
			ctx.arc(cx, cy, rad, rot + s * (Math.PI / 2), rot + s * (Math.PI / 2) + Math.PI / 3);
			ctx.stroke();
		}
	}
	ctx.strokeStyle = c(hot(col), 0.8 * a);
	ctx.lineWidth = 2;
	const arm = mix(160, 120, lock);
	for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
		ctx.beginPath();
		ctx.moveTo(cx + dx * 30, cy + dy * 30);
		ctx.lineTo(cx + dx * arm, cy + dy * arm);
		ctx.stroke();
	}
	const hit = ramp(lt, 0.85, 1.05);
	dot(ctx, cx, cy, 7 + hit * 3, col, a);
	if (hit > 0) {
		glow(ctx, cx, cy, 90 + (1 - Math.max(0, 1 - (lt - 0.85) / 0.6)) * 60, col, a * 0.7 * Math.max(0.35, 1 - (lt - 0.85) / 0.6));
		const ck = ramp(lt, 0.95, 1.35, ease);
		ctx.strokeStyle = c([255, 255, 255], 0.95 * a);
		ctx.lineWidth = 6;
		ctx.lineCap = 'round';
		ctx.beginPath();
		const p: [number, number][] = [[cx - 28, cy + 2], [cx - 8, cy + 22], [cx + 32, cy - 22]];
		ctx.moveTo(...p[0]);
		if (ck < 0.4) ctx.lineTo(mix(p[0][0], p[1][0], ck / 0.4), mix(p[0][1], p[1][1], ck / 0.4));
		else {
			ctx.lineTo(...p[1]);
			ctx.lineTo(mix(p[1][0], p[2][0], (ck - 0.4) / 0.6), mix(p[1][1], p[2][1], (ck - 0.4) / 0.6));
		}
		ctx.stroke();
		ctx.lineCap = 'butt';
	}
};

const ARTS: Art[][] = [
	[chip, clouds, compute],
	[pulse, lake, textproc],
	[language, forecast, precision],
];

export type WorldItem = {t: number; badge?: boolean};

/** one capability world: colour background, title, and three cards that appear on their narration words */
export const CapabilityWorld: React.FC<{idx: number; tin: number; tout: number; items: WorldItem[]; synthetic?: boolean}> = ({idx, tin, tout, items, synthetic}) => {
	const t = useT();
	const col = WORLD_COL[idx];
	const W = TXT.worlds[idx];
	const motes = useMemo(() => {
		const r = mulberry(60 + idx);
		return Array.from({length: 110}, () => ({x: r() * 1920, y: r() * 1080, v: 8 + r() * 30, s: 0.6 + r() * 1.8, ph: r() * 6.3}));
	}, [idx]);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (tt < tin - 0.05 || tt > tout + 0.05) return;
			ctx.globalCompositeOperation = 'lighter';
			// drifting motes in the world colour
			for (const m of motes) {
				const y = (((m.y - (tt - tin) * m.v) % 1080) + 1080) % 1080;
				dot(ctx, m.x + Math.sin(tt * 0.7 + m.ph) * 14, y, m.s, col, 0.25 + 0.2 * Math.sin(tt * 2 + m.ph));
			}
			items.forEach((it, i) => {
				const lt = tt - it.t;
				if (lt < -0.1) return;
				const a = ramp(lt, -0.1, 0.25) * (i < items.length - 1 && tt > (items[i + 1]?.t ?? 1e9) ? 0.7 : 1);
				ARTS[idx][i](ctx, CX[i], BOX.top + BOX.h / 2, Math.max(0, lt), tt, col, a);
			});
		},
		[tin, tout, items, idx, col, motes],
	);
	if (t < tin - 0.05 || t > tout + 0.05) return null;
	// arrive out of the dive (zoom settle + blur), leave by zooming through
	const k = ramp(t, tin, tin + 0.55, ease);
	const x = ramp(t, tout - 0.35, tout, easeIn);
	const scale = mix(1.3, 1, k) * (1 + x * 0.6);
	const blur = (1 - k) * 14 + x * 18;
	const op = ramp(t, tin, tin + 0.2) * (1 - x);
	const flash = Math.max(0, 1 - (t - tin) / 0.35);
	const accentText: React.CSSProperties = {color: 'transparent', backgroundImage: `linear-gradient(270deg, ${c(hot(col), 1)}, ${c(col, 1)})`, WebkitBackgroundClip: 'text', backgroundClip: 'text'};
	return (
		<AbsoluteFill style={{opacity: op}}>
			<AbsoluteFill style={{transform: `scale(${scale})`, filter: `blur(${blur.toFixed(2)}px)`}}>
				<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 50%, ${WORLD_BG[idx]} 0%, #02070c 78%)`}} />
				<CanvasLayer draw={draw} blend="normal" />
				{/* title */}
				<div style={{position: 'absolute', top: 95, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: FONT, transform: `translateY(${(1 - ramp(t, tin + 0.1, tin + 0.6, ease)) * 30}px)`, opacity: ramp(t, tin + 0.1, tin + 0.5)}}>
					<div style={{fontSize: 34, fontWeight: 300, letterSpacing: 6, color: c(col, 1)}}>0{idx + 1}</div>
					<div style={{fontSize: 92, fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, ...accentText}}>{W.title}</div>
				</div>
				{/* empty slots wait for their item, with a light sweep, so the world is never empty */}
				{items.map((it, i) => {
					const ga = ramp(t, tin + 0.25 + i * 0.08, tin + 0.6 + i * 0.08) * (1 - ramp(t, it.t - 0.1, it.t + 0.2));
					if (ga <= 0) return null;
					const sw = ((t - tin) * 0.8 + i * 0.25) % 1;
					return (
						<div key={`g${i}`} style={{position: 'absolute', left: CX[i] - BOX.w / 2, top: BOX.top, width: BOX.w, height: BOX.h, borderRadius: 26, border: `2px dashed ${c(col, 0.45)}`, opacity: ga, overflow: 'hidden', background: `linear-gradient(115deg, transparent ${sw * 160 - 40}%, ${c(col, 0.14)} ${sw * 160 - 20}%, transparent ${sw * 160}%)`}}>
							<div style={{position: 'absolute', top: '50%', left: 0, right: 0, textAlign: 'center', transform: 'translateY(-50%)', fontFamily: FONT, fontSize: 64, fontWeight: 200, color: c(col, 0.5)}}>0{i + 1}</div>
						</div>
					);
				})}
				{/* cards */}
				{items.map((it, i) => {
					const kk = ramp(t, it.t - 0.1, it.t + 0.4, ease);
					if (kk <= 0) return null;
					const later = i < items.length - 1 && t > items[i + 1].t;
					const dimK = later ? 0.72 : 1;
					return (
						<div key={i} style={{position: 'absolute', left: CX[i] - BOX.w / 2, top: BOX.top, width: BOX.w, opacity: kk * dimK, transform: `translateY(${(1 - kk) * 40}px) scale(${mix(0.92, 1, kk)})`}}>
							<div style={{height: BOX.h, borderRadius: 26, border: `2px solid ${c(col, later ? 0.3 : 0.7)}`, background: `linear-gradient(180deg, ${c(col, 0.08)} 0%, rgba(255,255,255,0.015) 100%)`, boxShadow: later ? 'none' : `0 0 40px ${c(col, 0.25)}, inset 0 0 30px ${c(col, 0.08)}`}} />
							<div style={{marginTop: 26, textAlign: 'center', direction: 'rtl', fontFamily: FONT, fontSize: 46, fontWeight: 800, color: '#F2FAFF', lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.7)'}}>{W.items[i]}</div>
							{it.badge && (
								<div style={{marginTop: 14, textAlign: 'center', direction: 'rtl', fontFamily: FONT}}>
									<span style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 18px', borderRadius: 30, border: '2px solid #F5B93A', background: 'rgba(3,10,22,0.6)', color: '#F5B93A', fontSize: 26, fontWeight: 700, opacity: ramp(t, it.t + 0.35, it.t + 0.6)}}>
										<span style={{width: 10, height: 10, borderRadius: 5, background: '#F5B93A', opacity: 0.6 + 0.4 * Math.sin(t * 6), boxShadow: '0 0 10px #F5B93A'}} />
										{TXT.status.inDev}
									</span>
								</div>
							)}
						</div>
					);
				})}
				{synthetic && <div style={{position: 'absolute', bottom: 34, left: 40, fontFamily: FONT, direction: 'rtl', fontSize: 20, color: 'rgba(220,240,255,0.55)', opacity: ramp(t, tin + 0.4, tin + 0.8)}}>{TXT.synthetic}</div>}
			</AbsoluteFill>
			{flash > 0 && <AbsoluteFill style={{background: c(hot(col), 0.28 * flash)}} />}
		</AbsoluteFill>
	);
};
