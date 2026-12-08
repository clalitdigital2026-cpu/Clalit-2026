/* POC 2: human ending + finale (S7b + S7c, film 2:48-3:15).
 * Fast montage on each phrase -> the music drops on "יש אדם": we exit the digital world through the
 * doctor's screen and he looks up at his patient -> music rebuilds over human encounters -> on
 * "היא מובילה אותה" the streams converge into the original logo -> end card. */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile} from 'remotion';
import {FPS, ease, easeIn, easeInOut, mix, ramp} from '../cues';
import {C, FONT} from '../theme';
import {Grain, Vignette} from '../components/Overlays';
import timing from './timing.json';
import {CanvasLayer, mulberry} from '../components/Canvas';
import logo from '../logoPoints.json';
import {Black, Clip, Converge, DataConverge, Line, NeuralSphere, Scrim, StreamAccent, useT} from './kit';

const T = timing.poc2;
const w = (i: number) => T.words[i].s;
const DROP = T.drop; // music drop (just before "יש אדם")
const REBUILD = T.rebuild; // big hit of the rebuild (on "היא מובילה אותה")
const CARD = T.splice; // music jumps to the final chord section -> end card
const END = T.duration;
// v3.2 finale beats: the hit -> "היא" "מובילה" "אותה!" slam -> the words burst into light -> the logo forms
const HI = w(36), MOV = w(37), OTA = w(38);
const BURST = OTA + 0.42;
const SETTLE = BURST + 0.95;
const LOGO = {x: 960 - 380, y: 540 - 107, w: 760, h: 760 / logo.aspect};
const LOGO_URL = staticFile('brand/clalit-logo-transparent.png');
const moveK = (t: number) => ramp(t, CARD - 0.1, CARD + 0.7, ease); // logo rises for the end card
const decay = (t: number, at: number, len: number) => (t < at ? 0 : Math.max(0, 1 - (t - at) / len));

const Between: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => (
	<Sequence from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((b - a) * FPS))} layout="none">
		{children}
	</Sequence>
);

