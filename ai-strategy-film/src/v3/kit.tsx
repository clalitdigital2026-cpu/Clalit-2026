/* v3 "THE REVOLUTION IS HERE" toolkit: fast cinematic clips, slam typography, and the code layers
 * (data tunnel, neural sphere, converging streams, logo particles). All text and logos are drawn in code. */
import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS, ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {C, FONT} from '../theme';
import {CanvasLayer, V3, brandRGB, glowDot, mulberry, project, rgba} from '../components/Canvas';
import {drawStream, Path} from '../components/EnergyStream';
import logo from '../logoPoints.json';

export const useT = () => useCurrentFrame() / FPS;

// ---------------------------------------------------------------- video clip with trailer-style motion
export type ClipEnter = 'cut' | 'flash' | 'whip' | 'glitch' | 'iris' | 'fade';
export type ClipProps = {
	src: string;
	from: number;
	to: number;
	startAt?: number;
	rate?: number;
	zoom?: [number, number];
	pan?: [number, number, number, number];
	enter?: ClipEnter;
	exit?: 'cut' | 'zoomThrough' | 'fade';
	grade?: 'cool' | 'bright' | 'warm' | 'deep';
	dim?: number;
	blur?: number;
	punch?: number; // scale kick on the cut (beat accent)
	tail?: number;
	irisAt?: [number, number];
	fadeDur?: number; // length of the 'fade' entrance (default 0.5s)
	glowIn?: number; // v3.2: enter over-exposed and settle (emerging out of light)
};
const GRADE: Record<string, string> = {
	cool: 'saturate(1.02) contrast(1.1) brightness(0.98)',
	bright: 'saturate(1.05) contrast(1.06) brightness(1.04)',
	warm: 'saturate(1.06) contrast(1.05) brightness(1.02) sepia(0.05)',
	deep: 'saturate(0.9) contrast(1.15) brightness(0.8)',
};

