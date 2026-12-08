/* v3 body-scene graphics (S2-S7a). All diagrams, labels and data are drawn in code; every number-free
 * chart and document is a synthetic illustration. */
import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {C, FONT} from '../theme';
import {CanvasLayer, brandRGB, glowDot, mulberry, rgba} from '../components/Canvas';
import {useT} from './kit';
import {TXT} from './text';
import {WORLD_COL} from './worlds';

const GRAD = `linear-gradient(270deg, ${C.green}, ${C.cyan} 70%, ${C.electric})`;
const gradText: React.CSSProperties = {color: 'transparent', backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text'};
const vis = (t: number, a: number, b: number) => t >= a - 0.05 && t <= b + 0.05;
const life = (t: number, a: number, b: number, fi = 0.35, fo = 0.3) => ramp(t, a, a + fi) * (1 - ramp(t, b - fo, b, easeIn));

export const DarkBg: React.FC<{tin: number; tout: number; tone?: string}> = ({tin, tout, tone = '#0b2a44'}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	return <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 75% at 50% 45%, ${tone} 0%, #030a16 72%)`}} />;
};

/** small RTL label: eyebrow + title (+ optional subtitle), slides in */
export const Label: React.FC<{tin: number; tout: number; eyebrow?: string; title: string; sub?: string; x?: number; y?: number; size?: number; align?: 'right' | 'center'; eyebrowSize?: number}> = ({tin, tout, eyebrow, title, sub, x = 130, y = 760, size = 64, align = 'right', eyebrowSize = 30}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const k = ramp(t, tin, tin + 0.5, ease);
	return (
		<div style={{position: 'absolute', top: y, ...(align === 'right' ? {right: x, textAlign: 'right'} : {left: 0, right: 0, textAlign: 'center'}), direction: 'rtl', fontFamily: FONT, opacity: a, transform: `translateX(${(1 - k) * -40}px)`}}>
			{eyebrow && (
				<div style={{display: 'flex', alignItems: 'center', gap: 14, justifyContent: align === 'right' ? 'flex-start' : 'center', marginBottom: 10}}>
					<div style={{width: 5, height: 28, background: C.cyan, boxShadow: `0 0 14px ${C.cyan}`}} />
					<div style={{fontSize: eyebrowSize, fontWeight: 600, color: C.cyan, letterSpacing: 1, textShadow: '0 2px 16px rgba(0,0,0,0.8)'}}>{eyebrow}</div>
				</div>
			)}
			<div style={{fontSize: size, fontWeight: 800, color: C.ice, letterSpacing: -1, textShadow: '0 6px 40px rgba(0,0,0,0.7)'}}>{title}</div>
			{sub && <div style={{fontSize: size * 0.48, fontWeight: 400, color: 'rgba(235,248,255,0.85)', marginTop: 8, maxWidth: 900, textShadow: '0 4px 30px rgba(0,0,0,0.7)'}}>{sub}</div>}
		</div>
	);
};

/** status pill: "בפיתוח" (in development) / "בהטמעה" (in rollout) */
export const Badge: React.FC<{tin: number; tout: number; text: string; x?: number; y?: number; color?: string}> = ({tin, tout, text, x = 130, y = 690, color = '#F5B93A'}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin + 0.15, tout);
	const pulse = 0.6 + 0.4 * Math.sin(t * 6);
	return (
		<div style={{position: 'absolute', top: y, right: x, direction: 'rtl', fontFamily: FONT, opacity: a, transform: `scale(${mix(0.7, 1, ramp(t, tin + 0.15, tin + 0.45, ease))})`, transformOrigin: 'right center'}}>
			<div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 22px', borderRadius: 40, border: `2px solid ${color}`, background: 'rgba(3,10,22,0.6)', color, fontSize: 30, fontWeight: 700}}>
				<span style={{width: 12, height: 12, borderRadius: 6, background: color, opacity: pulse, boxShadow: `0 0 12px ${color}`}} />
				{text}
			</div>
		</div>
	);
};

export const SynthTag: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	return <div style={{position: 'absolute', bottom: 34, left: 40, fontFamily: FONT, direction: 'rtl', fontSize: 20, color: 'rgba(220,240,255,0.55)', opacity: life(t, tin, tout)}}>{TXT.synthetic}</div>;
};

// ---------------------------------------------------------------- S2: three capabilities as 3D objects
export type PillarKey = {t: number; focus: number}; // focus -1 = overview, 0..2 = capability
const PX = [1400, 960, 520]; // RTL: 01 on the right
const NAMES = TXT.pillars.names;

