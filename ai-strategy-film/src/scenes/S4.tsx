import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Card, Eyebrow, Kinetic} from '../components/Type';
import {CanvasLayer, brandRGB, glowDot, mulberry, rgba} from '../components/Canvas';
import {drawStream} from '../components/EnergyStream';
import {LightSweep, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';

const S = 's4';
type Content = {eyebrow: string; hero: string; heroSub: string; worlds: {en: string; he: string}[]; secure: string; tagline: string};

/** clinical sites in the city emitting data streams that rise into a secure cloud */
const CityStreams: React.FC<{tin: number; tout: number; sources: [number, number][]; target: [number, number]}> = ({tin, tout, sources, target}) => {
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout + 0.5) return;
			const fade = 1 - ramp(t, tout - 0.6, tout);
			sources.forEach((s, i) => {
				const st = tin + i * 0.18;
				const head = ramp(t, st, st + 1.6, easeInOut);
				drawStream(
					ctx,
					[
						s,
						[s[0], s[1] - 260],
						[target[0] + (s[0] - target[0]) * 0.3, target[1] + 200],
						target,
					],
					t,
					{head, tail: 0, strands: 3, spread: 5, width: 1.3, particles: 22, alpha: fade * 0.9, seed: i + 20, speed: 0.6},
				);
				// pulsing site marker
				const p = 0.5 + 0.5 * Math.sin(t * 5 + i);
				ctx.globalCompositeOperation = 'lighter';
				ctx.strokeStyle = rgba(brandRGB(i / sources.length), (0.5 + 0.5 * p) * ramp(t, st - 0.3, st) * fade);
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.arc(s[0], s[1], 10 + p * 10, 0, Math.PI * 2);
				ctx.stroke();
				glowDot(ctx, s[0], s[1], 4, brandRGB(i / sources.length), ramp(t, st - 0.3, st) * fade);
			});
			// the cloud: concentric rings of light
			const ca = ramp(t, tin + 0.8, tin + 2) * fade;
			for (let r = 0; r < 4; r++) {
				ctx.strokeStyle = `rgba(0,200,240,${(0.5 - r * 0.1) * ca})`;
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				ctx.ellipse(target[0], target[1], 70 + r * 26 + 6 * Math.sin(t * 3 + r), 22 + r * 8, 0, 0, Math.PI * 2);
				ctx.stroke();
			}
		},
		[tin, tout, sources, target],
	);
	return <CanvasLayer draw={draw} />;
};