const EndCard: React.FC = () => {
	const t = useT();
	const k1 = ramp(t, CARD + 0.15, CARD + 0.75, ease);
	const k2 = ramp(t, CARD + 0.55, CARD + 1.1, ease);
	const k3 = ramp(t, CARD + 1.0, CARD + 1.6, ease);
	const out = ramp(t, END - 0.9, END - 0.1, easeIn);
	const sh = ramp(t, CARD + 0.9, CARD + 1.9, easeInOut); // light glint across "כבר כאן."
	if (t < CARD) return null;
	const txt = (k: number, extra: React.CSSProperties): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: k * (1 - out), transform: `translateY(${(1 - k) * 30}px)`, filter: `blur(${((1 - k) * 8).toFixed(2)}px)`, ...extra});
	return (
		<>
			<div style={txt(k1, {top: 470, fontSize: 92, fontWeight: 300, color: INK, letterSpacing: 0})}>העתיד של הרפואה</div>
			<div style={txt(k2, {top: 575, fontSize: 150, fontWeight: 900, letterSpacing: mix(40, -3, k2), transform: `translateY(${(1 - k2) * 30}px) scale(${mix(1.18, 1, k2)})`, color: 'transparent', backgroundImage: `linear-gradient(100deg, ${C.green} 0%, ${C.cyan} ${mix(-20, 45, sh)}%, #ffffff ${mix(-10, 55, sh)}%, ${C.cyan} ${mix(0, 65, sh)}%, ${C.green} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text'})}>כבר כאן.</div>
			<div style={txt(k3, {top: 808})}>
				<div style={{width: 220 * k3, height: 3, margin: '0 auto 22px', background: `linear-gradient(90deg, ${C.cyan}, ${C.green})`}} />
				<div style={{fontSize: 44, fontWeight: 500, color: INK, letterSpacing: 0.5}}>חטיבת מערכות מידע ודיגיטל</div>
			</div>
			<AbsoluteFill style={{background: '#000', opacity: out}} />
		</>
	);
};

const INK = '#0b2742';

const BloomHold: React.FC = () => {
	const t = useT();
	const k = 1 - ramp(t, DROP + 0.04, DROP + 0.75, easeInOut);
	return <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 75% 75% at 50% 52%, rgba(240,252,255,1) 0%, rgba(120,230,255,0.85) 18%, rgba(0,174,239,0.35) 55%, rgba(2,8,18,1) 100%)'}} />;
};

const SlamScrim: React.FC = () => {
	const t = useT();
	const k = ramp(t, REBUILD + 0.05, REBUILD + 0.4) * (1 - ramp(t, BURST, SETTLE));
	return <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 60% 42% at 50% 50%, rgba(2,10,22,0.5) 0%, rgba(2,10,22,0) 100%)'}} />;
};

/** "היא מובילה אותה!" - word-by-word slams on the beats, then the words dissolve into light */
const HeroSlam: React.FC = () => {
	const t = useT();
	if (t < HI - 0.05 || t > BURST + 0.4) return null;
	const out = ramp(t, BURST - 0.05, BURST + 0.3, easeIn);
	const slam = (at: number): React.CSSProperties => {
		const k = ramp(t, at, at + 0.24, ease);
		return {opacity: ramp(t, at, at + 0.07), transform: `scale(${mix(1.7, 1, k)})`, filter: `blur(${((1 - k) * 18).toFixed(2)}px)`, display: 'inline-block'};
	};
	const grad: React.CSSProperties = {color: 'transparent', backgroundImage: `linear-gradient(270deg, #7dffb8, ${C.cyan} 55%, #e9fbff)`, WebkitBackgroundClip: 'text', backgroundClip: 'text'};
	return (
		<AbsoluteFill style={{direction: 'rtl', fontFamily: FONT, textAlign: 'center', opacity: 1 - out, transform: `scale(${1 + out * 0.3})`, filter: `blur(${(out * 22).toFixed(2)}px) brightness(${1 + out * 2.5}) drop-shadow(0 6px 30px rgba(0,10,25,0.65))`}}>
			<div style={{position: 'absolute', top: 300, left: 0, right: 0, fontSize: 112, fontWeight: 300, color: '#ffffff', letterSpacing: 2}}>
				<span style={slam(HI)}>היא</span>
			</div>
			<div style={{position: 'absolute', top: 430, left: 0, right: 0, fontSize: 236, fontWeight: 900, letterSpacing: -4, lineHeight: 1.1, color: '#ffffff'}}>
				<span style={{...slam(MOV), ...grad}}>מובילה</span> <span style={slam(OTA)}>אותה!</span>
			</div>
		</AbsoluteFill>
	);
};

/** light FX of the peak: shockwaves, beat pulses, god rays, anamorphic flare, rising embers */
const FinaleFX: React.FC = () => {
	const embers = React.useMemo(() => {
		const r = mulberry(404);
		return Array.from({length: 220}, () => ({x: r() * 1920, y: r() * 1300, v: 30 + r() * 90, s: 0.8 + r() * 2.4, ph: r() * 6.28, c: r()}));
	}, []);
	const rays = React.useMemo(() => {
		const r = mulberry(17);
		return Array.from({length: 34}, (_, i) => ({a: (i / 34) * Math.PI * 2 + r() * 0.12, wd: 0.02 + r() * 0.05, len: 900 + r() * 900, f: r() * 6.28, al: 0.4 + r() * 0.6}));
	}, []);
	const draw = React.useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t < REBUILD - 0.3) return;
			ctx.globalCompositeOperation = 'lighter';
			const cy = 540 - moveK(t) * 285;
			// god rays behind the words / logo
			const rk = ramp(t, REBUILD, REBUILD + 0.6) * (0.55 + 0.45 * decay(t, SETTLE, 2.2)) * (1 - 0.45 * ramp(t, CARD, CARD + 1.2)) * (1 - ramp(t, END - 0.9, END - 0.1));
			if (rk > 0) {
				for (const ry of rays) {
					const a = ry.a + t * 0.06;
					const al = rk * ry.al * (0.1 + 0.05 * Math.sin(t * 2.2 + ry.f));
					const g = ctx.createRadialGradient(960, cy, 0, 960, cy, ry.len);
					g.addColorStop(0, `rgba(255,248,230,${al})`);
					g.addColorStop(1, 'rgba(255,240,210,0)');
					ctx.fillStyle = g;
					ctx.beginPath();
					ctx.moveTo(960, cy);
					ctx.arc(960, cy, ry.len, a - ry.wd, a + ry.wd);
					ctx.closePath();
					ctx.fill();
				}
			}
			// shockwave rings: the rebuild hit and the burst into the logo
			for (const [at, big] of [[REBUILD, 1], [BURST, 0.8]] as [number, number][]) {
				const k = ramp(t, at, at + 1.0, ease);
				if (t < at || k >= 1) continue;
				const rad = 140 + k * 1500 * big;
				ctx.save();
				ctx.filter = `blur(${(10 + k * 14).toFixed(1)}px)`;
				ctx.strokeStyle = `rgba(215,250,255,${(1 - k) * 0.7})`;
				ctx.lineWidth = 14 + (1 - k) * 70 * big;
				ctx.beginPath();
				ctx.ellipse(960, 540, rad, rad * 0.62, 0, 0, Math.PI * 2);
				ctx.stroke();
				ctx.restore();
			}
			// light pulses on each slammed word
			for (const at of [REBUILD, MOV, OTA, BURST]) {
				const k = at === BURST ? ramp(t, at - 0.12, at) * decay(t, at, 0.6) : decay(t, at, 0.5);
				if (k <= 0) continue;
				const g = ctx.createRadialGradient(960, 520, 0, 960, 520, 1000);
				g.addColorStop(0, `rgba(240,252,255,${(at === BURST ? 1 : 0.55) * k})`);
				g.addColorStop(0.3, `rgba(0,200,240,${0.22 * k})`);
				g.addColorStop(1, 'rgba(0,174,239,0)');
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, 1920, 1080);
			}
			// anamorphic flare when the logo lands
			const fk = ramp(t, SETTLE - 0.15, SETTLE + 0.05) * decay(t, SETTLE + 0.05, 1.4);
			if (fk > 0) {
				const fw = 300 + 1500 * ramp(t, SETTLE - 0.15, SETTLE + 0.5, ease);
				const g = ctx.createRadialGradient(960, cy, 0, 960, cy, fw);
				g.addColorStop(0, `rgba(255,255,255,${0.95 * fk})`);
				g.addColorStop(0.2, `rgba(120,225,255,${0.5 * fk})`);
				g.addColorStop(1, 'rgba(0,174,239,0)');
				ctx.save();
				ctx.translate(960, cy);
				ctx.scale(1, 0.012);
				ctx.translate(-960, -cy);
				ctx.fillStyle = g;
				ctx.fillRect(960 - fw, cy - fw, fw * 2, fw * 2);
				ctx.restore();
			}
			// embers drifting up through the light
			const ek = ramp(t, REBUILD, REBUILD + 1.0) * (1 - ramp(t, END - 0.9, END - 0.1));
			if (ek > 0) {
				for (const e of embers) {
					const y = (((e.y - (t - REBUILD) * e.v) % 1300) + 1300) % 1300 - 100;
					const x = e.x + Math.sin(t * 0.9 + e.ph) * 24;
					const tw = 0.55 + 0.45 * Math.sin(t * 3 + e.ph * 3);
					const col = e.c < 0.4 ? '255,214,150' : e.c < 0.75 ? '120,230,255' : '120,255,180';
					ctx.fillStyle = `rgba(${col},${0.5 * ek * tw})`;
					ctx.beginPath();
					ctx.arc(x, y, e.s, 0, Math.PI * 2);
					ctx.fill();
				}
			}
		},
		[embers, rays],
	);
	return <CanvasLayer draw={draw} blend="normal" />;
};