const drawInfra = (ctx: CanvasRenderingContext2D, cx: number, by: number, a: number, t: number, glow: number) => {
	for (let i = 0; i < 7; i++) {
		const y = by - i * 44, w = 150, d = 60;
		const lit = 0.5 + 0.5 * Math.sin(t * 5 - i * 0.9);
		ctx.fillStyle = `rgba(8,30,52,${0.85 * a})`;
		ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx, y + d * 0.5); ctx.lineTo(cx + w, y); ctx.lineTo(cx, y - d * 0.5); ctx.closePath(); ctx.fill();
		ctx.strokeStyle = rgba(brandRGB(0.6 + 0.3 * lit), (0.55 + 0.45 * glow) * a);
		ctx.lineWidth = 2; ctx.stroke();
		ctx.fillStyle = rgba(brandRGB(0.2), 0.7 * a * lit);
		for (let k = 0; k < 6; k++) ctx.fillRect(cx - 120 + k * 20, y + 10, 8, 4);
		ctx.strokeStyle = rgba(brandRGB(0.7), 0.35 * a);
		ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx - w, y + 36); ctx.lineTo(cx, y + d * 0.5 + 36); ctx.lineTo(cx + w, y + 36); ctx.lineTo(cx + w, y); ctx.stroke();
	}
};
const drawData = (ctx: CanvasRenderingContext2D, cx: number, by: number, a: number, t: number, glow: number, r: () => number) => {
	for (let i = 0; i < 260; i++) {
		const ph = (r() + t * (0.25 + r() * 0.3)) % 1;
		const ang = r() * Math.PI * 2 + t * 0.8;
		const rad = 40 + r() * 110;
		const x = cx + Math.cos(ang) * rad, y = by - ph * 320 + Math.sin(ang) * rad * 0.25;
		glowDot(ctx, x, y, 1.4 + r() * 2, brandRGB(r()), a * (0.5 + 0.5 * glow) * Math.sin(Math.PI * ph));
	}
	ctx.strokeStyle = rgba(brandRGB(0.5), 0.4 * a);
	ctx.lineWidth = 2;
	for (const yy of [by, by - 320]) { ctx.beginPath(); ctx.ellipse(cx, yy, 150, 38, 0, 0, Math.PI * 2); ctx.stroke(); }
};
const drawModels = (ctx: CanvasRenderingContext2D, cx: number, by: number, a: number, t: number, glow: number, r: () => number) => {
	// v3.3: models are amber-gold (their world colour)
	const am = (k: number): [number, number, number] => [mix(247, 255, k), mix(186, 226, k), mix(62, 150, k)];
	const pts: [number, number][] = [];
	for (let i = 0; i < 70; i++) {
		const ang = r() * Math.PI * 2 + t * 0.6 * (r() > 0.5 ? 1 : -1), h = r();
		pts.push([cx + Math.cos(ang) * 140 * Math.sin(Math.PI * h), by - h * 330]);
	}
	ctx.lineWidth = 1;
	for (let i = 0; i < pts.length; i++)
		for (let j = i + 1; j < pts.length; j++) {
			const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
			if (d < 70) { ctx.strokeStyle = rgba(am(0.3), (1 - d / 70) * 0.5 * a); ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); ctx.stroke(); }
		}
	pts.forEach((p, i) => glowDot(ctx, p[0], p[1], 2.4, am(((i * 7) % 10) / 10), a * (0.6 + 0.4 * glow * Math.max(0, Math.sin(t * 7 + i)))));
};