/** Medical NLP: an unstructured (synthetic) visit summary dissolves into particles that re-form as structured insight. */
const NLP: React.FC<{tin: number; dissolve: number; tout: number}> = ({tin, dissolve, tout}) => {
	const t = useCurrentFrame() / FPS;
	const doc = {x: 1060, y: 250, w: 680, lineH: 38};
	const bars = useMemo(() => {
		const r = mulberry(5);
		return Array.from({length: 13}, (_, i) => ({w: i === 0 ? 0.55 : 0.55 + r() * 0.42, hi: r() < 0.3 ? [r() * 0.5, 0.12 + r() * 0.18] : null}));
	}, []);
	const chips = ['אבחנות', 'תרופות', 'ממצאים', 'המלצות'];
	const chipPos = chips.map((_, i) => [1440 - i * 320, 860] as [number, number]);
	const particles = useMemo(() => {
		const r = mulberry(8);
		const out: {x: number; y: number; tx: number; ty: number; d: number; k: number}[] = [];
		bars.forEach((b, i) => {
			const n = Math.round(b.w * 110);
			for (let j = 0; j < n; j++) {
				const x = doc.x + doc.w - 40 - r() * (doc.w - 80) * b.w, y = doc.y + 110 + i * doc.lineH + r() * 12;
				const c = Math.floor(r() * 4);
				const [cx, cy] = chipPos[c];
				out.push({x, y, tx: cx + (r() - 0.5) * 260, ty: cy + (r() - 0.5) * 70, d: (doc.x + doc.w - x) / doc.w, k: r()});
			}
		});
		return out;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [bars]);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (tt < dissolve || tt > tout + 0.3) return;
			ctx.globalCompositeOperation = 'lighter';
			const fade = 1 - ramp(tt, tout - 0.5, tout);
			for (const p of particles) {
				const k = ramp(tt, dissolve + p.d * 0.9, dissolve + p.d * 0.9 + 1.5, easeInOut);
				const arrive = ramp(tt, dissolve + 2.0, dissolve + 2.8);
				if (k <= 0) continue;
				const sw = Math.sin(k * Math.PI) * 120 * (p.k - 0.5);
				const x = mix(p.x, p.tx, k), y = mix(p.y, p.ty, k) + sw;
				glowDot(ctx, x, y, 1.5, brandRGB(p.k), (1 - arrive * 0.85) * fade);
			}
		},
		[particles, dissolve, tout],
	);
	if (t < tin - 0.1 || t > tout + 0.3) return null;
	const docIn = ramp(t, tin, tin + 0.8, ease);
	const docOut = ramp(t, dissolve, dissolve + 1.2);
	const fade = 1 - ramp(t, tout - 0.5, tout, easeIn);
	return (
		<AbsoluteFill style={{fontFamily: FONT, direction: 'rtl'}}>
			<div style={{position: 'absolute', left: doc.x, top: doc.y, width: doc.w, height: 660, borderRadius: 16, background: 'rgba(242,250,255,0.93)', opacity: docIn * (1 - docOut), transform: `perspective(1200px) rotateY(${mix(-18, -8, docIn)}deg) translateY(${(1 - docIn) * 40}px)`, boxShadow: '0 40px 90px rgba(0,0,0,0.5)', overflow: 'hidden'}}>
				<div style={{padding: '28px 40px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
					<div style={{fontSize: 34, fontWeight: 800, color: C.navy}}>סיכום ביקור</div>
					<div style={{fontSize: 18, fontWeight: 600, color: '#5b6b7c', border: '1px solid #9fb2c2', padding: '3px 12px', borderRadius: 20}}>נתונים סינתטיים להמחשה</div>
				</div>
				{bars.map((b, i) =>
					i === 0 ? null : (
						<div key={i} style={{position: 'absolute', right: 40, top: 110 + i * doc.lineH, width: (doc.w - 80) * b.w, height: 12, borderRadius: 6, background: '#c5d2dd'}}>
							{b.hi && <div style={{position: 'absolute', right: `${b.hi[0] * 100}%`, width: `${b.hi[1] * 100}%`, height: '100%', borderRadius: 6, background: ramp(t, tin + 1 + i * 0.08, tin + 1.3 + i * 0.08) > 0 ? C.cyan : '#c5d2dd', opacity: 0.85}} />}
						</div>
					),
				)}
				{/* scanning beam */}
				<div style={{position: 'absolute', left: 0, right: 0, top: mix(80, 620, ramp(t, tin + 0.8, dissolve)), height: 3, background: C.cyan, boxShadow: `0 0 30px 8px ${C.cyan}`, opacity: ramp(t, tin + 0.8, tin + 1) * (1 - ramp(t, dissolve - 0.2, dissolve))}} />
			</div>
			<CanvasLayer draw={draw} />
			{chips.map((ch, i) => {
				const a = ramp(t, dissolve + 1.9 + i * 0.12, dissolve + 2.6 + i * 0.12) * fade;
				return (
					<div key={ch} style={{position: 'absolute', left: chipPos[i][0] - 140, top: chipPos[i][1] - 44, width: 280, height: 88, borderRadius: 18, border: `1.5px solid ${i % 2 ? C.green : C.cyan}`, background: 'rgba(6,20,38,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 36, fontWeight: 700, color: C.ice, opacity: a, transform: `scale(${0.8 + 0.2 * a})`, boxShadow: `0 0 40px rgba(0,200,240,${0.25 * a})`}}>
						<span style={{width: 12, height: 12, borderRadius: 6, background: i % 2 ? C.green : C.cyan, boxShadow: `0 0 12px ${C.cyan}`}} />
						{ch}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/** security as part of the flow: a shield that seals the data tunnel */
const Shield: React.FC<{tin: number; tout: number; text: string}> = ({tin, tout, text}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const k = ramp(t, tin, tin + 1.2, easeInOut);
	const out = ramp(t, tout - 0.5, tout, easeIn);
	const path = 'M100 10 L180 40 L180 105 C180 160 145 195 100 215 C55 195 20 160 20 105 L20 40 Z';
	return (
		<div style={{position: 'absolute', left: 260, top: 600, display: 'flex', alignItems: 'center', gap: 28, direction: 'rtl', opacity: 1 - out}}>
			<svg width={150} height={170} viewBox="0 0 200 225" style={{filter: `drop-shadow(0 0 18px ${C.cyan})`}}>
				<path d={path} fill="rgba(0,174,239,0.10)" stroke={C.cyan} strokeWidth={6} strokeDasharray={700} strokeDashoffset={700 * (1 - k)} />
				<rect x={72} y={102} width={56} height={46} rx={8} fill="none" stroke={C.green} strokeWidth={6} opacity={ramp(t, tin + 0.7, tin + 1.1)} />
				<path d="M82 102 V86 a18 18 0 0 1 36 0 V102" fill="none" stroke={C.green} strokeWidth={6} opacity={ramp(t, tin + 0.7, tin + 1.1)} />
			</svg>
			<div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.ice, letterSpacing: 1, opacity: ramp(t, tin + 0.6, tin + 1.2), transform: `translateX(${(1 - ramp(t, tin + 0.6, tin + 1.3)) * 30}px)`, textShadow: '0 2px 20px rgba(0,0,0,0.8)'}}>{text}</div>
		</div>
	);
};

const DataTitle: React.FC<{text: string; sub: string; tin: number; tout: number}> = ({text, sub, tin, tout}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const k = ramp(t, tin, tin + 1.4, ease);
	const out = ramp(t, tout - 0.6, tout, easeIn);
	return (
		<div style={{position: 'absolute', right: 140, top: 300, textAlign: 'right', fontFamily: FONT, opacity: 1 - out, filter: `blur(${out * 14}px)`}}>
			<div style={{fontSize: 260, fontWeight: 900, letterSpacing: mix(80, 22, k), direction: 'ltr', lineHeight: 1, color: 'transparent', WebkitTextStroke: `2px rgba(140,230,255,${0.9 * k})`, backgroundImage: `linear-gradient(90deg, ${C.green}, ${C.cyan})`, WebkitBackgroundClip: 'text', backgroundSize: `${k * 100}% 100%`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right', opacity: k, textShadow: `0 0 80px rgba(0,200,240,${0.35 * k})`}}>
				{text}
			</div>
			<div style={{direction: 'rtl', fontSize: 60, fontWeight: 600, color: C.ice, marginTop: 10, opacity: ramp(t, tin + 0.6, tin + 1.3), transform: `translateY(${(1 - ramp(t, tin + 0.6, tin + 1.4)) * 24}px)`, textShadow: '0 4px 30px rgba(0,0,0,0.8)'}}>{sub}</div>
		</div>
	);
};

export const S4: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const c = sceneContent(S).onScreen as Content;
	const rtT = RW(S, 's4_2', 4); // "בזמן אמת"
	const nlpT = RW(S, 's4_2', 11) - 0.8; // "לעיבוד ולניתוח של טקסט"
	const dissolveT = RW(S, 's4_3', 1); // "מידע רפואי גולמי"
	const insightT = RW(S, 's4_3', 5); // "לתובנות"
	const secureT = RW(S, 's4_3', 11) - 0.4; // "אבטחת המידע"
	const rdT = RW(S, 's4_4', 3); // "למדעני הנתונים"
	const sources: [number, number][] = [
		[1460, 760],
		[1180, 830],
		[820, 700],
		[560, 860],
		[1650, 900],
		[360, 760],
	];
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s4_city" from={0} dur={5.6} enter="zoom" enterDur={1.0} zoom={[1.0, 1.12]} rate={0.85} />
			<Shot src="s4_campus" from={5.4} dur={nlpT - 5.4} enter="blur" enterDur={0.8} zoom={[1.04, 1.16]} rate={0.8} />
			<Shot src="s4_typing" from={nlpT} dur={dissolveT + 0.6 - nlpT} enter="whipL" enterDur={0.45} zoom={[1.05, 1.15]} dim={0.45} blurBg={2} />
			<Shot src="s4_vault" from={dissolveT + 0.6} dur={rdT - 0.6 - dissolveT - 0.6} enter="zoom" enterDur={0.8} zoom={[1.0, 1.35]} rate={0.9} dim={0.35} />
			<Shot src="s4_lab" from={rdT - 0.6} dur={29 - rdT + 0.6} enter="push" enterDur={0.7} zoom={[1.04, 1.18]} rate={0.85} tail={1.4} />

			<CityStreams tin={0.6} tout={5.6} sources={sources} target={[960, 150]} />
			<CityStreams tin={5.6} tout={nlpT} sources={[[700, 640], [960, 560], [1240, 660], [1000, 760], [520, 520]]} target={[1500, 160]} />
			<TextScrim side="right" amount={0.6} />
			<Eyebrow text={c.eyebrow} tin={0.6} tout={5.2} y={230} />
			<DataTitle text={c.hero} sub={c.heroSub} tin={0.9} tout={5.3} />

			<Card x={1920 - 140 - 620} y={330} w={620} tin={rtT - 0.2} tout={nlpT + 0.1} en={c.worlds[0].en} title={c.worlds[0].he} accent={C.cyan} from="right">
				<div style={{display: 'flex', gap: 6, alignItems: 'flex-end', height: 70, marginTop: 22, direction: 'ltr'}}>
					{Array.from({length: 34}, (_, i) => {
						const h = 0.25 + 0.75 * Math.abs(Math.sin(t * 4.2 + i * 0.55) * Math.cos(t * 1.3 + i * 0.21));
						return <div key={i} style={{flex: 1, height: `${h * 100}%`, borderRadius: 2, background: i % 3 ? C.cyan : C.green, opacity: 0.85}} />;
					})}
				</div>
			</Card>

			<Eyebrow text={c.worlds[1].en} tin={nlpT + 0.2} tout={dissolveT + 3.0} y={150} color={C.green} />
			<Kinetic text={c.worlds[1].he} tin={nlpT + 0.4} tout={dissolveT + 0.4} size={40} weight={500} y={196} />
			<NLP tin={nlpT + 0.3} dissolve={dissolveT} tout={insightT + 2.0} />

			<TextScrim side="center" amount={0.5 * ramp(t, insightT - 0.3, insightT) * (1 - ramp(t, rdT - 1, rdT - 0.5))} />
			<Kinetic text={c.tagline} tin={insightT + 0.1} tout={rdT - 0.5} size={112} weight={900} align="center" width={1700} x={0} y={380} accent={['לתובנות.', 'לערך.']} stagger={0.14} />
			<Shield tin={secureT} tout={rdT - 0.5} text={c.secure} />

			<TextScrim side="right" amount={0.55 * ramp(t, rdT - 0.4, rdT)} />
			<Card x={1920 - 140 - 660} y={360} w={660} tin={rdT} tout={29.2} en={c.worlds[2].en} title={c.worlds[2].he} accent={C.green} from="right" />
			<LightSweep tin={insightT} dur={1.0} />
		</AbsoluteFill>
	);
};
