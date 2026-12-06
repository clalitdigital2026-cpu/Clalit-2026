import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Eyebrow, Kinetic} from '../components/Type';
import {CanvasLayer, V3, brandRGB, glowDot, mulberry} from '../components/Canvas';
import {drawStream} from '../components/EnergyStream';
import {LightSweep, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';

const S = 's2';
type Pillar = {num: string; title: string; sub: string; focus: boolean};

// three different particle "engines": compute lattice, data sphere, neural ring
const buildEngine = (kind: number, seed: number): V3[] => {
	const r = mulberry(seed);
	const pts: V3[] = [];
	if (kind === 0) {
		// infrastructure: a lattice of stacked compute blocks
		for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) for (let k = 0; k < 7; k++) {
			if (r() < 0.55) pts.push([(i - 3) * 26, (j - 3) * 26, (k - 3) * 26]);
		}
	} else if (kind === 1) {
		// data: a dense sphere of flowing points (fibonacci)
		const n = 520;
		for (let i = 0; i < n; i++) {
			const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.39996;
			pts.push([Math.cos(th) * rad * 95, y * 95, Math.sin(th) * rad * 95]);
		}
	} else {
		// models: two interlocked rings + core nodes
		for (let i = 0; i < 300; i++) {
			const a = (i / 300) * Math.PI * 2;
			pts.push([Math.cos(a) * 100, Math.sin(a) * 100, 0]);
			pts.push([Math.cos(a) * 100, 0, Math.sin(a) * 100]);
		}
		for (let i = 0; i < 90; i++) pts.push([(r() - 0.5) * 90, (r() - 0.5) * 90, (r() - 0.5) * 90]);
	}
	return pts;
};