export const Pillars: React.FC<{tin: number; tout: number; ignite: number[]; keys: PillarKey[]; done?: number[]; focusPair?: [number, number]; dive?: {t: number; idx: number}; cards?: {t0: number; t1: number; idx: number; title: string; sub: string}[]}> = ({tin, tout, ignite, keys, done = [99999, 99999, 99999], focusPair, dive, cards = []}) => {
	const t = useT();
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			ctx.globalCompositeOperation = 'lighter';
			const r = mulberry(Math.floor(tt * 0) + 3);
			for (let i = 0; i < 3; i++) {
				const a = ramp(tt, ignite[i] - 0.1, ignite[i] + 0.4);
				if (a <= 0) continue;
				const g = ramp(tt, ignite[i], ignite[i] + 0.25) * (1 - ramp(tt, ignite[i] + 0.25, ignite[i] + 1.2));
				const base = 720;
				const halo = ctx.createRadialGradient(PX[i], base - 160, 0, PX[i], base - 160, 330);
				halo.addColorStop(0, rgba(WORLD_COL[i], 0.22 * a + 0.4 * g));
				halo.addColorStop(1, 'rgba(0,0,0,0)');
				ctx.fillStyle = halo; ctx.fillRect(PX[i] - 330, base - 490, 660, 660);
				if (i === 0) drawInfra(ctx, PX[i], base, a, tt, g);
				if (i === 1) drawData(ctx, PX[i], base, a, tt, g, mulberry(11));
				if (i === 2) drawModels(ctx, PX[i], base, a, tt, g, mulberry(23));
				// floor ring
				ctx.strokeStyle = rgba(WORLD_COL[i], 0.6 * a);
				ctx.lineWidth = 2.5;
				ctx.beginPath(); ctx.ellipse(PX[i], base + 60, 190, 44, 0, 0, Math.PI * 2); ctx.stroke();
			}
			void r;
		},
		[ignite],
	);
	if (!vis(t, tin, tout)) return null;
	// camera: interpolate between keyframes
	let fx = 960, sc = 1;
	const target = (k: PillarKey) => (k.focus < 0 ? [960, 1] : [PX[k.focus], 1.45]);
	let [px, ps] = target(keys[0]);
	for (const k of keys) {
		const [nx, ns] = target(k);
		const e = ramp(t, k.t, k.t + 0.9, easeInOut);
		px = mix(px, nx, e); ps = mix(ps, ns, e);
	}
	fx = px; sc = ps;
	let blur = 0;
	if (dive) {
		const d = ramp(t, dive.t - 0.7, dive.t, easeIn);
		fx = mix(fx, PX[dive.idx], d); sc *= 1 + d * 7; blur = d * 14;
	}
	const a = ramp(t, tin, tin + 0.3) * (1 - ramp(t, tout - 0.2, tout));
	const tx = 960 - fx * sc, ty = 540 - 600 * sc;
	return (
		<AbsoluteFill style={{opacity: a}}>
			<AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0', filter: `blur(${blur.toFixed(1)}px)`}}>
				<CanvasLayer draw={draw} />
				{[0, 1, 2].map((i) => {
					const la = ramp(t, ignite[i] + 0.1, ignite[i] + 0.5);
					const dim = focusPair && t > focusPair[0] && !focusPair.includes(i) ? 0.45 : 1;
					return (
						<div key={i} style={{position: 'absolute', left: PX[i] - 200, width: 400, top: 800, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: la * dim}}>
							<div style={{fontSize: 34, fontWeight: 300, color: rgba(WORLD_COL[i], 1), letterSpacing: 4}}>0{i + 1}</div>
							<div style={{fontSize: 60, fontWeight: 800, color: C.ice}}>
								{NAMES[i]}
								{t > done[i] && <span style={{...gradText, marginRight: 14, opacity: ramp(t, done[i], done[i] + 0.4)}}>✓</span>}
							</div>
						</div>
					);
				})}
				{focusPair && (
					<div style={{position: 'absolute', left: PX[1] - 180, width: PX[0] - PX[1] + 360, top: 975, direction: 'rtl', textAlign: 'center', fontFamily: FONT, opacity: ramp(t, focusPair[0], focusPair[0] + 0.5) * (1 - ramp(t, focusPair[1] - 0.3, focusPair[1]))}}>
						<div style={{height: 3, background: GRAD, width: `${100 * ramp(t, focusPair[0], focusPair[0] + 0.7, ease)}%`, margin: '0 auto 14px', boxShadow: `0 0 18px ${C.cyan}`}} />
						<div style={{fontSize: 40, fontWeight: 700, color: C.ice}}>
							01 + 02 = <span style={gradText}>{TXT.pillars.focus}</span>
						</div>
					</div>
				)}
			</AbsoluteFill>
			{cards.map((c, i) => (
				<Label key={i} tin={c.t0} tout={c.t1} eyebrow={`0${c.idx + 1}`} title={c.title} sub={c.sub} x={c.idx === 2 ? 1120 : 130} y={c.idx === 0 ? 200 : 180} size={72} />
			))}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3: cloud architecture (DGX on the side, three named clouds)
const cloudPath = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
	ctx.beginPath();
	ctx.arc(x - 70 * s, y + 10 * s, 45 * s, Math.PI * 0.5, Math.PI * 1.5);
	ctx.arc(x - 25 * s, y - 30 * s, 55 * s, Math.PI * 1.0, Math.PI * 1.85);
	ctx.arc(x + 45 * s, y - 15 * s, 50 * s, Math.PI * 1.25, Math.PI * 2.0);
	ctx.arc(x + 80 * s, y + 15 * s, 40 * s, Math.PI * 1.5, Math.PI * 0.5);
	ctx.closePath();
};
export const CloudDiagram: React.FC<{tin: number; tout: number; cloudT: number[]; nimbusT: number}> = ({tin, tout, cloudT, nimbusT}) => {
	const t = useT();
	const DGX: [number, number] = [330, 760];
	const CL: [number, number, string][] = [
		[1520, 330, TXT.infra.clouds[0]],
		[1090, 270, TXT.infra.clouds[1]],
		[660, 330, TXT.infra.clouds[2]],
	];
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			const a0 = life(tt, tin, tout);
			ctx.globalCompositeOperation = 'source-over';
			ctx.fillStyle = `rgba(2,10,22,${0.45 * a0})`;
			ctx.fillRect(0, 0, 1920, 1080);
			// on-prem AI Factory (DGX) at the lower left, not the centre
			const da = ramp(tt, tin, tin + 0.5) * a0;
			for (let i = 0; i < 4; i++) {
				ctx.fillStyle = `rgba(10,28,48,${0.95 * da})`;
				ctx.strokeStyle = rgba(brandRGB(0.7), 0.9 * da);
				ctx.lineWidth = 2;
				ctx.fillRect(DGX[0] - 130 + i * 66, DGX[1] - 120, 56, 170);
				ctx.strokeRect(DGX[0] - 130 + i * 66, DGX[1] - 120, 56, 170);
				for (let k = 0; k < 7; k++) {
					ctx.fillStyle = rgba(brandRGB(0.3), da * (0.4 + 0.6 * Math.max(0, Math.sin(tt * 6 + k + i * 2))));
					ctx.fillRect(DGX[0] - 122 + i * 66, DGX[1] - 108 + k * 22, 40, 5);
				}
			}
			ctx.globalCompositeOperation = 'lighter';
			CL.forEach(([x, y], i) => {
				const ca = ramp(tt, cloudT[i] - 0.15, cloudT[i] + 0.35, ease) * a0;
				if (ca <= 0) return;
				// connection DGX -> cloud with travelling pulses
				const sx = DGX[0] + 10, sy = DGX[1] - 130, ex = x, ey = y + 70;
				const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 120;
				const grow = ramp(tt, cloudT[i] - 0.1, cloudT[i] + 0.5, ease);
				ctx.strokeStyle = rgba(brandRGB(0.6), 0.55 * ca);
				ctx.lineWidth = 2.2;
				ctx.beginPath();
				for (let u = 0; u <= grow; u += 0.02) {
					const qx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex, qy = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey;
					if (u === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
				}
				ctx.stroke();
				for (let p = 0; p < 4; p++) {
					const u = ((tt * 0.6 + p / 4 + i * 0.13) % 1) * grow;
					const qx = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex, qy = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey;
					glowDot(ctx, qx, qy, 3.2, brandRGB(0.8), ca);
				}
				ctx.globalCompositeOperation = 'source-over';
				cloudPath(ctx, x, y, 1.25 * mix(0.6, 1, ca));
				ctx.fillStyle = `rgba(12,40,66,${0.75 * ca})`;
				ctx.fill();
				ctx.strokeStyle = rgba(brandRGB(0.65), 0.95 * ca);
				ctx.lineWidth = 2.5;
				ctx.stroke();
				ctx.globalCompositeOperation = 'lighter';
			});
		},
		[tin, tout, cloudT],
	);
	if (!vis(t, tin, tout)) return null;
	const a0 = life(t, tin, tout);
	return (
		<AbsoluteFill>
			<CanvasLayer draw={draw} blend="normal" />
			<div style={{position: 'absolute', left: DGX[0] - 200, width: 400, top: DGX[1] + 70, textAlign: 'center', fontFamily: FONT, direction: 'rtl', opacity: a0}}>
				<div style={{fontSize: 46, fontWeight: 800, color: C.ice}}>{TXT.infra.factory}</div>
				<div style={{fontSize: 30, fontWeight: 500, color: C.cyan}}>{TXT.infra.dgx}</div>
			</div>
			{CL.map(([x, y, n], i) => (
				<div key={n} style={{position: 'absolute', left: x - 220, width: 440, top: y - 22, textAlign: 'center', fontFamily: FONT, fontSize: n.length > 4 ? 30 : 44, fontWeight: 800, color: C.ice, opacity: ramp(t, cloudT[i] + 0.1, cloudT[i] + 0.45) * a0, textShadow: '0 2px 18px rgba(0,0,0,0.6)'}}>
					{n}
				</div>
			))}
			<div style={{position: 'absolute', left: 0, right: 0, top: 48, textAlign: 'center', fontFamily: FONT, direction: 'rtl', opacity: ramp(t, nimbusT, nimbusT + 0.5) * a0}}>
				<span style={{display: 'inline-block', padding: '8px 26px', borderRadius: 40, border: `1.5px solid ${C.cyan}`, background: 'rgba(3,10,22,0.55)', color: C.ice, fontSize: 30, fontWeight: 500}}>{TXT.infra.nimbus}</span>
			</div>
		</AbsoluteFill>
	);
};

