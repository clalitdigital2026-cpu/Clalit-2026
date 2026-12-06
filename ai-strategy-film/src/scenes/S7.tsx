import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Kinetic} from '../components/Type';
import {CanvasLayer, glowDot, mulberry} from '../components/Canvas';
import {drawStream} from '../components/EnergyStream';
import {Logo, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';
import logo from '../logoPoints.json';

const S = 's7';
type Content = {human: string; values: string[]; lead: string[]; endCard: {line1: string; line2: string}};

const LOGO_W = 860;
const LOGO_X = 960 - LOGO_W / 2;
const LOGO_Y = 470;

/** the data streams that accompanied the whole film converge on the meeting between doctor and patient, then dissolve */
const Converge: React.FC<{tin: number; tout: number; target: [number, number]}> = ({tin, tout, target}) => {
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			const fade = 1 - ramp(t, tout - 1.6, tout);
			const starts: [number, number][] = [
				[-100, 200],
				[2020, 260],
				[-100, 900],
				[2020, 880],
				[960, -120],
			];
			starts.forEach((s, i) => {
				const head = ramp(t, tin + i * 0.25, tin + 2.4 + i * 0.25, easeInOut);
				const tail = ramp(t, tin + 2.2 + i * 0.25, tout - 0.4, easeInOut);
				drawStream(
					ctx,
					[s, [mix(s[0], target[0], 0.3), s[1] + (i % 2 ? 160 : -160)], [mix(s[0], target[0], 0.75), target[1] + (i % 2 ? -120 : 120)], target],
					t,
					{head, tail: tail * 0.98, strands: 4, spread: 10, width: 1.5, particles: 30, alpha: fade * 0.85, seed: 40 + i, speed: 0.45},
				);
			});
			const g = ctx.createRadialGradient(target[0], target[1], 0, target[0], target[1], 220);
			const a = ramp(t, tin + 2.2, tin + 3.2) * fade;
			g.addColorStop(0, `rgba(230,255,250,${0.35 * a})`);
			g.addColorStop(1, 'rgba(0,200,240,0)');
			ctx.globalCompositeOperation = 'lighter';
			ctx.fillStyle = g;
			ctx.fillRect(target[0] - 220, target[1] - 220, 440, 440);
		},
		[tin, tout, target],
	);
	return <CanvasLayer draw={draw} />;
};

/** particles converge into the exact shape of the official logo (sampled from the original file) */
const LogoParticles: React.FC<{tin: number; settle: number; tout: number}> = ({tin, settle, tout}) => {
	const pts = useMemo(() => {
		const r = mulberry(77);
		const h = LOGO_W / logo.aspect;
		return (logo.points as [number, number, string][]).map(([x, y, col]) => {
			const a = r() * Math.PI * 2, d = 300 + r() * 900;
			return {
				tx: LOGO_X + x * LOGO_W,
				ty: LOGO_Y + y * h,
				sx: 960 + Math.cos(a) * d,
				sy: 520 + Math.sin(a) * d * 0.6,
				d: r(),
				col: (col === 'g' ? [0, 166, 81] : [0, 174, 239]) as [number, number, number],
			};
		});
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			ctx.globalCompositeOperation = 'lighter';
			const fade = 1 - ramp(t, settle + 0.2, tout);
			for (const p of pts) {
				const k = ramp(t, tin + p.d * 0.45, settle - 0.1 + p.d * 0.15, easeInOut);
				const swirl = (1 - k) * 160;
				const x = mix(p.sx, p.tx, k) + Math.cos(p.d * 40 + t * 3) * swirl;
				const y = mix(p.sy, p.ty, k) + Math.sin(p.d * 40 + t * 3) * swirl * 0.6;
				glowDot(ctx, x, y, 1.6, p.col, (0.4 + 0.6 * k) * fade);
			}
		},
		[pts, tin, settle, tout],
	);
	return <CanvasLayer draw={draw} />;
};