/** the words collapse to a point of light that explodes into the logo's particles, which lock into the original file */
const LogoBurst: React.FC = () => {
	const t = useT();
	const pts = React.useMemo(() => {
		const r = mulberry(77);
		return (logo.points as [number, number, string][]).map(([px, py, col]) => {
			const a = r() * Math.PI * 2, d = 260 + r() * 900;
			return {tx: LOGO.x + px * LOGO.w, ty: LOGO.y + py * LOGO.h, bx: 960 + Math.cos(a) * d, by: 540 + Math.sin(a) * d * 0.58, d: r(), col: col === 'g' ? '0,166,81' : '0,174,239'};
		});
	}, []);
	const draw = React.useCallback(
		(ctx: CanvasRenderingContext2D, tt: number) => {
			if (tt < BURST - 0.02 || tt > SETTLE + 0.7) return;
			const ex = ramp(tt, BURST, BURST + 0.38, ease);
			const fade = 1 - ramp(tt, SETTLE, SETTLE + 0.6);
			for (const p of pts) {
				const k = ramp(tt, BURST + 0.22 + p.d * 0.22, SETTLE - 0.06 + p.d * 0.06, easeInOut);
				const sw = (1 - k) * 90;
				const sx = mix(960, p.bx, ex) + Math.cos(p.d * 40 + tt * 5) * sw;
				const sy = mix(540, p.by, ex) + Math.sin(p.d * 40 + tt * 5) * sw * 0.6;
				const x = mix(sx, p.tx, k), y = mix(sy, p.ty, k);
				ctx.fillStyle = `rgba(255,255,255,${0.25 * fade * (1 - k * 0.6)})`;
				ctx.beginPath();
				ctx.arc(x, y, 5, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = `rgba(${p.col},${fade})`;
				ctx.beginPath();
				ctx.arc(x, y, 2.1, 0, Math.PI * 2);
				ctx.fill();
			}
		},
		[pts],
	);
	const a = ramp(t, SETTLE - 0.2, SETTLE + 0.25);
	const pop = decay(t, SETTLE - 0.2, 0.7);
	const g1 = ramp(t, SETTLE + 0.1, SETTLE + 0.9, easeInOut), g2 = ramp(t, CARD + 0.85, CARD + 1.75, easeInOut);
	const sweep = t < CARD ? g1 : g2;
	const showSweep = (t > SETTLE + 0.1 && t < SETTLE + 0.9) || (t > CARD + 0.85 && t < CARD + 1.75);
	const mask: React.CSSProperties = {WebkitMaskImage: `url(${LOGO_URL})`, maskImage: `url(${LOGO_URL})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'};
	const m = moveK(t);
	return (
		<AbsoluteFill style={{transform: `translateY(${-m * 285}px) scale(${(1 - m * 0.42) * (1 + ramp(t, SETTLE, CARD, (x) => x) * 0.035)})`, transformOrigin: '960px 540px'}}>
			<CanvasLayer draw={draw} blend="normal" />
			<div style={{position: 'absolute', left: LOGO.x, top: LOGO.y, width: LOGO.w, height: LOGO.h, opacity: a, transform: `scale(${1 + pop * 0.06})`, filter: `blur(${((1 - ramp(t, SETTLE - 0.2, SETTLE + 0.3)) * 8).toFixed(2)}px) drop-shadow(0 0 ${(40 * pop + 6).toFixed(1)}px rgba(255,255,255,${(0.5 + 0.5 * pop).toFixed(2)}))`}}>
				<Img src={LOGO_URL} style={{width: LOGO.w, height: LOGO.h}} />
				{showSweep && <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(105deg, rgba(255,255,255,0) ${mix(-40, 100, sweep)}%, rgba(255,255,255,0.95) ${mix(-30, 110, sweep)}%, rgba(255,255,255,0) ${mix(-20, 120, sweep)}%)`}} />}
			</div>
		</AbsoluteFill>
	);
};