/** S3: exploded view of the AI Factory stack (isometric plates separate, layers named from the deck) */
export const Exploded: React.FC<{tin: number; tout: number; labelT?: number[]}> = ({tin, tout, labelT}) => {
	const t = useT();
	const layers = TXT.infra.layers;
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (!vis(tt, tin, tout)) return;
			const a = life(tt, tin, tout);
			const ex = ramp(tt, tin + 0.5, tin + 1.6, easeInOut);
			const cx = 760, cy = 600;
			ctx.globalCompositeOperation = 'lighter';
			for (let i = 0; i < 5; i++) {
				const y = cy + 140 - i * mix(26, 95, ex);
				const w = 300, d = 150;
				const col = brandRGB(i / 4);
				ctx.fillStyle = rgba([6, 26, 46], 0.9 * a);
				ctx.globalCompositeOperation = 'source-over';
				ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx, y + d * 0.5); ctx.lineTo(cx + w, y); ctx.lineTo(cx, y - d * 0.5); ctx.closePath(); ctx.fill();
				ctx.globalCompositeOperation = 'lighter';
				ctx.strokeStyle = rgba(col, 0.9 * a); ctx.lineWidth = 2.5; ctx.stroke();
				for (let k = 0; k < 10; k++) {
					const u = (k + 0.5) / 10;
					glowDot(ctx, mix(cx - w * 0.7, cx + w * 0.1, u), y + mix(-d * 0.15, d * 0.25, u) , 2.2, col, a * (0.4 + 0.6 * Math.max(0, Math.sin(tt * 8 + k + i))));
				}
			}
			// vertical light core through the stack
			const g = ctx.createLinearGradient(cx, cy - 400, cx, cy + 200);
			g.addColorStop(0, 'rgba(0,200,240,0)'); g.addColorStop(0.5, `rgba(120,230,255,${0.5 * a * ex})`); g.addColorStop(1, 'rgba(0,200,240,0)');
			ctx.fillStyle = g; ctx.fillRect(cx - 4, cy - 400, 8, 600);
		},
		[tin, tout],
	);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const ex = ramp(t, tin + 0.5, tin + 1.6, easeInOut);
	const lt = (i: number) => labelT?.[i] ?? tin + 1.2 + i * 0.25;
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<CanvasLayer draw={draw} />
			<div style={{position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 96, fontWeight: 900, letterSpacing: 6, opacity: a, ...gradText}}>AI FACTORY</div>
			{layers.map((l, i) => {
				const y = 600 + 140 - (i * 2) * mix(26, 95, ex) - 20;
				return (
					<div key={l} style={{position: 'absolute', top: y, right: 150, direction: 'rtl', fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(t, lt(i), lt(i) + 0.4) * a}}>
						<div style={{fontSize: 40, fontWeight: 700, color: C.ice, whiteSpace: 'nowrap'}}>{l}</div>
						<div style={{width: 420 * ramp(t, lt(i), lt(i) + 0.5, ease), height: 2, background: GRAD}} />
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4: real-time pipeline (in development)
export const Pipeline: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (!vis(tt, tin, tout)) return;
			const a = life(tt, tin, tout);
			const lt = tt - tin;
			ctx.globalCompositeOperation = 'lighter';
			const src = [[1500, 380], [1580, 580], [1500, 780]];
			const dst: [number, number] = [420, 540];
			src.forEach(([sx, sy], i) => {
				glowDot(ctx, sx, sy, 16, brandRGB(0.2 + i * 0.2), a);
				ctx.strokeStyle = rgba(brandRGB(0.5), 0.25 * a); ctx.lineWidth = 2;
				ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(1100, sy, 900, 540, dst[0] + 120, 540); ctx.stroke();
				const r = mulberry(i + 4);
				for (let p = 0; p < 70; p++) {
					const u = (r() + lt * (0.35 + r() * 0.3)) % 1;
					const v = 1 - u;
					const x = v * v * v * sx + 3 * v * v * u * 1100 + 3 * v * u * u * 900 + u * u * u * (dst[0] + 120);
					const y = v * v * v * sy + 3 * v * v * u * sy + 3 * v * u * u * 540 + u * u * u * 540 + (r() - 0.5) * 18;
					glowDot(ctx, x, y, 1.5 + r() * 2, brandRGB(r()), a * Math.sin(Math.PI * u));
				}
			});
			ctx.globalCompositeOperation = 'source-over';
			cloudPath(ctx, dst[0], dst[1], 1.5);
			ctx.fillStyle = `rgba(12,40,66,${0.85 * a})`; ctx.fill();
			ctx.strokeStyle = rgba(brandRGB(0.7), a); ctx.lineWidth = 3; ctx.stroke();
		},
		[tin, tout],
	);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<CanvasLayer draw={draw} />
			<div style={{position: 'absolute', left: 300, width: 240, top: 640, textAlign: 'center', fontFamily: FONT, fontSize: 40, fontWeight: 800, color: C.ice, opacity: a}}>{TXT.data.cloud}</div>
			<div style={{position: 'absolute', right: 150, width: 300, top: 870, textAlign: 'center', fontFamily: FONT, fontSize: 30, color: C.cyan, opacity: a}}>{TXT.data.sources}</div>
			<Label tin={tin} tout={tout} eyebrow={TXT.data.eyebrow} title={TXT.data.pipeline} x={130} y={110} size={76} />
			<Badge tin={tin} tout={tout} text={TXT.status.inDev} x={130} y={268} />
		</AbsoluteFill>
	);
};