export const S2: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const c = sceneContent(S).onScreen as {eyebrow: string; headline: string; pillars: Pillar[]; foundation: string};
	const appear = [RW(S, 's2_2', 0), RW(S, 's2_2', 3), RW(S, 's2_2', 5)];
	const restructure = RW(S, 's2_3', 4) - 0.2; // "המיקוד שלנו"
	const foundT = RW(S, 's2_3', 7); // "ביסודות"
	const pushT = RW(S, 's2_5', 9) - 0.3; // dive into the infrastructure engine
	const irisT = pushT + 1.25;

	const engines = useMemo(() => [buildEngine(0, 1), buildEngine(1, 2), buildEngine(2, 3)], []);
	const scatter = useMemo(() => {
		const r = mulberry(99);
		return engines.map((e) => e.map(() => [(r() - 0.5) * 1600, (r() - 0.5) * 900, (r() - 0.5) * 800] as V3));
	}, [engines]);

	// layout: a row, then the foundation layout (01 + 02 below as the base, 03 on top)
	const k = ramp(t, restructure, restructure + 1.6, easeInOut);
	const layout = [
		{x: mix(1460, 1230, k), y: mix(500, 650, k), s: mix(1, 1.3, k)},
		{x: mix(960, 690, k), y: mix(500, 650, k), s: mix(1, 1.3, k)},
		{x: mix(460, 960, k), y: mix(500, 300, k), s: mix(1, 0.78, k)},
	];
	const push = ramp(t, pushT, irisT + 0.6, easeIn);
	const zoom = 1 + push * 7;
	const fx = layout[0].x, fy = layout[0].y;

	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			ctx.globalCompositeOperation = 'lighter';
			// connection streams between engines (base powers the models)
			const conn = ramp(tt, appear[2] + 0.6, appear[2] + 1.8);
			const links: [number, number][] = k > 0.5 ? [[0, 2], [1, 2], [0, 1]] : [[0, 1], [1, 2]];
			for (const [a, b] of links) {
				const A = layout[a], B = layout[b];
				drawStream(
					ctx,
					[
						[A.x, A.y],
						[mix(A.x, B.x, 0.35), A.y - 90],
						[mix(A.x, B.x, 0.65), B.y + 90],
						[B.x, B.y],
					],
					tt,
					{head: conn, tail: 0, strands: 3, spread: 8, width: 1.4, particles: 26, alpha: 0.75 * (1 - push), seed: a * 7 + b, speed: 0.5},
				);
			}
			// foundation platform under engines 01 + 02
			const pf = ramp(tt, foundT - 0.3, foundT + 0.9) * (1 - push);
			if (pf > 0) {
				const y = 810;
				for (let i = 0; i < 14; i++) {
					const yy = y + i * 9;
					ctx.strokeStyle = `rgba(0,200,240,${(0.22 - i * 0.014) * pf})`;
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					ctx.ellipse(960, yy, 560 * pf + i * 18, 46 + i * 4, 0, 0, Math.PI * 2);
					ctx.stroke();
				}
				const g = ctx.createRadialGradient(960, y, 0, 960, y, 600);
				g.addColorStop(0, `rgba(0,166,81,${0.35 * pf})`);
				g.addColorStop(1, 'rgba(0,166,81,0)');
				ctx.fillStyle = g;
				ctx.fillRect(300, y - 120, 1320, 240);
			}
			engines.forEach((pts, ei) => {
				const L = layout[ei];
				const form = ramp(tt, appear[ei] - 0.15, appear[ei] + 1.1, ease);
				if (form <= 0) return;
				const focus = ei < 2 ? 1 : mix(1, 0.55, ramp(tt, restructure, restructure + 1.2));
				const ry = tt * (0.35 + ei * 0.12) + ei, rx = 0.45 + Math.sin(tt * 0.4 + ei) * 0.15;
				const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
				const breathe = 1 + 0.04 * Math.sin(tt * 2 + ei);
				// core glow
				const g = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, 170 * L.s);
				const col = ei === 0 ? '0,174,239' : ei === 1 ? '0,166,81' : '120,230,255';
				g.addColorStop(0, `rgba(${col},${0.5 * form * focus})`);
				g.addColorStop(1, `rgba(${col},0)`);
				ctx.fillStyle = g;
				ctx.fillRect(L.x - 200 * L.s, L.y - 200 * L.s, 400 * L.s, 400 * L.s);
				for (let i = 0; i < pts.length; i++) {
					const s = scatter[ei][i];
					let x = mix(s[0], pts[i][0] * breathe, form), y = mix(s[1], pts[i][1] * breathe, form), z = mix(s[2], pts[i][2] * breathe, form);
					[x, z] = [x * cy - z * sy, x * sy + z * cy];
					[y, z] = [y * cx - z * sx, y * sx + z * cx];
					if (600 + z < 60) continue;
					const persp = 600 / (600 + z);
					const px = L.x + x * persp * L.s, py = L.y + y * persp * L.s;
					const kk = (i % 17) / 16;
					glowDot(ctx, px, py, 1.2 + persp * 0.9, brandRGB(ei === 1 ? kk * 0.6 : 0.4 + kk * 0.6), (0.35 + 0.65 * form) * focus * Math.min(1, persp));
				}
			});
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[engines, scatter, k, push],
	);

	const labelY = (i: number) => (i === 2 ? mix(layout[i].y + 170, layout[i].y - 250, k) : mix(layout[i].y + 170, layout[i].y - 70, k));
	const labelX = (i: number) => (i === 0 ? mix(layout[i].x - 220, layout[i].x + 175, k) : i === 1 ? mix(layout[i].x - 220, layout[i].x - 615, k) : layout[i].x - 220);
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s2_space" from={0} dur={26} rate={0.45} zoom={[1.05, 1.25]} enter="fade" enterDur={1.0} grade="deep" />
			<AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${fx}px ${fy}px`, opacity: 1 - ramp(t, irisT + 0.3, irisT + 0.9)}}>
				<CanvasLayer draw={draw} />
				{c.pillars.map((p, i) => {
					const a = ramp(t, appear[i] + 0.25, appear[i] + 1.0) * (1 - push * 2);
					const dim = i === 2 ? ramp(t, restructure, restructure + 1.2) : 0;
					const hi = i < 2 ? ramp(t, foundT - 0.2, foundT + 0.6) : 0;
					return (
						<div
							key={p.num}
							style={{
								position: 'absolute',
								left: labelX(i),
								top: labelY(i),
								width: 440,
								textAlign: 'center',
								direction: 'rtl',
								fontFamily: FONT,
								opacity: Math.max(0, a) * (1 - dim * 0.35),
								transform: `translateY(${(1 - a) * 30}px)`,
							}}
						>
							<div style={{fontSize: 26, fontWeight: 800, color: i === 1 ? C.green : C.cyan, letterSpacing: 2}}>{p.num}</div>
							<div style={{fontSize: 50, fontWeight: 800, color: C.ice, lineHeight: 1.1, textShadow: `0 0 ${30 * hi}px ${i === 1 ? C.green : C.cyan}`}}>{p.title}</div>
							<div style={{fontSize: 23, color: 'rgba(220,240,255,0.75)', marginTop: 8, lineHeight: 1.3}}>{p.sub}</div>
							{hi > 0 && (
								<div style={{margin: '14px auto 0', display: 'inline-block', padding: '6px 18px', borderRadius: 30, border: `1px solid ${C.green}`, color: C.green, fontSize: 20, fontWeight: 700, opacity: hi}}>
									מיקוד מרכזי
								</div>
							)}
						</div>
					);
				})}
				{/* foundation caption */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center', direction: 'rtl', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.ice, letterSpacing: 1, opacity: ramp(t, foundT + 0.3, foundT + 1.1) * (1 - push * 3)}}>
					<span style={{color: C.green}}>▍</span> {c.foundation}
				</div>
			</AbsoluteFill>
			<TextScrim side="right" amount={0.4 * (1 - ramp(t, appear[0] - 0.4, appear[0]))} />
			<Eyebrow text={c.eyebrow} tin={0.7} tout={appear[0] - 0.1} y={330} />
			<Kinetic text={c.headline} tin={1.1} tout={appear[0] - 0.1} size={104} y={390} stagger={0.12} accent={['אחת.']} />
			{/* iris: the camera passes through engine 01 into the supercomputer */}
			<Shot src="s2_core" from={irisT} dur={2.6} enter="iris" enterDur={0.9} irisCenter={[(fx / 1920) * 100, (fy / 1080) * 100]} zoom={[1.3, 1.9]} rate={1.2} tail={1.0} />
			<LightSweep tin={foundT - 0.1} dur={0.9} />
		</AbsoluteFill>
	);
};
