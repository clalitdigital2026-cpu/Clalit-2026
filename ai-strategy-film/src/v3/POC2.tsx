/* POC 2: human ending + finale (S7b + S7c, film 2:48-3:15).
 * Fast montage on each phrase -> the music drops on "יש אדם": we exit the digital world through the
 * doctor's screen and he looks up at his patient -> music rebuilds over human encounters -> on
 * "היא מובילה אותה" the streams converge into the original logo -> end card. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS, ease, easeIn, ramp} from '../cues';
import {C, FONT} from '../theme';
import {Grain, Vignette} from '../components/Overlays';
import timing from './timing.json';
import {Black, Clip, Converge, DataConverge, Line, LogoReveal, NeuralSphere, Scrim, StreamAccent, useT} from './kit';

const T = timing.poc2;
const w = (i: number) => T.words[i].s;
const DROP = T.drop; // music drop (just before "יש אדם")
const REBUILD = T.rebuild; // big hit of the rebuild (on "היא מובילה אותה")
const CARD = T.splice; // music jumps to the final chord section -> end card
const END = T.duration;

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
	if (t < CARD) return null;
	const txt = (k: number, extra: React.CSSProperties): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, textAlign: 'center', direction: 'rtl', fontFamily: FONT, opacity: k * (1 - out), transform: `translateY(${(1 - k) * 30}px)`, filter: `blur(${((1 - k) * 8).toFixed(2)}px)`, ...extra});
	return (
		<>
			<div style={txt(k1, {top: 470, fontSize: 92, fontWeight: 300, color: C.ice, letterSpacing: 0})}>העתיד של הרפואה</div>
			<div style={txt(k2, {top: 575, fontSize: 150, fontWeight: 900, letterSpacing: -3, color: 'transparent', backgroundImage: `linear-gradient(270deg, ${C.green}, ${C.cyan} 70%, ${C.electric})`, WebkitBackgroundClip: 'text', backgroundClip: 'text'})}>כבר כאן.</div>
			<div style={txt(k3, {top: 808})}>
				<div style={{width: 140 * k3, height: 2, margin: '0 auto 22px', background: `linear-gradient(90deg, ${C.cyan}, ${C.green})`}} />
				<div style={{fontSize: 44, fontWeight: 500, color: C.ice, letterSpacing: 0.5}}>חטיבת מערכות מידע ודיגיטל</div>
			</div>
			<AbsoluteFill style={{background: '#000', opacity: out}} />
		</>
	);
};

const LogoMove: React.FC = () => {
	// the logo is revealed big in the centre on "מובילה", then rises to the top of the end card
	const t = useT();
	const k = ramp(t, CARD - 0.1, CARD + 0.7, ease);
	return (
		<AbsoluteFill style={{transform: `translateY(${-k * 285}px) scale(${1 - k * 0.42})`, transformOrigin: '960px 540px'}}>
			<LogoReveal tin={REBUILD - 0.15} settle={w(38) + 0.1} x={960 - 380} y={540 - 107} w={760} />
		</AbsoluteFill>
	);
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
		<Clip src="p2_doctor_lookup" from={DROP} to={w(23) - 0.05} startAt={0} rate={0.95} zoom={[1.16, 1.0]} grade="warm" enter="fade" />
		<Line words={['יש', 'אדם.']} times={[w(15), w(16)]} tout={w(23) - 0.3} size={128} weight={300} y={175} />

		{/* rebuild: human encounters */}
		<Clip src="p2_nurse_elder" from={w(23) - 0.05} to={w(26) + 0.25} startAt={1.0} rate={0.9} zoom={[1.06, 1.14]} grade="warm" enter="whip" />
		<Clip src="p2_family" from={w(26) + 0.25} to={w(31)} startAt={2.4} rate={0.9} zoom={[1.04, 1.14]} grade="warm" enter="flash" />
		<Clip src="p2_team" from={w(31)} to={REBUILD} startAt={0.8} rate={0.85} zoom={[1.0, 1.12]} grade="bright" enter="whip" />
		<Converge tin={w(34)} tout={REBUILD} hold={0.7} />

		{/* peak: logo on the rebuild hit, over the dawn building */}
		<Clip src="p2_dawn" from={REBUILD} to={END} startAt={0.2} rate={0.7} zoom={[1.0, 1.1]} grade="warm" dim={0.55} blur={3} enter="flash" />
		<Between a={REBUILD} b={END}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(2,10,22,0.55) 0%, rgba(2,10,22,0.25) 100%)'}} />
		</Between>
		<LogoMove />
		<EndCard />

		<Vignette strength={0.5} />
		<Grain opacity={0.05} />
		<Black tin={END - 0.05} tout={END + 1} />
		{audio && <Audio src={staticFile('v3/audio/poc2_mix.wav')} />}
	</AbsoluteFill>
);