/** S4: unstructured (synthetic, text-free) document dissolves into structured insight: RAW DATA -> PROCESSING -> INSIGHTS */
export const DocToInsight: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	const lines = useMemo(() => {
		const r = mulberry(31);
		return Array.from({length: 16}, (_, i) => ({w: 0.55 + r() * 0.4, hi: [2, 5, 9, 13].includes(i) ? r() * 0.5 : -1}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (!vis(tt, tin, tout)) return;
			const a = life(tt, tin, tout);
			const lt = tt - tin;
			ctx.globalCompositeOperation = 'lighter';
			// processing core
			const k = ramp(tt, tin + 1.0, tin + 2.0);
			for (let i = 0; i < 3; i++) {
				ctx.strokeStyle = rgba(brandRGB(0.4 + i * 0.25), 0.7 * a * k);
				ctx.lineWidth = 3;
				ctx.beginPath(); ctx.arc(960, 560, 90 + i * 34, lt * (2 - i * 0.6), lt * (2 - i * 0.6) + Math.PI * 1.3); ctx.stroke();
			}
			// highlighted fragments fly doc -> core -> insight chips
			[0, 1, 2, 3].forEach((j) => {
				const st = tin + 0.9 + j * 0.25;
				const u1 = ramp(tt, st, st + 0.8, easeInOut), u2 = ramp(tt, st + 1.3, st + 2.0, easeInOut);
				if (u1 <= 0) return;
				const sx = 1460, sy = 330 + j * 120;
				const tx = 430, ty = 380 + j * 110;
				const x = u2 > 0 ? mix(960, tx, u2) : mix(sx, 960, u1), y = u2 > 0 ? mix(560, ty, u2) : mix(sy, 560, u1);
				glowDot(ctx, x, y, 8, brandRGB(j / 3), a * (u2 >= 1 ? 0 : 1));
			});
		},
		[tin, tout],
	);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const dissolve = ramp(t, tin + 1.6, tin + 3.0);
	const chips = TXT.data.chips;
	const stage = (s: string, x: number, on: number) => (
		<div style={{position: 'absolute', top: 150, left: x - 200, width: 400, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 800, letterSpacing: 4, color: t > on ? C.ice : 'rgba(200,230,255,0.35)', opacity: a}}>
			{s}
			<div style={{height: 3, marginTop: 10, background: t > on ? GRAD : 'rgba(255,255,255,0.15)'}} />
		</div>
	);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			{stage(TXT.data.stages[0], 1460, tin)}
			{stage(TXT.data.stages[1], 960, tin + 1.0)}
			{stage(TXT.data.stages[2], 430, tin + 2.0)}
			<div style={{position: 'absolute', left: 1260, top: 260, width: 400, height: 560, borderRadius: 10, background: 'rgba(235,245,255,0.92)', padding: '34px 30px', opacity: a * (1 - dissolve * 0.85), filter: `blur(${dissolve * 6}px)`, transform: `scale(${1 - dissolve * 0.1})`}}>
				{lines.map((l, i) => (
					<div key={i} style={{height: 12, width: `${l.w * 100}%`, marginLeft: 'auto', marginBottom: 20, borderRadius: 6, background: l.hi >= 0 && t > tin + 0.6 ? `linear-gradient(90deg, ${C.cyan}, ${C.green})` : 'rgba(40,60,80,0.35)'}} />
				))}
			</div>
			<CanvasLayer draw={draw} />
			{chips.map((c, i) => (
				<div key={c} style={{position: 'absolute', left: 250, top: 355 + i * 110, width: 360, direction: 'rtl', fontFamily: FONT, opacity: ramp(t, tin + 2.4 + i * 0.25, tin + 2.8 + i * 0.25) * a, transform: `translateX(${(1 - ramp(t, tin + 2.4 + i * 0.25, tin + 2.9 + i * 0.25, ease)) * 40}px)`}}>
					<div style={{padding: '14px 24px', borderRadius: 12, border: `1.5px solid ${C.cyan}`, background: 'rgba(3,20,40,0.7)', color: C.ice, fontSize: 34, fontWeight: 700, textAlign: 'right'}}>{c}</div>
				</div>
			))}
			<SynthTag tin={tin} tout={tout} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S5
export const LayerStack: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const L = TXT.models.stack.map((n, i) => [n, i / 2] as const);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			{L.map(([n, c], i) => {
				const k = ramp(t, tin + i * 0.28, tin + i * 0.28 + 0.45, ease);
				const top = i === 2;
				return (
					<div key={n} style={{position: 'absolute', left: 460, width: 1000, top: 700 - i * 190 - (1 - k) * 120, height: 150, opacity: k * a, transform: 'perspective(1200px) rotateX(48deg)', borderRadius: 18, border: `2px solid ${rgba(brandRGB(c), 0.9)}`, background: top ? `linear-gradient(90deg, rgba(0,166,81,0.35), rgba(0,174,239,0.45))` : 'rgba(8,30,52,0.85)', boxShadow: top ? `0 0 60px ${C.cyan}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, direction: 'rtl', fontSize: 62, fontWeight: 800, color: C.ice}}>
						{n}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

export const Prediction: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (!vis(tt, tin, tout)) return;
			const a = life(tt, tin, tout);
			const k = ramp(tt, tin + 0.2, tin + 1.4, easeInOut);
			const X0 = 260, X1 = 1660, NOW = 0.62, Y = (u: number) => 700 - 230 * (0.35 + 0.25 * Math.sin(u * 7) * 0.4 + u * 0.55 + 0.1 * Math.sin(u * 19));
			ctx.strokeStyle = `rgba(160,200,230,${0.18 * a})`; ctx.lineWidth = 1;
			for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(X0, 330 + i * 80); ctx.lineTo(X1, 330 + i * 80); ctx.stroke(); }
			ctx.globalCompositeOperation = 'lighter';
			// history (solid)
			ctx.strokeStyle = rgba(brandRGB(0.6), a); ctx.lineWidth = 4; ctx.beginPath();
			for (let u = 0; u <= Math.min(NOW, k); u += 0.005) { const x = mix(X0, X1, u); if (u === 0) ctx.moveTo(x, Y(u)); else ctx.lineTo(x, Y(u)); }
			ctx.stroke();
			// forecast (band + dashed)
			if (k > NOW) {
				ctx.fillStyle = rgba(brandRGB(0.2), 0.18 * a);
				ctx.beginPath();
				for (let u = NOW; u <= k; u += 0.005) ctx.lineTo(mix(X0, X1, u), Y(u) - (u - NOW) * 260);
				for (let u = k; u >= NOW; u -= 0.005) ctx.lineTo(mix(X0, X1, u), Y(u) + (u - NOW) * 260);
				ctx.fill();
				ctx.setLineDash([14, 10]); ctx.strokeStyle = rgba(brandRGB(0.1), a); ctx.beginPath();
				for (let u = NOW; u <= k; u += 0.005) ctx.lineTo(mix(X0, X1, u), Y(u));
				ctx.stroke(); ctx.setLineDash([]);
			}
			ctx.strokeStyle = `rgba(230,250,255,${0.6 * a})`; ctx.lineWidth = 2;
			ctx.beginPath(); ctx.moveTo(mix(X0, X1, NOW), 300); ctx.lineTo(mix(X0, X1, NOW), 760); ctx.stroke();
			glowDot(ctx, mix(X0, X1, Math.min(k, NOW)), Y(Math.min(k, NOW)), 7, [200, 250, 255], a);
		},
		[tin, tout],
	);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<CanvasLayer draw={draw} />
			<div style={{position: 'absolute', left: 260 + 1400 * 0.62 - 80, width: 160, top: 770, textAlign: 'center', fontFamily: FONT, fontSize: 28, color: C.ice, opacity: a}}>{TXT.models.today}</div>
			<div style={{position: 'absolute', left: 260 + 1400 * 0.82 - 100, width: 200, top: 770, textAlign: 'center', fontFamily: FONT, fontSize: 28, color: C.cyan, opacity: a * ramp(t, tin + 1.0, tin + 1.4)}}>{TXT.models.forecast}</div>
			<Label tin={tin} tout={tout} eyebrow={TXT.models.eyebrow} title={TXT.models.prediction} x={130} y={120} size={70} />
			<SynthTag tin={tin} tout={tout} />
		</AbsoluteFill>
	);
};

export const VisitSummary: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	const long = useMemo(() => {
		const r = mulberry(41);
		return Array.from({length: 22}, () => 0.45 + r() * 0.5);
	}, []);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const k = ramp(t, tin + 0.5, tin + 1.5, easeInOut);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<div style={{position: 'absolute', left: mix(1150, 1220, k), top: mix(150, 330, k), width: 520, height: mix(780, 420, k), overflow: 'hidden', borderRadius: 14, background: 'rgba(230,242,252,0.08)', border: '1px solid rgba(200,230,255,0.25)', padding: 28, opacity: a * (1 - k * 0.7)}}>
				{long.map((w, i) => <div key={i} style={{height: 10, width: `${w * 100}%`, marginLeft: 'auto', marginBottom: 22, borderRadius: 5, background: 'rgba(200,225,245,0.35)'}} />)}
			</div>
			<div style={{position: 'absolute', left: 330, top: 330, width: 640, borderRadius: 18, border: `2px solid ${C.cyan}`, background: 'rgba(3,20,40,0.85)', boxShadow: `0 0 50px rgba(0,174,239,0.35)`, padding: '30px 36px', direction: 'rtl', fontFamily: FONT, opacity: a * ramp(t, tin + 1.1, tin + 1.5), transform: `translateX(${(1 - ramp(t, tin + 1.1, tin + 1.6, ease)) * 60}px)`}}>
				<div style={{fontSize: 44, fontWeight: 800, color: C.ice, marginBottom: 24}}>{TXT.models.visitTitle}</div>
				{[0.92, 0.78, 0.86].map((w, i) => (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22, opacity: ramp(t, tin + 1.4 + i * 0.2, tin + 1.7 + i * 0.2)}}>
						<div style={{width: 14, height: 14, borderRadius: 7, background: GRAD}} />
						<div style={{height: 12, width: `${w * 85}%`, borderRadius: 6, background: 'rgba(220,240,255,0.7)'}} />
					</div>
				))}
				<div style={{fontSize: 26, color: C.cyan, marginTop: 10, opacity: ramp(t, tin + 2.0, tin + 2.4)}}>{TXT.models.visitNote}</div>
			</div>
			<Label tin={tin} tout={tout} eyebrow={TXT.models.eyebrow} title={TXT.models.visitLabel} x={130} y={110} size={62} />
			<SynthTag tin={tin} tout={tout} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S6: tool reveals (names in type, abstract emblems: no vendor logos)
const Emblem: React.FC<{kind: number; size: number; t: number}> = ({kind, size, t}) => {
	const s = size;
	const rot = t * 40;
	const stroke = {fill: 'none', stroke: 'url(#eg)', strokeWidth: 6} as const;
	return (
		<svg width={s} height={s} viewBox="-100 -100 200 200" style={{overflow: 'visible', filter: 'drop-shadow(0 0 18px rgba(0,200,240,0.6))'}}>
			<defs>
				<linearGradient id="eg" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={C.green} />
					<stop offset="1" stopColor={C.electric} />
				</linearGradient>
			</defs>
			{kind === 0 && <path d="M0,-80 C8,-20 20,-8 80,0 C20,8 8,20 0,80 C-8,20 -20,8 -80,0 C-20,-8 -8,-20 0,-80Z" {...stroke} transform={`rotate(${rot * 0.3})`} />}
			{kind === 1 && <g transform={`rotate(${rot * 0.4})`}><ellipse rx="78" ry="38" {...stroke} /><ellipse rx="78" ry="38" {...stroke} transform="rotate(60)" /><ellipse rx="78" ry="38" {...stroke} transform="rotate(120)" /></g>}
			{kind === 2 && <polygon points="0,-80 70,-40 70,40 0,80 -70,40 -70,-40" {...stroke} transform={`rotate(${rot * 0.25})`} />}
			{kind === 3 && <g><circle r="70" {...stroke} /><circle r="12" fill="url(#eg)" cx={Math.cos((rot * Math.PI) / 90) * 70} cy={Math.sin((rot * Math.PI) / 90) * 70} /><path d="M0,40 L0,-40 M-22,-18 L0,-40 L22,-18" {...stroke} /></g>}
		</svg>
	);
};

export const ToolReveal: React.FC<{tin: number; tout: number; name: string; kind: number; lane: string}> = ({tin, tout, name, kind, lane}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout, 0.12, 0.15);
	const k = ramp(t, tin, tin + 0.4, ease);
	const sweep = ramp(t, tin + 0.1, tin + 0.9);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} tone="#0d3050" />
			<AbsoluteFill style={{background: `linear-gradient(100deg, transparent ${sweep * 140 - 40}%, rgba(200,245,255,0.12) ${sweep * 140 - 25}%, transparent ${sweep * 140 - 10}%)`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a, transform: `scale(${mix(1.25, 1, k)})`, filter: `blur(${((1 - k) * 10).toFixed(1)}px)`}}>
				<Emblem kind={kind} size={190} t={t - tin} />
				<div style={{fontFamily: FONT, fontSize: 130, fontWeight: 800, color: C.ice, letterSpacing: -2, marginTop: 30, direction: 'ltr'}}>{name}</div>
				<div style={{fontFamily: FONT, fontSize: 36, fontWeight: 500, color: C.cyan, direction: 'rtl', marginTop: 4}}>{lane}</div>
			</div>
		</AbsoluteFill>
	);
};

export const ToolPair: React.FC<{tin: number; tout: number; names: [string, string]; kinds: [number, number]; lane: string; caption: string}> = ({tin, tout, names, kinds, lane, caption}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: a}}>
				<div style={{fontSize: 40, fontWeight: 500, color: C.cyan}}>{lane}</div>
			</div>
			{names.map((n, i) => {
				const k = ramp(t, tin + i * 0.15, tin + 0.5 + i * 0.15, ease);
				return (
					<div key={n} style={{position: 'absolute', top: 260, left: i === 0 ? 1000 : 300, width: 620, height: 420, borderRadius: 24, border: '1.5px solid rgba(120,220,255,0.45)', background: 'linear-gradient(160deg, rgba(16,50,80,0.75), rgba(3,12,24,0.8))', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: a * k, transform: `translateY(${(1 - k) * 60}px)`}}>
						<Emblem kind={kinds[i]} size={130} t={t - tin} />
						<div style={{fontFamily: FONT, fontSize: 64, fontWeight: 800, color: C.ice, marginTop: 26, direction: 'ltr'}}>{n}</div>
					</div>
				);
			})}
			<div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: FONT, fontSize: 52, fontWeight: 700, color: C.ice, opacity: a * ramp(t, tin + 0.6, tin + 1.0)}}>{caption}</div>
			<Badge tin={tin} tout={tout} text={TXT.status.rollout} x={830} y={880} color={C.green} />
		</AbsoluteFill>
	);
};

export const Lanes: React.FC<{tin: number; tout: number; split: number}> = ({tin, tout, split}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	const k = ramp(t, split, split + 0.6, ease);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			{TXT.tools.lanes.map((l, i) => (
				<div key={l} style={{position: 'absolute', top: 560, left: i === 0 ? 1010 : 330, width: 580, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: a * k, transform: `translateY(${(1 - k) * 40}px)`}}>
					<div style={{height: 3, background: GRAD, marginBottom: 20}} />
					<div style={{fontSize: 54, fontWeight: 800, color: C.ice}}>{l}</div>
				</div>
			))}
		</AbsoluteFill>
	);
};

export const BeforeAfter: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (!vis(tt, tin, tout)) return;
			const a = life(tt, tin, tout);
			const r = mulberry(5);
			// before (right half, RTL first): tangled manual path
			ctx.strokeStyle = `rgba(180,200,220,${0.5 * a})`; ctx.lineWidth = 3;
			ctx.beginPath(); ctx.moveTo(1700, 350);
			for (let i = 0; i < 26; i++) ctx.lineTo(1080 + r() * 600, 330 + r() * 420);
			ctx.stroke();
			// after (left half): clean flow of three steps
			const k = ramp(tt, tin + 0.6, tin + 1.6, easeInOut);
			ctx.globalCompositeOperation = 'lighter';
			ctx.strokeStyle = rgba(brandRGB(0.6), a); ctx.lineWidth = 5;
			ctx.beginPath(); ctx.moveTo(820, 540); ctx.lineTo(mix(820, 260, k), 540); ctx.stroke();
			[820, 540, 260].forEach((x, i) => { if (k >= i / 2 - 0.01) glowDot(ctx, x, 540, 14, brandRGB(i / 2), a); });
		},
		[tin, tout],
	);
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout);
	return (
		<AbsoluteFill>
			<DarkBg tin={tin} tout={tout} />
			<div style={{position: 'absolute', left: 959, top: 200, width: 2, height: 680, background: 'rgba(200,230,255,0.25)', opacity: a}} />
			<CanvasLayer draw={draw} />
			<div style={{position: 'absolute', right: 0, width: 960, top: 150, textAlign: 'center', fontFamily: FONT, fontSize: 56, fontWeight: 300, color: 'rgba(220,235,250,0.75)', opacity: a}}>{TXT.models.before}</div>
			<div style={{position: 'absolute', left: 0, width: 960, top: 150, textAlign: 'center', fontFamily: FONT, fontSize: 56, fontWeight: 800, opacity: a, ...gradText}}>{TXT.models.after}</div>
		</AbsoluteFill>
	);
};
