/* v4 "עולם שלם. בשביל רגע אחד." 90 s. One continuous journey of scale:
 * the encounter -> one man's story -> the world of medical knowledge -> the people and the AI Factory ->
 * knowledge that becomes value -> the scale of Clalit -> beyond medicine -> back to the same room.
 * Video: Grok Imagine (v4 shots; the doctor and patient come from one base still so they stay the same people)
 * plus v3 library shots. All text, numbers and the logo are drawn in code. Data on screen is synthetic. */
import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill, Audio, Img, staticFile} from 'remotion';
import {ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {C, FONT} from '../theme';
import {CanvasLayer, glowDot, mulberry} from '../components/Canvas';
import {Grain, Vignette} from '../components/Overlays';
import {Clip, useT} from '../v3/kit';
import VO from './vo_words.json';

type Wd = {w: string; s: number; e: number};
const WD = VO.words as unknown as Record<string, Wd[]>;
const w = (sec: number, i: number) => WD[`sec${sec}`][i].s;
const we = (sec: number, i: number) => WD[`sec${sec}`][i].e;

const GRAD = `linear-gradient(270deg, ${C.green}, ${C.cyan} 70%, ${C.electric})`;
const GOLD = `linear-gradient(270deg, #ffe7a8, #f5b93a 60%, #ffd98a)`;
const vis = (t: number, a: number, b: number) => t >= a - 0.05 && t <= b + 0.05;
const life = (t: number, a: number, b: number, fi = 0.5, fo = 0.5) => ramp(t, a, a + fi, easeInOut) * (1 - ramp(t, b - fo, b, easeIn));
const SH = '0 4px 30px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.5)';

const v4 = (id: string) => `v4/grok/${id}`;

// ---------------------------------------------------------------- typography: words that surface out of soft focus
type Piece = {text: string; at: number; accent?: 'grad' | 'gold'; weight?: number; size?: number; ltr?: boolean; br?: boolean};
const Words: React.FC<{pieces: Piece[]; tout: number; y?: number; size?: number; weight?: number; align?: 'center' | 'right'; x?: number; gap?: number}> = ({pieces, tout, y = 540, size = 84, weight = 300, align = 'center', x = 140, gap = 0.28}) => {
	const t = useT();
	if (!vis(t, pieces[0].at - 0.2, tout)) return null;
	const out = 1 - ramp(t, tout - 0.55, tout, easeIn);
	const lines: Piece[][] = [[]];
	pieces.forEach((p) => {
		if (p.br) lines.push([]);
		lines[lines.length - 1].push(p);
	});
	return (
		<div style={{position: 'absolute', top: y, transform: 'translateY(-50%)', ...(align === 'center' ? {left: 0, right: 0, textAlign: 'center'} : {right: x, textAlign: 'right'}), direction: 'rtl', fontFamily: FONT, opacity: out, filter: `blur(${(1 - out) * 10}px)`}}>
			<div style={{position: 'absolute', left: '50%', top: '50%', width: 1500, height: 260 + lines.length * size * 0.9, transform: 'translate(-50%,-50%)', background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(2,8,18,0.55) 0%, rgba(2,8,18,0.25) 45%, transparent 72%)', zIndex: -1}} />
			{lines.map((ln, li) => (
				<div key={li} style={{lineHeight: 1.12, position: 'relative'}}>
					{ln.map((p, i) => {
						const k = ramp(t, p.at - 0.12, p.at + 0.55, ease);
						const st: React.CSSProperties = p.accent ? {color: 'transparent', backgroundImage: p.accent === 'gold' ? GOLD : GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', filter: `drop-shadow(0 4px 24px rgba(0,0,0,0.6))`} : {color: C.ice, textShadow: SH};
						return (
							<span key={i} style={{display: 'inline-block', margin: `0 ${(p.size ?? size) * gap * 0.5}px`, fontSize: p.size ?? size, fontWeight: p.weight ?? weight, letterSpacing: p.ltr ? 2 : -0.5, direction: p.ltr ? 'ltr' : 'rtl', opacity: k, transform: `translateY(${(1 - k) * 26}px)`, filter: `blur(${(1 - k) * 12}px)`, ...st}}>
								{p.text}
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
};

/** small role tag (who moves the world): bottom right, thin cyan rule */
const RoleTag: React.FC<{tin: number; tout: number; text: string; sub?: string}> = ({tin, tout, text, sub}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout, 0.3, 0.25);
	const k = ramp(t, tin, tin + 0.5, ease);
	return (
		<div style={{position: 'absolute', right: 120, bottom: 130, direction: 'rtl', fontFamily: FONT, opacity: a, transform: `translateX(${(1 - k) * -30}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
				<div style={{width: 5, height: 54, background: GRAD, boxShadow: `0 0 16px ${C.cyan}`}} />
				<div>
					<div style={{fontSize: 54, fontWeight: 700, color: C.ice, textShadow: SH}}>{text}</div>
					{sub && <div style={{fontSize: 26, fontWeight: 400, color: 'rgba(230,246,255,0.85)', textShadow: SH}}>{sub}</div>}
				</div>
			</div>
		</div>
	);
};

const Pill: React.FC<{tin: number; tout: number; text: string; x?: number; y?: number; color?: string; center?: boolean}> = ({tin, tout, text, x = 120, y = 120, color = '#F5B93A', center}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout, 0.35, 0.3);
	return (
		<div style={{position: 'absolute', top: y, ...(center ? {left: 0, right: 0, textAlign: 'center'} : {right: x}), direction: 'rtl', fontFamily: FONT, opacity: a}}>
			<div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 24px', borderRadius: 40, border: `2px solid ${color}`, background: 'rgba(3,10,22,0.55)', color, fontSize: 30, fontWeight: 600}}>
				<span style={{width: 11, height: 11, borderRadius: 6, background: color, boxShadow: `0 0 12px ${color}`}} />
				{text}
			</div>
		</div>
	);
};

const SynthNote: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	return <div style={{position: 'absolute', bottom: 34, left: 44, fontFamily: FONT, direction: 'rtl', fontSize: 21, color: 'rgba(220,240,255,0.6)', opacity: life(t, tin, tout, 0.3, 0.3)}}>המחשה סינתטית</div>;
};

const Fill: React.FC<{tin: number; tout: number; bg: string; fi?: number; fo?: number}> = ({tin, tout, bg, fi = 0.4, fo = 0.4}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	return <AbsoluteFill style={{background: bg, opacity: life(t, tin, tout, fi, fo)}} />;
};

const Flash: React.FC<{at: number; dur?: number; peak?: number; color?: string}> = ({at, dur = 0.5, peak = 0.9, color = '255,246,225'}) => {
	const t = useT();
	if (t < at - dur * 0.3 || t > at + dur) return null;
	const a = t < at ? ramp(t, at - dur * 0.3, at, easeIn) : 1 - ramp(t, at, at + dur, ease);
	return <AbsoluteFill style={{background: `rgba(${color},${a * peak})`}} />;
};

// ---------------------------------------------------------------- 08-19: one man's story. Moments of his life gather into one thread.
const STORY = [
	{label: 'ביקורים', i: 6, x: 1080, y: 150, icon: 0},
	{label: 'בדיקות', i: 7, x: 640, y: 110, icon: 1},
	{label: 'אשפוזים', i: 8, x: 250, y: 260, icon: 2},
];
const StoryIcon: React.FC<{k: number}> = ({k}) => {
	const st = {fill: 'none', stroke: '#fff4d8', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={58} height={58} viewBox="-30 -30 60 60">
			{k === 0 && <g {...st}><circle r={22} /><path d="M-10,0 H10 M0,-10 V10" /></g>}
			{k === 1 && <g {...st}><path d="M-24,2 H-12 L-6,-14 L2,16 L8,-4 L12,2 H24" /></g>}
			{k === 2 && <g {...st}><path d="M-24,12 V-14 M-24,4 H24 V14 M-16,-4 H4 a6,6 0 0 1 6,6 V4" /><circle cx={-14} cy={-6} r={4} /></g>}
		</svg>
	);
};
const StoryCards: React.FC = () => {
	const t = useT();
	const T0 = w(2, 6) - 0.3;
	const CONV = w(2, 12) - 0.1; // "סיפור"
	if (!vis(t, T0, CONV + 1.4)) return null;
	const c = ramp(t, CONV, CONV + 1.1, easeInOut);
	return (
		<AbsoluteFill>
			{STORY.map((s) => {
				const at = w(2, s.i);
				const k = ramp(t, at - 0.15, at + 0.5, ease);
				const drift = Math.sin(t * 0.7 + s.icon) * 10;
				const x = mix(s.x, 960 - 130, c);
				const y = mix(s.y + drift, 520, c);
				return (
					<div key={s.label} style={{position: 'absolute', left: x, top: y, width: 260, height: 150, borderRadius: 22, background: 'rgba(255,240,210,0.10)', border: '1.5px solid rgba(255,235,190,0.55)', boxShadow: '0 0 40px rgba(245,185,58,0.25), inset 0 0 30px rgba(255,240,210,0.08)', backdropFilter: 'blur(6px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, direction: 'rtl', fontFamily: FONT, opacity: k * (1 - c), transform: `scale(${mix(0.8, 1, k) * mix(1, 0.3, c)})`}}>
						<StoryIcon k={s.icon} />
						<div style={{fontSize: 40, fontWeight: 600, color: '#fff7e6', textShadow: SH}}>{s.label}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
/** "אלפי פרטים" -> hundreds of points of light; "סיפור אחד" -> they line up into one luminous thread */
const StoryParticles: React.FC = () => {
	const A = w(2, 9) - 0.15; // אלפי
	const CONV = w(2, 12) - 0.1;
	const END = 19.6;
	const pts = useMemo(() => {
		const r = mulberry(77);
		return Array.from({length: 900}, (_, i) => ({x: r() * 1920, y: r() * 1080, d: r() * 0.9, s: 0.6 + r() * 1.8, u: i / 900, g: r()}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < A || t > END) return;
			const c = ramp(t, CONV, CONV + 1.6, easeInOut);
			const out = 1 - ramp(t, END - 0.8, END, easeIn);
			for (const p of pts) {
				const a = ramp(t, A + p.d, A + p.d + 0.5) * out;
				if (a <= 0) continue;
				const tx = 120 + p.u * 1680;
				const ty = 560 + Math.sin(p.u * 7 + t * 1.3) * 70 + Math.sin(p.u * 23) * 6;
				const x = mix(p.x + Math.sin(t + p.g * 6) * 12, tx, c);
				const y = mix(p.y + Math.cos(t * 0.8 + p.g * 5) * 12, ty, c);
				const col: [number, number, number] = p.g < 0.55 ? [255, 214, 140] : p.g < 0.8 ? [24, 214, 150] : [0, 200, 240];
				glowDot(ctx, x, y, p.s * (1 + c * 0.6), col, a * 0.9);
			}
		},
		[pts, A, CONV],
	);
	return <CanvasLayer draw={draw} />;
};

// ---------------------------------------------------------------- 43-55: information becomes insight, questions get answers
const InsightField: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const pts = useMemo(() => {
		const r = mulberry(5);
		return Array.from({length: 520}, (_, i) => ({x: r() * 1920, y: r() * 1080, i, d: r() * 0.4}));
	}, []);
	const ORG = w(5, 1); // שהופך
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > tout) return;
			const a0 = life(t, tin, tout, 0.4, 0.5);
			const k = ramp(t, ORG - 0.2, ORG + 1.1, easeInOut);
			for (const p of pts) {
				// target: a tidy grid inside the insight card (right side)
				const col = p.i % 26, row = Math.floor(p.i / 26);
				const tx = 1060 + col * 26, ty = 330 + row * 22;
				const x = mix(p.x, tx, ramp(k, p.d, 1));
				const y = mix(p.y, ty, ramp(k, p.d, 1));
				const c: [number, number, number] = k > 0.6 ? (row % 4 === 0 ? [24, 214, 150] : [0, 200, 240]) : [170, 190, 210];
				glowDot(ctx, x, y, 2.4, c, a0);
			}
		},
		[pts, tin, tout, ORG],
	);
	return <CanvasLayer draw={draw} />;
};

const Card: React.FC<{tin: number; tout: number; x: number; y: number; wd: number; children: React.ReactNode; color?: string; from?: number}> = ({tin, tout, x, y, wd, children, color = C.cyan, from = 60}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout, 0.4, 0.35);
	const k = ramp(t, tin, tin + 0.55, ease);
	return (
		<div style={{position: 'absolute', left: x, top: y, width: wd, borderRadius: 22, border: `2px solid ${color}`, background: 'rgba(4,18,36,0.82)', boxShadow: `0 0 60px ${color}55`, padding: '26px 34px', direction: 'rtl', fontFamily: FONT, opacity: a, transform: `translateY(${(1 - k) * from}px) scale(${mix(0.94, 1, k)})`}}>
			{children}
		</div>
	);
};
const Bars: React.FC<{t0: number; ws: number[]; color?: string}> = ({t0, ws, color = 'rgba(220,240,255,0.7)'}) => {
	const t = useT();
	return (
		<>
			{ws.map((v, i) => (
				<div key={i} style={{height: 12, width: `${v * 100 * ramp(t, t0 + i * 0.12, t0 + i * 0.12 + 0.45, ease)}%`, marginBottom: 18, borderRadius: 6, background: color}} />
			))}
		</>
	);
};

const ValueScene: React.FC = () => {
	const t = useT();
	const A = 43.3;
	const Q = w(5, 3) - 0.1; // שאלות
	const ANS = w(5, 5) - 0.15; // תשובות
	const SUM = w(5, 6) - 0.2; // יכולות
	const END = w(5, 10) - 0.05; // פחות -> doctor footage
	const wave = useMemo(() => Array.from({length: 46}, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))), []);
	if (!vis(t, A, END + 0.5)) return null;
	const toSum = ramp(t, SUM + 0.25, SUM + 1.1, easeInOut);
	return (
		<AbsoluteFill>
			<Clip src={v4('v4_meet')} from={A} to={END + 0.4} startAt={2} enter="fade" fadeDur={0.4} zoom={[1.1, 1.18]} grade="warm" blur={16} dim={0.35} punch={0} />
			<Fill tin={A} tout={END + 0.4} bg="radial-gradient(ellipse 85% 75% at 50% 45%, rgba(10,40,70,0.55) 0%, rgba(3,10,22,0.82) 75%)" fi={0.35} fo={0.4} />
			<InsightField tin={A} tout={Q + 0.2} />
			<Card tin={w(5, 2) - 0.2} tout={Q + 0.15} x={1020} y={250} wd={720} color={C.green}>
				<div style={{fontSize: 46, fontWeight: 800, color: C.ice, marginBottom: 20}}>תובנה</div>
				<Bars t0={w(5, 2)} ws={[0.92, 0.7, 0.82]} />
			</Card>
			{/* question -> answer */}
			<Card tin={Q} tout={SUM + 0.1} x={980} y={260} wd={640} color="rgba(220,240,255,0.8)">
				<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
					<div style={{width: 64, height: 64, borderRadius: 32, border: '3px solid rgba(220,240,255,0.85)', color: C.ice, fontSize: 42, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>?</div>
					<div style={{flex: 1}}>
						<Bars t0={Q + 0.1} ws={[0.95, 0.6]} />
					</div>
				</div>
			</Card>
			<Card tin={ANS} tout={SUM + 0.1} x={300} y={500} wd={760} color={C.green}>
				<div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14}}>
					<div style={{width: 64, height: 64, borderRadius: 32, background: GRAD, color: '#03131f', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
					<div style={{fontSize: 40, fontWeight: 700, color: C.ice}}>תשובה</div>
				</div>
				<Bars t0={ANS + 0.15} ws={[0.96, 0.88, 0.74, 0.9]} />
			</Card>
			{/* a medical conversation becomes a summary (future capability, marked) */}
			{vis(t, SUM, END) && (
				<AbsoluteFill style={{opacity: life(t, SUM, END + 0.3, 0.35, 0.4)}}>
					<div style={{position: 'absolute', left: mix(260, 330, toSum), top: 420, width: 640, height: 220, display: 'flex', alignItems: 'center', gap: 7, opacity: 1 - toSum * 0.85, transform: `scaleY(${1 - toSum * 0.7})`}}>
						{wave.map((v, i) => (
							<div key={i} style={{width: 7, height: 200 * v * (0.6 + 0.4 * Math.sin(t * 9 + i)), borderRadius: 4, background: i % 9 < 5 ? C.cyan : '#f5b93a', opacity: 0.85}} />
						))}
					</div>
					<Card tin={SUM + 0.45} tout={END + 0.3} x={1040} y={270} wd={640} color={C.cyan} from={0}>
						<div style={{fontSize: 44, fontWeight: 800, color: C.ice, marginBottom: 22}}>סיכום ביקור</div>
						{[0.92, 0.78, 0.86].map((v, i) => (
							<div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6}}>
								<div style={{width: 14, height: 14, borderRadius: 7, background: GRAD, marginBottom: 18}} />
								<div style={{flex: 1}}>
									<Bars t0={SUM + 0.7 + i * 0.15} ws={[v]} />
								</div>
							</div>
						))}
					</Card>
					<Pill tin={SUM + 0.6} tout={END + 0.3} text="יכולת בפיתוח" x={180} y={200} />
				</AbsoluteFill>
			)}
			<SynthNote tin={A + 0.3} tout={END} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 55-69: the scale of Clalit
const Stat: React.FC<{tin: number; tout: number; big: string; small: string; y?: number; bigSize?: number; accent?: 'grad' | 'gold'; ltrBig?: boolean}> = ({tin, tout, big, small, y = 520, bigSize = 200, accent = 'grad', ltrBig}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const out = 1 - ramp(t, tout - 0.5, tout, easeIn);
	const k = ramp(t, tin - 0.1, tin + 0.7, ease);
	const k2 = ramp(t, tin + 0.25, tin + 0.9, ease);
	const sweep = ramp(t, tin + 0.2, tin + 1.4, easeInOut);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: out, filter: `blur(${(1 - out) * 12}px)`}}>
			<div style={{position: 'absolute', left: '50%', top: '50%', width: 1400, height: bigSize * 2.4, transform: 'translate(-50%,-50%)', background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(2,8,18,0.6) 0%, rgba(2,8,18,0.3) 45%, transparent 72%)', opacity: k}} />
			<div style={{position: 'relative', display: 'inline-block', fontSize: bigSize, fontWeight: 900, lineHeight: 1, letterSpacing: -3, direction: ltrBig ? 'ltr' : 'rtl', color: 'transparent', backgroundImage: accent === 'gold' ? GOLD : GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', opacity: k, transform: `scale(${mix(1.25, 1, k)})`, filter: `blur(${(1 - k) * 16}px) drop-shadow(0 6px 40px rgba(0,0,0,0.6))`}}>
				{big}
				<span style={{position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 140 - 40}%, rgba(255,255,255,0.85) ${sweep * 140 - 25}%, transparent ${sweep * 140 - 10}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{big}</span>
			</div>
			<div style={{position: 'relative', fontSize: bigSize * 0.34, fontWeight: 400, color: C.ice, textShadow: SH, marginTop: 10, opacity: k2, transform: `translateY(${(1 - k2) * 20}px)`, letterSpacing: 1}}>{small}</div>
		</div>
	);
};

/** one point becomes millions: a burst of light points across the frame on "כללית" */
const MillionBurst: React.FC<{at: number; tout: number}> = ({at, tout}) => {
	const pts = useMemo(() => {
		const r = mulberry(9);
		return Array.from({length: 1400}, () => ({a: r() * Math.PI * 2, d: Math.pow(r(), 0.6), s: 0.6 + r() * 1.6, g: r()}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < at - 0.1 || t > tout) return;
			const k = ramp(t, at, at + 2.2, ease);
			const out = 1 - ramp(t, tout - 1.2, tout, easeIn);
			for (const p of pts) {
				const rr = p.d * 1250 * k;
				const x = 960 + Math.cos(p.a) * rr * 1.2;
				const y = 560 + Math.sin(p.a) * rr * 0.62;
				const col: [number, number, number] = p.g < 0.5 ? [24, 214, 150] : p.g < 0.8 ? [0, 200, 240] : [255, 214, 140];
				glowDot(ctx, x, y, p.s, col, out * 0.75 * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.a * 5))));
			}
		},
		[pts, at, tout],
	);
	return <CanvasLayer draw={draw} />;
};

// ---------------------------------------------------------------- 69-82: beyond medicine. Tool names in type only (no vendor logos)
const ToolCard: React.FC<{tin: number; tout: number; name: string; note?: string; x: number}> = ({tin, tout, name, note, x}) => {
	const t = useT();
	if (!vis(t, tin, tout)) return null;
	const a = life(t, tin, tout, 0.35, 0.4);
	const k = ramp(t, tin, tin + 0.6, ease);
	return (
		<div style={{position: 'absolute', left: x, top: 400, width: 700, height: 250, borderRadius: 28, border: '1.5px solid rgba(200,235,255,0.5)', background: 'rgba(6,22,42,0.62)', backdropFilter: 'blur(10px)', boxShadow: `0 0 70px rgba(0,174,239,0.28)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, fontFamily: FONT, opacity: a, transform: `translateY(${(1 - k) * 50}px) scale(${mix(0.92, 1, k)})`}}>
			<div style={{fontSize: 76, fontWeight: 800, color: 'transparent', backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', letterSpacing: 0.5}}>{name}</div>
			{note && (
				<div style={{direction: 'rtl', display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 20px', borderRadius: 30, border: '2px solid #F5B93A', color: '#F5B93A', fontSize: 30, fontWeight: 600, opacity: ramp(t, tin + 0.4, tin + 0.8)}}>
					<span style={{width: 10, height: 10, borderRadius: 5, background: '#F5B93A'}} />
					{note}
				</div>
			)}
		</div>
	);
};

/** the whole world converges back into one point of light, which opens into the doctor's room */
const Converge: React.FC<{tin: number; at: number}> = ({tin, at}) => {
	const pts = useMemo(() => {
		const r = mulberry(21);
		return Array.from({length: 1100}, () => ({x: r() * 1920, y: r() * 1080, d: r() * 0.5, s: 0.7 + r() * 1.8, g: r()}));
	}, []);
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < tin || t > at + 0.4) return;
			const a0 = ramp(t, tin, tin + 0.4);
			for (const p of pts) {
				const k = ramp(t, tin + p.d, at, easeIn);
				const x = mix(p.x, 960, k), y = mix(p.y, 560, k);
				const col: [number, number, number] = p.g < 0.5 ? [255, 214, 140] : p.g < 0.8 ? [24, 214, 150] : [0, 200, 240];
				glowDot(ctx, x, y, p.s * (1 - k * 0.5), col, a0 * 0.9 * (1 - ramp(t, at, at + 0.3)));
			}
			const core = ramp(t, at - 0.6, at - 0.05, easeIn) * (1 - ramp(t, at - 0.05, at + 0.05));
			if (core > 0) glowDot(ctx, 960, 560, 30 + core * 120, [255, 240, 210], core * 0.8);
		},
		[pts, tin, at],
	);
	return <CanvasLayer draw={draw} />;
};

// ---------------------------------------------------------------- end card
const EndCard: React.FC<{tin: number}> = ({tin}) => {
	const t = useT();
	if (t < tin) return null;
	const a = ramp(t, tin, tin + 1.0, easeInOut);
	const lg = ramp(t, tin + 0.3, tin + 1.3, ease);
	const l1 = ramp(t, tin + 0.8, tin + 1.6, ease);
	const l2 = ramp(t, tin + 1.3, tin + 2.1, ease);
	const shine = ramp(t, tin + 1.0, tin + 2.4, easeInOut);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 48%, rgba(255,250,240,0.94) 0%, rgba(240,246,250,0.96) 60%, rgba(220,232,242,0.98) 100%)', opacity: a}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', opacity: lg, transform: `translateY(${(1 - lg) * 20}px) scale(${mix(0.94, 1, lg)})`}}>
				<div style={{position: 'relative', display: 'inline-block', width: 430, WebkitMaskImage: `url(${staticFile('brand/clalit-logo-transparent.png')})`, WebkitMaskSize: '100% auto', WebkitMaskRepeat: 'no-repeat'}}>
					<Img src={staticFile('brand/clalit-logo-transparent.png')} style={{width: 430, height: 'auto', display: 'block'}} />
					<div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${shine * 160 - 50}%, rgba(255,255,255,0.9) ${shine * 160 - 35}%, transparent ${shine * 160 - 20}%)`}} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)`, fontSize: 76, fontWeight: 300, color: '#0b2742', letterSpacing: -0.5}}>
				עולם שלם. <span style={{fontWeight: 800, color: 'transparent', backgroundImage: `linear-gradient(270deg, ${C.green}, ${C.cyan})`, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>בשביל רגע אחד.</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 735, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: l2, fontSize: 36, fontWeight: 500, color: '#2b4a66', letterSpacing: 0.5}}>חטיבת מערכות מידע ודיגיטל, כללית</div>
		</AbsoluteFill>
	);
};

// ================================================================= the film
export const FILM4_DURATION = 90;

export const Film4: React.FC = () => {
	const t = useT();
	// section anchors (narration word times)
	const s4f = w(4, 6) - 0.05; // "ה-AI Factory"
	const s4m = w(4, 8) - 0.1; // "תשתיות ומודלים"
	const s4c = w(4, 11) - 0.1; // "ואפשרויות חדשות" -> cloud
	const valueEnd = w(5, 10) - 0.05; // "פחות תיעוד"
	const qMore = w(5, 14) - 0.15; // "ויותר קשב"
	const BIG = 55.45; // the reveal
	const n5 = w(6, 9) - 0.05; // חמישה מיליון
	const nH = w(6, 12) - 0.05; // מיליוני מטופלים
	const n30 = w(6, 16) - 0.05; // שלושים
	const s7 = 69.35;
	const cop = w(7, 3) - 0.1;
	const gem = w(7, 6) - 0.25;
	const ways = w(7, 8) - 0.1; // דרכים חדשות
	const ppl = w(7, 11) - 0.2; // והאנשים שלנו
	const BACK = 82.25; // the world converges into the room
	const endT = w(8, 5) - 0.2; // "את העולם הזה אנחנו בונים"

	return (
		<AbsoluteFill style={{background: '#000'}}>
			{/* 00-08 the encounter */}
			<Clip src={v4('v4_meet')} from={0} to={8.0} enter="fade" fadeDur={1.6} zoom={[1.0, 1.07]} grade="warm" punch={0} />
			{/* 08-13 behind the doctor; light gathers around him */}
			<Clip src={v4('v4_behind')} from={7.5} to={11.2} startAt={0.4} enter="fade" fadeDur={0.9} zoom={[1.0, 1.08]} grade="warm" punch={0} exit="zoomThrough" />
			<Flash at={11.2} dur={0.55} peak={0.55} />
			{/* 13-19.6 his story: fragments of a life gather into one thread */}
			<Clip src={v4('v4_memories')} from={11.1} to={19.7} enter="fade" fadeDur={0.4} glowIn={0.8} zoom={[1.0, 1.08]} grade="cool" punch={0} dim={0.15} rate={0.92} />
			<StoryParticles />
			<StoryCards />
			{/* 19-28.4 the world of medical knowledge */}
			<Clip src={v4('v4_knowledge')} from={19.25} to={28.45} enter="fade" fadeDur={0.9} glowIn={0.4} zoom={[1.0, 1.1]} grade="cool" punch={0} rate={0.88} />
			<Words pieces={[{text: 'מחקרים', at: 21.4, weight: 300}, {text: '·', at: 21.6, weight: 300}, {text: 'הנחיות', at: 22.0, weight: 300}, {text: '·', at: 22.2, weight: 300}, {text: 'טיפולים', at: 22.6, weight: 300}]} tout={26.6} y={880} size={58} />
			<Words pieces={[{text: 'ידע', at: w(3, 8), weight: 300}, {text: 'שממשיך להתפתח', at: w(3, 9), accent: 'gold', weight: 700}, {text: 'בכל יום', at: w(3, 11), weight: 300}]} tout={28.2} y={180} size={64} />
			{/* 28-31 the people who move the world */}
			<Clip src="f2_engineer" from={28.4} to={29.75} enter="whip" zoom={[1.04, 1.1]} grade="cool" punch={0.03} />
			<RoleTag tin={28.55} tout={29.7} text="תשתיות" />
			<Clip src={v4('v4_security')} from={29.75} to={31.0} startAt={1.5} zoom={[1.02, 1.08]} grade="cool" punch={0.03} />
			<RoleTag tin={29.85} tout={30.95} text="אבטחת מידע" />
			{/* 31-34.5 the AI Factory */}
			<Clip src={v4('v4_factory')} from={31.0} to={s4m + 0.9} enter="flash" zoom={[1.0, 1.08]} grade="cool" punch={0.04} startAt={0.6} />
			<Words pieces={[{text: 'AI FACTORY', at: 31.15, accent: 'grad', weight: 900, ltr: true}]} tout={s4m + 0.75} y={540} size={170} />
			<Clip src="f3_flythrough" from={s4m + 0.9} to={s4c + 0.1} zoom={[1.0, 1.08]} grade="cool" punch={0.03} />
			<Words pieces={[{text: 'תשתיות', at: s4m + 0.95, weight: 700}, {text: 'ומודלים מתקדמים', at: s4m + 1.1, weight: 300}]} tout={s4c + 0.05} y={860} size={62} />
			{/* 34.5-38.4 identified medical data in the cloud */}
			<Clip src="f3_clouds" from={s4c + 0.1} to={38.4} enter="fade" fadeDur={0.5} zoom={[1.0, 1.06]} grade="bright" punch={0} />
			<Words pieces={[{text: 'אישור לעבודה עם', at: w(4, 13), weight: 300}, {text: 'מידע מזוהה בענן', at: w(4, 15), accent: 'grad', weight: 800, br: true, size: 96}]} tout={38.3} y={520} size={64} />
			{/* 38.4-43.4 the people keep the world running (music carries) */}
			<Clip src="f4_analyst" from={38.4} to={40.75} enter="whip" zoom={[1.02, 1.1]} grade="cool" punch={0.03} />
			<RoleTag tin={38.6} tout={40.7} text="דאטה" />
			<Clip src="f6_devs" from={40.75} to={43.45} zoom={[1.02, 1.1]} grade="bright" punch={0.03} exit="zoomThrough" />
			<RoleTag tin={40.9} tout={43.2} text="פיתוח" />
			{/* 43-55 knowledge that becomes value */}
			<ValueScene />
			<Clip src="f5_typing" from={valueEnd} to={qMore} enter="fade" fadeDur={0.4} zoom={[1.02, 1.08]} grade="warm" punch={0} dim={0.3} />
			<Clip src="f7_doctor_time" from={qMore} to={BIG} enter="fade" fadeDur={0.5} zoom={[1.0, 1.07]} grade="warm" punch={0} />
			<Words pieces={[{text: 'פחות תיעוד.', at: valueEnd + 0.1, weight: 700}, {text: 'יותר ידע.', at: w(5, 12), weight: 300}, {text: 'ויותר קשב לאדם.', at: qMore + 0.1, accent: 'gold', weight: 800, br: true, size: 84}]} tout={BIG - 0.1} y={860} size={66} />
			{/* 55-69 the great reveal: the scale of Clalit */}
			<Clip src={v4('v4_pullout')} from={BIG} to={n30 - 0.2} enter="flash" glowIn={0.6} zoom={[1.12, 1.0]} grade="cool" punch={0} rate={1.1} />
			<Flash at={BIG} dur={0.9} peak={0.85} />
			<MillionBurst at={w(6, 8)} tout={n30 - 0.2} />
			<Words pieces={[{text: 'בקנה המידה של', at: w(6, 5), weight: 300}, {text: 'כללית', at: w(6, 8), accent: 'grad', weight: 900, size: 120}]} tout={n5 - 0.15} y={520} size={70} />
			<Stat tin={n5} tout={nH - 0.1} big="5 מיליון" small="מבוטחים" bigSize={190} />
			<Stat tin={nH} tout={n30 - 0.25} big="מיליוני" small="מטופלים בבתי החולים" bigSize={190} />
			<Clip src={v4('v4_monument')} from={n30 - 0.2} to={s7} enter="flash" zoom={[1.0, 1.1]} grade="cool" punch={0.03} />
			<Stat tin={n30} tout={67.6} big="30" small="שנות מידע" y={470} bigSize={330} accent="gold" ltrBig />
			<Words pieces={[{text: 'מאות', at: 67.75, accent: 'grad', weight: 800}, {text: 'עולמות תוכן', at: 67.95, weight: 300}]} tout={s7 - 0.1} y={520} size={96} />
			{/* 69-82 a world of possibilities, beyond medicine */}
			<Clip src="f6_office" from={s7} to={cop - 0.05} enter="whip" zoom={[1.02, 1.08]} grade="bright" punch={0.03} />
			<Words pieces={[{text: 'ולא רק ברפואה.', at: 69.6, weight: 700}]} tout={cop - 0.1} y={880} size={72} />
			<Clip src="f6_colleagues" from={cop - 0.05} to={ways} zoom={[1.02, 1.1]} grade="bright" dim={0.35} blur={3} punch={0} />
			<ToolCard tin={cop} tout={ways - 0.05} name="Copilot Chat" x={1080} />
			<ToolCard tin={gem} tout={ways - 0.05} name="Gemini Enterprise" note="מינואר 2027" x={140} />
			<Clip src="f4_paper" from={ways} to={ppl} enter="fade" fadeDur={0.35} zoom={[1.0, 1.08]} grade="bright" punch={0} />
			<Words pieces={[{text: 'דרכים חדשות לעבוד', at: ways + 0.1, weight: 700}]} tout={ppl - 0.05} y={880} size={70} />
			<Clip src={v4('v4_builders')} from={ppl} to={BACK} enter="fade" fadeDur={0.5} zoom={[1.0, 1.08]} grade="warm" punch={0} />
			<Words pieces={[{text: 'האפשרויות', at: w(7, 16), weight: 300}, {text: 'של המחר', at: w(7, 17), accent: 'grad', weight: 800}]} tout={80.6} y={170} size={72} />
			<Converge tin={80.6} at={BACK} />
			{/* 82-90 back to the person: same room, same patient, same doctor */}
			<Clip src={v4('v4_return')} from={BACK} to={90} enter="fade" fadeDur={0.5} glowIn={1.1} zoom={[1.06, 1.0]} grade="warm" punch={0} />
			<Flash at={BACK} dur={0.8} peak={0.8} />
			<Words pieces={[{text: 'עולם שלם.', at: w(8, 0), weight: 300}, {text: 'בשביל רגע אחד.', at: w(8, 2), accent: 'gold', weight: 800}]} tout={endT + 0.2} y={880} size={84} />
			<EndCard tin={endT} />
			<Vignette strength={0.45} />
			<Grain opacity={0.045} />
			<Audio src={staticFile('v4/audio/film4_mix.wav')} />
		</AbsoluteFill>
	);
};
