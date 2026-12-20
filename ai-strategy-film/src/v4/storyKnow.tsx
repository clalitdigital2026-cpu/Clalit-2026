/* v4.1: 0:11-0:28 rebuilt to be concrete and human (client: the abstract yellow wave and the "library city" did not read).
 * LifeLine: one man's medical life as a clear timeline (visits, tests, hospitalizations -> thousands of details -> one story).
 * KnowledgeWall: research, guidelines and treatments as three growing columns of documents that never stop updating.
 * All documents are blank synthetic shapes; no real data. */
import React, {useCallback, useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS, ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {FONT} from '../theme';
import {CanvasLayer, glowDot, mulberry} from '../components/Canvas';

type RGB = [number, number, number];
const CAT: {label: string; col: RGB}[] = [
	{label: 'ביקורים', col: [0, 200, 240]},
	{label: 'בדיקות', col: [24, 214, 150]},
	{label: 'אשפוזים', col: [245, 185, 58]},
];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

/** lower-third life timeline. times: [visits, tests, hospitalizations, thousands, oneStory]; RTL: time runs right -> left */
export const LifeLine: React.FC<{tin: number; tout: number; times: [number, number, number, number, number]}> = ({tin, tout, times}) => {
	const [tV, tT, tH, tK, tS] = times;
	const ev = useMemo(() => {
		const r = mulberry(303);
		// a few markers per category, spread over the line
		return CAT.flatMap((c, ci) => Array.from({length: 6}, (_, j) => ({ci, u: 0.06 + r() * 0.88, d: j * 0.07, main: j === 0})));
	}, []);
	const ticks = useMemo(() => {
		const r = mulberry(404);
		return Array.from({length: 700}, () => ({u: r(), h: 6 + r() * 30, d: r() * 0.9, g: Math.floor(r() * 3)}));
	}, []);
	const X0 = 1760, X1 = 160, Y = 905;
	const xs = (u: number) => mix(X0, X1, u);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			const a0 = ramp(t, tin, tin + 0.5) * (1 - ramp(t, tout - 0.6, tout, easeIn));
			// backdrop
			const g = ctx.createLinearGradient(0, 760, 0, 1080);
			g.addColorStop(0, 'rgba(2,8,18,0)');
			g.addColorStop(1, `rgba(2,8,18,${0.75 * a0})`);
			ctx.fillStyle = g;
			ctx.fillRect(0, 760, 1920, 320);
			const one = ramp(t, tS - 0.1, tS + 1.0, easeInOut); // ticks merge into one line
			const grow = ramp(t, tin, tin + 1.2, ease);
			// base line
			ctx.strokeStyle = `rgba(220,240,255,${0.45 * a0})`;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(X0, Y);
			ctx.lineTo(mix(X0, X1, grow), Y);
			ctx.stroke();
			// thousands of details
			for (const k of ticks) {
				const a = ramp(t, tK + k.d * 0.9, tK + k.d * 0.9 + 0.3) * a0 * (1 - one);
				if (a <= 0) continue;
				const x = xs(k.u);
				ctx.strokeStyle = rgba(CAT[k.g].col, 0.75 * a);
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.moveTo(x, Y - k.h);
				ctx.lineTo(x, Y + k.h * 0.4);
				ctx.stroke();
			}
			// event markers (category dots)
			const cat = [tV, tT, tH];
			for (const e of ev) {
				const a = ramp(t, cat[e.ci] + e.d, cat[e.ci] + e.d + 0.3) * a0 * (1 - one * 0.9);
				if (a <= 0) continue;
				glowDot(ctx, xs(e.u), Y, e.main ? 9 : 6, CAT[e.ci].col, a);
			}
			// one story: a single bright continuous line with light running along it
			if (one > 0) {
				const lg = ctx.createLinearGradient(X0, 0, X1, 0);
				lg.addColorStop(0, rgba([0, 200, 240], one * a0));
				lg.addColorStop(0.5, rgba([24, 214, 150], one * a0));
				lg.addColorStop(1, rgba([245, 185, 58], one * a0));
				ctx.strokeStyle = lg;
				ctx.lineWidth = 6;
				ctx.shadowColor = 'rgba(120,230,200,0.9)';
				ctx.shadowBlur = 24 * one;
				ctx.beginPath();
				ctx.moveTo(X0, Y);
				ctx.lineTo(X1, Y);
				ctx.stroke();
				ctx.shadowBlur = 0;
				const run = ((t - tS) * 0.55) % 1;
				glowDot(ctx, xs(run), Y, 16, [255, 245, 220], one * a0);
			}
		},
		[tin, tout, tV, tT, tH, tK, tS, ev, ticks],
	);
	return (
		<>
			<CanvasLayer draw={draw} blend="normal" />
			<LifeChips tin={tin} tout={tout} times={[tV, tT, tH]} merge={tS} />
		</>
	);
};

const ICON = (k: number, col: string) => {
	const st = {fill: 'none', stroke: col, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={40} height={40} viewBox="-30 -30 60 60">
			{k === 0 && <g {...st}><circle r={22} /><path d="M-10,0 H10 M0,-10 V10" /></g>}
			{k === 1 && <g {...st}><path d="M-24,2 H-12 L-6,-14 L2,16 L8,-4 L12,2 H24" /></g>}
			{k === 2 && <g {...st}><path d="M-24,12 V-14 M-24,4 H24 V14 M-16,-4 H4 a6,6 0 0 1 6,6 V4" /><circle cx={-14} cy={-6} r={4} /></g>}
		</svg>
	);
};