export const S7: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const c = sceneContent(S).onScreen as Content;
	const techWords = [
		{w: 'שרת', t: RW(S, 's7_1', 6), x: 1300, y: 300},
		{w: 'שורת קוד', t: RW(S, 's7_1', 8), x: 520, y: 360},
		{w: 'מודל', t: RW(S, 's7_1', 11), x: 1180, y: 720},
		{w: 'דאטה', t: RW(S, 's7_1', 14), x: 640, y: 680},
	];
	const humanT = RW(S, 's7_1', 16);
	const v = [RW(S, 's7_2', 3), RW(S, 's7_3', 0), RW(S, 's7_3', 4)];
	const divT = RW(S, 's7_4', 0);
	const leadT = [RW(S, 's7_5', 0), RW(S, 's7_5', 5)];
	const darkT = leadT[1] - 0.5;
	const logoIn = RW(S, 's7_5', -1, true) - 0.2;
	const logoSettle = logoIn + 1.3;
	const navy = ramp(t, darkT, darkT + 0.9, easeInOut);
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s7_child" from={0} dur={7.9} enter="blur" enterDur={1.4} zoom={[1.02, 1.12]} rate={0.9} grade="warm" />
			<Shot src="s7_elder" from={7.7} dur={5.4} enter="fade" enterDur={1.0} zoom={[1.03, 1.1]} rate={0.85} grade="warm" />
			<Shot src="s7_nurse" from={12.9} dur={5.6} enter="fade" enterDur={1.0} zoom={[1.02, 1.1]} rate={0.85} grade="warm" />
			<Shot src="s7_wide" from={divT - 0.6} dur={27.5 - divT + 0.6} enter="fade" enterDur={1.2} zoom={[1.22, 1.0]} rate={0.8} grade="warm" />

			{techWords.map((tw) => (
				<Kinetic key={tw.w} text={tw.w} tin={tw.t} tout={tw.t + 1.1} size={44} weight={300} color="rgba(220,245,255,0.75)" align="left" x={tw.x - 200} y={tw.y} width={400} glow />
			))}
			<TextScrim side="center" amount={0.45 * ramp(t, humanT - 0.3, humanT) * (1 - ramp(t, 7.4, 7.9))} />
			<Kinetic text={c.human} tin={humanT} tout={7.9} size={160} weight={900} align="center" width={1600} x={0} y={420} accent={['אדם.']} stagger={0.22} />

			<TextScrim side="right" amount={0.5 * ramp(t, v[0] - 0.4, v[0]) * (1 - ramp(t, divT - 0.5, divT))} />
			{c.values.map((val, i) => (
				<Kinetic key={val} text={val} tin={v[i]} tout={divT - 0.2} size={84} weight={800} x={150} y={330 + i * 120} accent={['חכמה', 'למטופל.', 'בריא']} stagger={0.07} exit="up" />
			))}

			<Converge tin={divT - 0.3} tout={darkT + 0.6} target={[960, 520]} />
			<TextScrim side="center" amount={0.75 * ramp(t, leadT[0] - 0.3, leadT[0])} />
			<Kinetic text={c.lead[0]} tin={leadT[0]} tout={logoIn} size={78} weight={700} align="center" width={1700} x={0} y={330} stagger={0.08} />

			{/* to the brand world */}
			<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 48%, ${C.dark} 0%, ${C.navy} 60%, #020812 100%)`, opacity: navy}} />
			<Kinetic text={c.lead[1]} tin={leadT[1]} tout={logoIn + 0.35} size={150} weight={900} align="center" width={1700} x={0} y={470} accent={['מובילים', 'אותה.']} stagger={0.2} />
			<LogoParticles tin={logoIn} settle={logoSettle} tout={logoSettle + 1.0} />
			<div style={{position: 'absolute', left: LOGO_X, top: LOGO_Y, opacity: ramp(t, logoSettle - 0.4, logoSettle + 0.2), filter: `blur(${(1 - ramp(t, logoSettle - 0.4, logoSettle + 0.3)) * 10}px) drop-shadow(0 0 ${40 * (1 - ramp(t, logoSettle, logoSettle + 1.5))}px rgba(0,200,240,0.6))`}}>
				<Logo width={LOGO_W} />
			</div>
			<div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, direction: 'rtl', fontSize: 58, fontWeight: 300, color: C.ice, letterSpacing: 1, opacity: ramp(t, logoSettle - 0.1, logoSettle + 0.7), transform: `translateY(${(1 - ramp(t, logoSettle - 0.1, logoSettle + 0.8, ease)) * 20}px)`}}>
				{c.endCard.line1}
			</div>
			<div style={{position: 'absolute', top: 780, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, direction: 'rtl', opacity: ramp(t, logoSettle + 0.2, logoSettle + 0.9)}}>
				<div style={{width: 120 * ramp(t, logoSettle + 0.2, logoSettle + 1.0), height: 2, margin: '0 auto 22px', background: `linear-gradient(90deg, ${C.cyan}, ${C.green})`}} />
				<div style={{fontSize: 44, fontWeight: 700, color: C.ice, letterSpacing: 1}}>{c.endCard.line2}</div>
			</div>
			<AbsoluteFill style={{background: '#000', opacity: ramp(t, 27.0, 27.5, easeIn) * 0}} />
		</AbsoluteFill>
	);
};