/** warm light that opens behind the logo (no more dark background): the dawn breaks through */
const LightPlate: React.FC = () => {
	const t = useT();
	if (t < REBUILD) return null;
	const k = ramp(t, SETTLE - 0.5, SETTLE + 0.5, ease);
	const c = ramp(t, CARD - 0.1, CARD + 0.9, easeInOut);
	const cy = mix(50, 47, c);
	const ex = mix(38, 72, c), ey = mix(32, 64, c);
	const al = k * mix(0.74, 0.88, c);
	return <AbsoluteFill style={{background: `radial-gradient(ellipse ${ex}% ${ey}% at 50% ${cy}%, rgba(255,253,247,${al}) 0%, rgba(255,250,240,${al * 0.8}) 38%, rgba(255,244,228,${al * 0.35}) 70%, rgba(255,240,220,0) 100%)`}} />;
};

/** small camera shake on the slams */
const Shake: React.FC<{children: React.ReactNode}> = ({children}) => {
	const t = useT();
	let x = 0, y = 0;
	for (const [at, amp] of [[REBUILD, 14], [MOV, 10], [OTA, 12], [BURST, 7]] as [number, number][]) {
		const k = decay(t, at, 0.4);
		x += Math.sin((t - at) * 90) * amp * k * k;
		y += Math.cos((t - at) * 70) * amp * 0.6 * k * k;
	}
	return <AbsoluteFill style={{transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`}}>{children}</AbsoluteFill>;
};

export const POC2: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: '#000'}}>
		{/* "כי בסופו של דבר" - the stream accelerates */}
		<Between a={0} b={w(4)}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 50%, #0a2440 0%, #020812 75%)'}} />
		</Between>
		<StreamAccent tin={0} tout={w(4) + 0.15} path={[[2000, 300], [1300, 900], [600, 200], [-80, 700]]} seed={7} />

		{/* fast montage: one image per phrase */}
		<Clip src="p2_server" from={w(4) - 0.08} to={w(7) - 0.08} startAt={0.6} rate={1.4} zoom={[1.05, 1.22]} enter="flash" />
		<Clip src="p2_code" from={w(7) - 0.08} to={w(10) - 0.08} startAt={2.0} rate={1.3} zoom={[1.05, 1.2]} enter="glitch" />
		<NeuralSphere tin={w(10) - 0.08} tout={w(12) - 0.06} z0={-1200} z1={-650} />
		<DataConverge tin={w(12) - 0.06} tout={DROP + 0.05} cx={960} cy={560} />
		<Between a={w(4) - 0.1} b={DROP}>
			<Scrim amount={0.5} />
		</Between>
		<Line words={['מאחורי', 'כל', 'שרת.']} times={[w(4), w(5), w(6)]} tout={w(7) - 0.1} size={140} />
		<Line words={['כל', 'שורת', 'קוד.']} times={[w(7), w(8), w(9)]} tout={w(10) - 0.1} size={140} />
		<Line words={['כל', 'מודל.']} times={[w(10), w(11)]} tout={w(12) - 0.08} size={150} />
		<Line words={['כל', 'פיסת', 'דאטה.']} times={[w(12), w(13), w(14)]} tout={DROP - 0.1} size={140} y={250} />

		{/* the drop: out of the digital world, through the doctor's screen, into the room */}
		{/* v3.2: the light of the converging data holds and the room emerges out of it (no dip to black);
		    startAt skips a stray first frame inside the Grok clip that caused the visual jump */}
		<Between a={DROP + 0.04} b={DROP + 0.75}>
			<BloomHold />
		</Between>
		<Clip src="p2_doctor_lookup" from={DROP - 0.2} to={w(23) - 0.05} startAt={0.3} rate={0.95} zoom={[1.12, 1.0]} grade="warm" enter="fade" fadeDur={0.75} glowIn={0.9} punch={0} />
		<Line words={['יש', 'אדם.']} times={[w(15), w(16)]} tout={w(23) - 0.3} size={128} weight={300} y={175} />

		{/* rebuild: human encounters */}
		<Clip src="p2_nurse_elder" from={w(23) - 0.05} to={w(26) + 0.25} startAt={1.0} rate={0.9} zoom={[1.06, 1.14]} grade="warm" enter="whip" />
		<Clip src="p2_family" from={w(26) + 0.25} to={w(31)} startAt={2.4} rate={0.9} zoom={[1.04, 1.14]} grade="warm" enter="flash" />
		<Clip src="p2_team" from={w(31)} to={REBUILD} startAt={0.8} rate={0.85} zoom={[1.0, 1.2]} grade="bright" enter="whip" />
		<Between a={w(31) - 0.1} b={REBUILD}>
			<Scrim where="bottom" amount={0.75} />
		</Between>
		<Converge tin={w(34)} tout={REBUILD} hold={0.7} />
		{/* v3.2 kinetic build-up into the peak */}
		<Line words={['לא', 'רק', 'עוקבת', 'אחרי', 'המהפכה']} times={[w(31), w(32), w(33), w(34), w(35)]} tout={REBUILD - 0.04} size={100} weight={300} y={890} accent={['המהפכה']} />

		{/* v3.2 peak: the hit opens onto the dawn in full light, "היא מובילה אותה!" slams, then bursts into the logo */}
		<Shake>
			<Clip src="p2_dawn" from={REBUILD} to={END} startAt={0.2} rate={0.7} zoom={[1.1, 1.0]} grade="warm" dim={0.06} enter="flash" />
			<Between a={REBUILD} b={SETTLE + 0.4}>
				<SlamScrim />
			</Between>
			<FinaleFX />
			<LightPlate />
			<HeroSlam />
			<LogoBurst />
		</Shake>
		<EndCard />

		<Vignette strength={0.4} />
		<Grain opacity={0.05} />
		<Black tin={END - 0.05} tout={END + 1} />
		{audio && <Audio src={staticFile('v3/audio/poc2_mix.wav')} />}
	</AbsoluteFill>
);