const ClipInner: React.FC<ClipProps> = (p) => {
	const t = useT();
	const len = p.to - p.from;
	const k = Math.min(1, t / (len + (p.tail ?? 0)));
	const punch = (p.punch ?? 0.06) * (1 - ramp(t, 0, 0.35, ease));
	let z = mix(p.zoom?.[0] ?? 1.02, p.zoom?.[1] ?? 1.1, k) + punch;
	let blur = p.blur ?? 0;
	let opacity = 1;
	let clip: string | undefined;
	let tx = 0;
	const e = p.enter ?? 'cut';
	if (e === 'whip') {
		const w = 1 - ramp(t, 0, 0.28, ease);
		tx = w * 40;
		blur += w * 28;
	}
	if (e === 'fade') opacity = p.fadeDur ? ramp(t, 0, p.fadeDur, easeInOut) : ramp(t, 0, 0.5);
	if (e === 'iris') {
		const [cx, cy] = p.irisAt ?? [50, 50];
		clip = `circle(${mix(0, 120, ramp(t, 0, 0.55, easeInOut))}% at ${cx}% ${cy}%)`;
	}
	if (p.exit === 'zoomThrough') {
		const x = ramp(t, len - 0.35, len + 0.05, easeIn);
		z *= 1 + x * 1.6;
		blur += x * 20;
	}
	if (p.exit === 'fade') opacity *= 1 - ramp(t, len - 0.4, len + (p.tail ?? 0));
	const px = mix(p.pan?.[0] ?? 0, p.pan?.[2] ?? 0, easeInOut(k));
	const py = mix(p.pan?.[1] ?? 0, p.pan?.[3] ?? 0, easeInOut(k));
	const flash = e === 'flash' ? 1 - ramp(t, 0, 0.3) : 0;
	const glitch = e === 'glitch' && t < 0.22;
	const video = (
		<OffthreadVideo
			src={staticFile(p.src.includes('/') ? `${p.src}.mp4` : `v3/grok/${p.src}.mp4`)}
			startFrom={Math.round((p.startAt ?? 0) * FPS)}
			playbackRate={p.rate ?? 1}
			muted
			style={{width: '100%', height: '100%', objectFit: 'cover'}}
		/>
	);
	return (
		<AbsoluteFill style={{opacity, clipPath: clip, overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{transform: `translate(${px + tx}%, ${py}%) scale(${z})`, filter: `${GRADE[p.grade ?? 'cool']} blur(${blur.toFixed(2)}px) brightness(${((1 - (p.dim ?? 0)) * (1 + (p.glowIn ?? 0) * (1 - ramp(t, 0, (p.fadeDur ?? 0.5) * 1.6, easeInOut)))).toFixed(3)})`}}>
				{video}
			</AbsoluteFill>
			{glitch &&
				[0, 1, 2].map((i) => {
					const r = mulberry(Math.floor(t * 60) * 7 + i);
					const y0 = r() * 90;
					return (
						<AbsoluteFill key={i} style={{clipPath: `inset(${y0}% 0 ${100 - y0 - 6 - r() * 10}% 0)`, transform: `translateX(${(r() - 0.5) * 80}px) scale(${z})`, mixBlendMode: 'screen', filter: `hue-rotate(${i * 120}deg) saturate(2)`}}>
							{video}
						</AbsoluteFill>
					);
				})}
			{flash > 0 && <AbsoluteFill style={{background: `rgba(225,250,255,${flash})`}} />}
		</AbsoluteFill>
	);
};

export const Clip: React.FC<ClipProps> = (p) => (
	<Sequence from={Math.round(p.from * FPS)} durationInFrames={Math.max(1, Math.round((p.to - p.from + (p.tail ?? 0)) * FPS))} layout="none">
		<ClipInner {...p} />
	</Sequence>
);

// ---------------------------------------------------------------- typography
const gradText: React.CSSProperties = {
	color: 'transparent',
	backgroundImage: `linear-gradient(270deg, ${C.green}, ${C.cyan} 65%, ${C.electric})`,
	WebkitBackgroundClip: 'text',
	backgroundClip: 'text',
};

/** Huge title that slams in (scale + blur + chromatic split) and blows out toward camera. */
export const Slam: React.FC<{lines: {text: string; size: number; weight?: number; accent?: string[]; ltr?: boolean}[]; tin: number; tout: number; y?: number; gap?: number}> = ({lines, tin, tout, y = 540, gap = 0}) => {
	const t = useT();
	if (t < tin || t > tout + 0.05) return null;
	const k = ramp(t, tin, tin + 0.32, ease);
	const out = ramp(t, tout - 0.28, tout, easeIn);
	const s = mix(1.45, 1, k) * (1 + out * 0.9) * (1 + (t - tin) * 0.025);
	const split = (1 - ramp(t, tin, tin + 0.4)) * 14 + out * 18;
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', direction: 'rtl'}}>
			<div style={{position: 'absolute', top: y, left: 0, right: 0, transform: `translateY(-50%) scale(${s})`, opacity: ramp(t, tin, tin + 0.12) * (1 - out), filter: `blur(${((1 - k) * 16 + out * 12).toFixed(2)}px)`, textAlign: 'center', fontFamily: FONT}}>
				{lines.map((l, i) => (
					<div key={i} style={{direction: l.ltr ? 'ltr' : 'rtl', fontSize: l.size, fontWeight: l.weight ?? 900, lineHeight: 1.02, letterSpacing: -2, marginTop: i ? gap : 0, color: C.ice, textShadow: `${split}px 0 0 rgba(0,174,239,0.55), ${-split}px 0 0 rgba(0,166,81,0.55), 0 10px 60px rgba(0,0,0,0.6)`}}>
						{l.text.split(' ').map((w, j) => (
							<span key={j} style={{display: 'inline-block', marginLeft: l.size * 0.22, unicodeBidi: 'isolate', ...(l.accent?.some((a) => w.includes(a)) ? {...gradText, textShadow: 'none', filter: 'drop-shadow(0 0 30px rgba(0,200,240,0.45))'} : {})}}>
								{w}
							</span>
						))}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

/** Glitch headline: per-letter digital scramble that resolves into the real words. */
const GLYPHS = 'אבגדהוזחטיכלמנסעפצקרשת01';
export const GlitchTitle: React.FC<{text: string; tin: number; tout: number; size?: number; accent?: string[]; y?: number}> = ({text, tin, tout, size = 170, accent = [], y = 540}) => {
	const t = useT();
	if (t < tin || t > tout + 0.05) return null;
	const out = ramp(t, tout - 0.2, tout, easeIn);
	const r = mulberry(Math.floor(t * 30) + 11);
	let idx = 0;
	const words = text.split(' ');
	const total = text.replace(/ /g, '').length;
	return (
		<AbsoluteFill style={{direction: 'rtl'}}>
			<div style={{position: 'absolute', top: y, left: 0, right: 0, transform: `translateY(-50%) translateX(${out * -60}px)`, textAlign: 'center', fontFamily: FONT, fontSize: size, fontWeight: 900, letterSpacing: -2, color: C.ice, opacity: 1 - out, textShadow: `4px 0 0 rgba(0,174,239,${0.6 * (1 - ramp(t, tin, tin + 0.5))}), -4px 0 0 rgba(0,166,81,0.6)`}}>
				{words.map((w, j) => (
					<span key={j} style={{display: 'inline-block', marginLeft: size * 0.22, unicodeBidi: 'isolate', ...(accent.some((a) => w.includes(a)) ? gradText : {})}}>
						{[...w].map((ch, c) => {
							const i = idx++;
							const settle = tin + 0.05 + (i / total) * 0.4;
							const shown = t >= settle ? ch : t >= tin + (i / total) * 0.2 ? GLYPHS[Math.floor(r() * GLYPHS.length)] : ' ';
							return <span key={c}>{shown}</span>;
						})}
					</span>
				))}
			</div>
			<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 4px)', opacity: 0.35 * (1 - ramp(t, tin, tin + 0.6)), mixBlendMode: 'multiply'}} />
		</AbsoluteFill>
	);
};

/** Word-synced line (each word lands on its spoken time). */
export const Line: React.FC<{words: string[]; times: number[]; tout: number; size?: number; weight?: number; y?: number; accent?: string[]; color?: string; align?: 'center' | 'right'; x?: number}> = ({words, times, tout, size = 120, weight = 800, y = 540, accent = [], color = C.ice, align = 'center', x = 140}) => {
	const t = useT();
	if (t < times[0] - 0.15 || t > tout + 0.05) return null;
	const out = ramp(t, tout - 0.25, tout, easeIn);
	return (
		<div style={{position: 'absolute', top: y, ...(align === 'center' ? {left: 0, right: 0, textAlign: 'center'} : {right: x, textAlign: 'right'}), transform: 'translateY(-50%)', direction: 'rtl', fontFamily: FONT, fontSize: size, fontWeight: weight, letterSpacing: -1.5, lineHeight: 1.05}}>
			{words.map((w, i) => {
				const k = ramp(t, times[i] - 0.12, times[i] + 0.22, ease);
				return (
					<span key={i} style={{display: 'inline-block', marginLeft: size * 0.24, unicodeBidi: 'isolate', opacity: k * (1 - out), transform: `translateY(${(1 - k) * size * 0.35}px) scale(${mix(1.25, 1, k)})`, filter: `blur(${((1 - k) * 10 + out * 10).toFixed(2)}px)`, color, textShadow: '0 6px 40px rgba(0,0,0,0.65)', ...(accent.some((a) => w.includes(a)) ? {...gradText, textShadow: 'none'} : {})}}>
						{w}
					</span>
				);
			})}
		</div>
	);
};

// ---------------------------------------------------------------- code layers
/** forward dive through a tunnel of streaming data (motif: AI world -> infrastructure) */
export const DataTunnel: React.FC<{tin: number; tout: number; speed?: number}> = ({tin, tout, speed = 2600}) => {
	const pts = useMemo(() => {
		const r = mulberry(5);
		return Array.from({length: 900}, () => ({a: r() * Math.PI * 2, rad: 260 + r() * 520, z: r() * 4000, len: 40 + r() * 260, c: r()}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			const lt = t - tin;
			const g = ctx.createRadialGradient(960, 540, 0, 960, 540, 900);
			g.addColorStop(0, 'rgba(0,60,90,0.9)');
			g.addColorStop(1, 'rgba(2,8,18,1)');
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, 1920, 1080);
			ctx.globalCompositeOperation = 'lighter';
			const camZ = lt * speed * (1 + lt * 0.6);
			const twist = lt * 0.5;
			for (const p of pts) {
				const z = ((p.z - camZ) % 4000 + 4000) % 4000 + 20;
				const a = p.a + twist;
				const x = Math.cos(a) * p.rad, y = Math.sin(a) * p.rad * 0.75;
				const s0 = 700 / z, s1 = 700 / (z + p.len);
				const fade = Math.min(1, (4000 - z) / 1200) * ramp(t, tin, tin + 0.3);
				ctx.strokeStyle = rgba(brandRGB(p.c), 0.8 * fade);
				ctx.lineWidth = Math.max(0.6, 3 * s0);
				ctx.beginPath();
				ctx.moveTo(960 + x * s0, 540 + y * s0);
				ctx.lineTo(960 + x * s1, 540 + y * s1);
				ctx.stroke();
			}
			const core = ctx.createRadialGradient(960, 540, 0, 960, 540, 260);
			core.addColorStop(0, `rgba(200,250,255,${0.5 + 0.3 * Math.sin(lt * 9)})`);
			core.addColorStop(1, 'rgba(0,174,239,0)');
			ctx.fillStyle = core;
			ctx.fillRect(700, 280, 520, 520);
		},
		[pts, tin, tout, speed],
	);
	return <CanvasLayer draw={draw} blend="normal" />;
};

/** rotating 3D neural sphere: nodes + synapses, camera dollies in and can fly through */
export const NeuralSphere: React.FC<{tin: number; tout: number; fly?: number; bg?: boolean; z0?: number; z1?: number}> = ({tin, tout, bg = true, z0 = -1500, z1 = -700}) => {
	const net = useMemo(() => {
		const r = mulberry(21);
		const n = 260;
		const nodes: V3[] = [];
		for (let i = 0; i < n; i++) {
			const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996;
			const R = 330 * (0.85 + r() * 0.3);
			nodes.push([Math.cos(th) * rr * R, y * R, Math.sin(th) * rr * R]);
		}
		const links: [number, number][] = [];
		nodes.forEach((a, i) => {
			nodes.forEach((b, j) => {
				if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 105) links.push([i, j]);
			});
		});
		return {nodes, links, pulse: nodes.map(() => r())};
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			if (bg) {
				ctx.fillStyle = '#030a16';
				ctx.fillRect(0, 0, 1920, 1080);
			}
			const k = ramp(t, tin, tout, (x) => x * x);
			const cam = {x: 0, y: 0, z: mix(z0, z1, k), ry: 0, rx: 0, fov: 900};
			const a0 = ramp(t, tin, tin + 0.35);
			ctx.globalCompositeOperation = 'lighter';
			const ang = (t - tin) * 0.9, ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(0.3), st = Math.sin(0.3);
			const P = net.nodes.map(([x, y, z]) => {
				const x1 = x * ca + z * sa, z1_ = -x * sa + z * ca;
				return project([x1, y * ct - z1_ * st, y * st + z1_ * ct], cam);
			});
			for (const [i, j] of net.links) {
				const a = P[i], b = P[j];
				if (!a || !b) continue;
				const al = Math.min(1, (a[2] + b[2]) * 0.9) * a0;
				ctx.strokeStyle = rgba(brandRGB(((i * 13) % 10) / 10), 0.35 * al);
				ctx.lineWidth = 1.1;
				ctx.beginPath();
				ctx.moveTo(a[0], a[1]);
				ctx.lineTo(b[0], b[1]);
				ctx.stroke();
			}
			P.forEach((p, i) => {
				if (!p) return;
				const fire = Math.max(0, Math.sin((t - tin) * 6 + net.pulse[i] * 20)) ** 8;
				glowDot(ctx, p[0], p[1], Math.min(9, 2.2 * p[2] * 1.4 + fire * 3), brandRGB(net.pulse[i]), (0.55 + fire * 0.45) * a0);
			});
		},
		[net, tin, tout, bg, z0, z1],
	);
	return <CanvasLayer draw={draw} blend={bg ? 'normal' : 'screen'} />;
};

/** many data particles stream from all sides into one point of light (the next shot's light source) */
export const DataConverge: React.FC<{tin: number; tout: number; cx?: number; cy?: number; bg?: boolean}> = ({tin, tout, cx = 960, cy = 540, bg = true}) => {
	const pts = useMemo(() => {
		const r = mulberry(9);
		return Array.from({length: 1400}, () => ({a: r() * Math.PI * 2, d: 500 + r() * 900, o: r(), c: r(), s: 0.8 + r() * 1.8}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			if (bg) {
				ctx.fillStyle = '#020812';
				ctx.fillRect(0, 0, 1920, 1080);
			}
			ctx.globalCompositeOperation = 'lighter';
			const lt = t - tin, D = tout - tin;
			const pull = ramp(t, tin, tout, (x) => x * x * x);
			for (const p of pts) {
				const ph = (p.o + lt * 0.55) % 1;
				const rad = p.d * (1 - ph) * (1 - pull * 0.97) + 4;
				const a = p.a + (1 - ph) * 1.2;
				const x = cx + Math.cos(a) * rad * 1.5, y = cy + Math.sin(a) * rad * 0.8;
				const x2 = cx + Math.cos(a - 0.06) * (rad + 50) * 1.5, y2 = cy + Math.sin(a - 0.06) * (rad + 50) * 0.8;
				ctx.strokeStyle = rgba(brandRGB(p.c), 0.6 * Math.min(1, ph * 3));
				ctx.lineWidth = p.s;
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.lineTo(x2, y2);
				ctx.stroke();
			}
			const glow = 120 + pull * 900;
			const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glow);
			g.addColorStop(0, `rgba(235,252,255,${0.6 + pull * 0.4})`);
			g.addColorStop(0.15, `rgba(120,230,255,${0.35 + pull * 0.5})`);
			g.addColorStop(1, 'rgba(0,174,239,0)');
			ctx.fillStyle = g;
			ctx.fillRect(cx - glow, cy - glow, glow * 2, glow * 2);
			void D;
		},
		[pts, tin, tout, cx, cy, bg],
	);
	return <CanvasLayer draw={draw} blend={bg ? 'normal' : 'screen'} />;
};

/** brand streams from the frame edges converging into the centre (the final "convergence" of the motif) */
export const Converge: React.FC<{tin: number; tout: number; hold?: number}> = ({tin, tout, hold = 0.6}) => {
	const paths: Path[] = useMemo(
		() => [
			[[-100, 120], [400, 60], [700, 520], [960, 520]],
			[[2020, 980], [1500, 1040], [1250, 520], [960, 520]],
			[[1980, 80], [1500, 200], [1200, 520], [960, 520]],
			[[-80, 1000], [400, 960], [650, 520], [960, 520]],
			[[960, -120], [1100, 200], [900, 380], [960, 520]],
			[[960, 1200], [800, 900], [1050, 640], [960, 520]],
		],
		[],
	);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout + hold) return;
			const head = ramp(t, tin, tout, easeInOut);
			const tail = ramp(t, tin + (tout - tin) * 0.45, tout + hold, easeIn);
			paths.forEach((p, i) => drawStream(ctx, p, t, {head: Math.min(0.999, head), tail, strands: 5, spread: 16, width: 2, particles: 50, seed: i + 3, alpha: 1}));
			const k = ramp(t, tout - 0.15, tout + 0.1) * (1 - ramp(t, tout + 0.1, tout + hold));
			if (k > 0) {
				const g = ctx.createRadialGradient(960, 520, 0, 960, 520, 700);
				g.addColorStop(0, `rgba(240,253,255,${k})`);
				g.addColorStop(0.25, `rgba(0,200,240,${0.45 * k})`);
				g.addColorStop(1, 'rgba(0,174,239,0)');
				ctx.globalCompositeOperation = 'lighter';
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, 1920, 1080);
			}
		},
		[paths, tin, tout, hold],
	);
	return <CanvasLayer draw={draw} />;
};

/** particles that converge into the exact shape of the official logo (sampled from the original file), then the original file takes over */
export const LogoReveal: React.FC<{tin: number; settle: number; x: number; y: number; w: number; tout?: number}> = ({tin, settle, x, y, w, tout = 999}) => {
	const t = useT();
	const pts = useMemo(() => {
		const r = mulberry(77);
		const h = w / logo.aspect;
		return (logo.points as [number, number, string][]).map(([px, py, col]) => {
			const a = r() * Math.PI * 2, d = 200 + r() * 700;
			return {tx: x + px * w, ty: y + py * h, sx: 960 + Math.cos(a) * d, sy: 520 + Math.sin(a) * d * 0.6, d: r(), col: (col === 'g' ? [0, 166, 81] : [0, 174, 239]) as [number, number, number]};
		});
	}, [x, y, w]);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (tt < tin || tt > settle + 1.2) return;
			ctx.globalCompositeOperation = 'lighter';
			const fade = 1 - ramp(tt, settle + 0.1, settle + 1.2);
			for (const p of pts) {
				const k = ramp(tt, tin + p.d * 0.25, settle - 0.05 + p.d * 0.1, easeInOut);
				const sw = (1 - k) * 120;
				glowDot(ctx, mix(p.sx, p.tx, k) + Math.cos(p.d * 40 + tt * 4) * sw, mix(p.sy, p.ty, k) + Math.sin(p.d * 40 + tt * 4) * sw * 0.6, 1.7, p.col, (0.35 + 0.65 * k) * fade);
			}
		},
		[pts, tin, settle],
	);
	const a = ramp(t, settle - 0.25, settle + 0.25) * (1 - ramp(t, tout - 0.4, tout));
	return (
		<>
			<CanvasLayer draw={draw} />
			<div style={{position: 'absolute', left: x, top: y, opacity: a, filter: `blur(${((1 - ramp(t, settle - 0.25, settle + 0.3)) * 8).toFixed(2)}px) drop-shadow(0 0 ${(36 * (1 - ramp(t, settle, settle + 1.6))).toFixed(1)}px rgba(0,200,240,0.55))`}}>
				<Img src={staticFile('brand/clalit-logo-transparent.png')} style={{width: w, height: 'auto'}} />
			</div>
		</>
	);
};