const LifeChips: React.FC<{tin: number; tout: number; times: number[]; merge: number}> = ({tin, tout, times, merge}) => {
	const {t} = useTime();
	if (t < tin || t > tout) return null;
	const out = 1 - ramp(t, merge - 0.2, merge + 0.6, easeIn);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', gap: 46, direction: 'rtl', fontFamily: FONT, opacity: out}}>
			{CAT.map((c, i) => {
				const k = ramp(t, times[i] - 0.1, times[i] + 0.45, ease);
				const col = rgba(c.col, 1);
				return (
					<div key={c.label} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 26px', borderRadius: 40, border: `2px solid ${col}`, background: 'rgba(3,12,26,0.7)', boxShadow: `0 0 26px ${rgba(c.col, 0.45)}`, opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${mix(0.85, 1, k)})`}}>
						{ICON(i, col)}
						<span style={{fontSize: 40, fontWeight: 700, color: '#f2faff'}}>{c.label}</span>
					</div>
				);
			})}
		</div>
	);
};

const useTime = () => ({t: useCurrentFrame() / FPS});

// ---------------------------------------------------------------- the world of medical knowledge
const COLS: {label: string; col: RGB; icon: number}[] = [
	{label: 'מחקרים', col: [0, 200, 240], icon: 0},
	{label: 'הנחיות', col: [24, 214, 150], icon: 1},
	{label: 'טיפולים', col: [245, 185, 58], icon: 2},
];
export const KnowledgeWall: React.FC<{tin: number; tout: number; evolve: number}> = ({tin, tout, evolve}) => {
	const cards = useMemo(() => {
		const r = mulberry(55);
		const out: {c: number; i: number; j: number; b: number; nw: number; l: number[]}[] = [];
		for (let c = 0; c < 3; c++)
			for (let j = 0; j < 40; j++)
				for (let i = 0; i < 6; i++) out.push({c, i, j, b: r() * 1.4 + j * 0.03, nw: r(), l: [0.5 + r() * 0.45, 0.4 + r() * 0.5, 0.3 + r() * 0.5]});
		return out;
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			const a0 = ramp(t, tin, tin + 0.4) * (1 - ramp(t, tout - 0.4, tout, easeIn));
			const bg = ctx.createRadialGradient(960, 420, 100, 960, 540, 1200);
			bg.addColorStop(0, `rgba(12,44,76,${a0})`);
			bg.addColorStop(1, `rgba(2,8,18,${a0})`);
			ctx.fillStyle = bg;
			ctx.fillRect(0, 0, 1920, 1080);
			const s = mix(0.95, 0.52, ramp(t, tin, tout, easeInOut));
			const CW = 120, CH = 150, G = 20, COLW = 6 * CW + 5 * G, CG = 160;
			const totalW = 3 * COLW + 2 * CG;
			ctx.save();
			ctx.translate(960, 250);
			ctx.scale(s, s);
			for (let c = 0; c < 3; c++) {
				// RTL: first column on the right
				const x0 = totalW / 2 - (c + 1) * COLW - c * CG;
				const col = COLS[c].col;
				ctx.globalAlpha = a0;
				ctx.fillStyle = rgba(col, 1);
				ctx.font = `800 84px Heebo`;
				ctx.textAlign = 'center';
				ctx.direction = 'rtl';
				ctx.fillText(COLS[c].label, x0 + COLW / 2, -60);
				ctx.fillRect(x0, -20, COLW, 5);
			}
			for (const k of cards) {
				const x0 = totalW / 2 - (k.c + 1) * COLW - k.c * CG + (5 - k.i) * (CW + G);
				const y0 = 30 + k.j * (CH + G);
				const born = ramp(t, tin + k.b * 0.9, tin + k.b * 0.9 + 0.35);
				if (born <= 0) continue;
				// "keeps evolving": after `evolve`, some cards light up as new
				const fresh = k.nw < 0.16 ? ramp(t, evolve + k.nw * 12, evolve + k.nw * 12 + 0.25) * (1 - ramp(t, evolve + k.nw * 12 + 0.8, evolve + k.nw * 12 + 1.6)) : 0;
				const col = COLS[k.c].col;
				ctx.globalAlpha = a0 * born;
				ctx.fillStyle = fresh > 0 ? rgba(col, 0.25 + 0.35 * fresh) : 'rgba(225,240,252,0.09)';
				ctx.strokeStyle = fresh > 0 ? rgba(col, 0.9) : 'rgba(200,228,250,0.32)';
				ctx.lineWidth = fresh > 0 ? 3 : 1.5;
				ctx.beginPath();
				ctx.roundRect(x0, y0 + (1 - born) * 20, CW, CH, 10);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = rgba(col, 0.85);
				ctx.fillRect(x0 + 14, y0 + 18 + (1 - born) * 20, CW * 0.35, 8);
				ctx.fillStyle = 'rgba(220,238,252,0.5)';
				k.l.forEach((v, li) => ctx.fillRect(x0 + 14, y0 + 44 + li * 22 + (1 - born) * 20, (CW - 28) * v, 6));
			}
			ctx.restore();
			ctx.globalAlpha = 1;
		},
		[cards, tin, tout, evolve],
	);
	return <CanvasLayer draw={draw} blend="normal" />;
};