/** thin moving stream line used as a background accent */
export const StreamAccent: React.FC<{tin: number; tout: number; path: Path; seed?: number}> = ({tin, tout, path, seed = 1}) => {
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			drawStream(ctx, path, t, {head: ramp(t, tin, tin + (tout - tin) * 0.6, ease), tail: ramp(t, tin + (tout - tin) * 0.35, tout, easeIn), strands: 7, spread: 22, width: 2.2, particles: 80, seed, speed: 0.6});
		},
		[tin, tout, path, seed],
	);
	return <CanvasLayer draw={draw} />;
};

export const Black: React.FC<{tin: number; tout: number; fadeIn?: number}> = ({tin, tout, fadeIn = 0}) => {
	const t = useT();
	if (t < tin || t > tout) return null;
	return <AbsoluteFill style={{background: '#000', opacity: fadeIn ? ramp(t, tin, tin + fadeIn) : 1}} />;
};

export const WhiteFlash: React.FC<{at: number; dur?: number; peak?: number}> = ({at, dur = 0.35, peak = 1}) => {
	const t = useT();
	if (t < at - 0.06 || t > at + dur) return null;
	const k = t < at ? ramp(t, at - 0.06, at) : 1 - ramp(t, at, at + dur);
	return <AbsoluteFill style={{background: `rgba(230,252,255,${k * peak})`, pointerEvents: 'none'}} />;
};

export const Scrim: React.FC<{amount?: number; where?: 'center' | 'bottom' | 'top'}> = ({amount = 0.55, where = 'center'}) => (
	<AbsoluteFill
		style={{
			background:
				where === 'center'
					? `radial-gradient(ellipse 70% 45% at 50% 50%, rgba(2,10,22,${amount}) 0%, transparent 100%)`
					: where === 'bottom'
						? `linear-gradient(0deg, rgba(2,10,22,${amount}) 0%, transparent 50%)`
						: `linear-gradient(180deg, rgba(2,10,22,${amount}) 0%, transparent 50%)`,
		}}
	/>
);
