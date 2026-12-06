import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Card, Eyebrow} from '../components/Type';
import {EnergyStream} from '../components/EnergyStream';
import {LightSweep, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';

const S = 's3';

type Content = {
	eyebrow: string;
	hero: string;
	heroSub: string;
	core: {title: string; sub: string};
	clouds: {name: string; sub: string}[];
	capabilities: string[];
};

/** "AI FACTORY" reveal: letters assemble from depth with a light sweep, like a product unveil. */
const HeroTitle: React.FC<{text: string; sub: string; tin: number; tout: number}> = ({text, sub, tin, tout}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const out = ramp(t, tout - 0.6, tout, easeIn);
	const sweep = ramp(t, tin + 0.5, tin + 1.8);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
			<div style={{display: 'flex', direction: 'ltr', fontFamily: FONT, fontWeight: 900, fontSize: 210, letterSpacing: 18, position: 'relative'}}>
				{text.split('').map((ch, i) => {
					const k = ramp(t, tin + i * 0.045, tin + 0.9 + i * 0.045, ease);
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								minWidth: ch === ' ' ? 70 : undefined,
								opacity: k * (1 - out),
								transform: `translateZ(0) scale(${mix(2.2, 1, k) + out * 0.3}) translateY(${(1 - k) * -40}px)`,
								filter: `blur(${(1 - k) * 20 + out * 18}px)`,
								color: 'transparent',
								backgroundImage: `linear-gradient(180deg, #ffffff 0%, ${C.ice} 45%, ${C.cyan} 100%)`,
								WebkitBackgroundClip: 'text',
								textShadow: `0 0 70px rgba(0,200,240,${0.45 * k})`,
							}}
						>
							{ch}
						</span>
					);
				})}
				<div style={{position: 'absolute', inset: 0, display: 'flex', color: 'transparent', backgroundImage: `linear-gradient(100deg, transparent ${sweep * 140 - 40}%, rgba(255,255,255,0.9) ${sweep * 140 - 25}%, transparent ${sweep * 140 - 10}%)`, WebkitBackgroundClip: 'text', opacity: 1 - out}}>
					{text.split('').map((ch, i) => (
						<span key={i} style={{display: 'inline-block', minWidth: ch === ' ' ? 70 : undefined, transform: `scale(${mix(2.2, 1, ramp(t, tin + i * 0.045, tin + 0.9 + i * 0.045, ease)) + out * 0.3})`}}>
							{ch}
						</span>
					))}
				</div>
			</div>
			<div style={{width: `${ramp(t, tin + 0.9, tin + 1.8) * 820}px`, height: 2, background: `linear-gradient(90deg, transparent, ${C.green}, ${C.cyan}, transparent)`, margin: '10px 0 26px', opacity: 1 - out, boxShadow: `0 0 18px ${C.cyan}`}} />
			<div style={{fontFamily: FONT, direction: 'rtl', fontSize: 52, fontWeight: 500, color: C.ice, letterSpacing: 1, opacity: ramp(t, tin + 1.1, tin + 1.8) * (1 - out), transform: `translateY(${(1 - ramp(t, tin + 1.1, tin + 1.9)) * 20}px)`}}>
				{sub}
			</div>
		</AbsoluteFill>
	);
};

/** 3D architecture plane: DGX core in the centre, four cloud environments around it, live data packets. */
const Architecture: React.FC<{c: Content; tin: number; tout: number; cloudT: number[]; capT: number[]}> = ({c, tin, tout, cloudT, capT}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 1.0) * (1 - ramp(t, tout - 0.6, tout, easeIn));
	const tilt = mix(52, 40, ramp(t, tin, tout, easeInOut));
	const rot = mix(-8, 8, ramp(t, tin, tout, easeInOut));
	const W = 1640, H = 1000;
	const core = {x: W / 2, y: H / 2};
	const nodes = [
		{x: 230, y: 200},
		{x: W - 230, y: 200},
		{x: 230, y: H - 170},
		{x: W - 230, y: H - 170},
	];
	const capOn = capT.map((ct) => ramp(t, ct, ct + 0.5));
	const par = ramp(t, capT[0], capT[0] + 1.5);
	return (
		<AbsoluteFill style={{perspective: 1500, opacity: a}}>
			<div
				style={{
					position: 'absolute',
					left: (1920 - W) / 2,
					top: (1080 - H) / 2 + 30,
					width: W,
					height: H,
					transformStyle: 'preserve-3d',
					transform: `rotateX(${tilt}deg) rotateZ(${rot}deg)`,
				}}
			>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<defs>
						<radialGradient id="plane" cx="50%" cy="50%" r="60%">
							<stop offset="0%" stopColor="rgba(0,174,239,0.22)" />
							<stop offset="100%" stopColor="rgba(0,174,239,0)" />
						</radialGradient>
						<linearGradient id="link" x1="0" x2="1">
							<stop offset="0%" stopColor={C.green} />
							<stop offset="100%" stopColor={C.cyan} />
						</linearGradient>
					</defs>
					<rect x={0} y={0} width={W} height={H} fill="url(#plane)" />
					{Array.from({length: 31}, (_, i) => (
						<line key={'v' + i} x1={i * 50} y1={0} x2={i * 50} y2={H} stroke="rgba(120,210,255,0.08)" />
					))}
					{Array.from({length: 21}, (_, i) => (
						<line key={'h' + i} x1={0} y1={i * 50} x2={W} y2={i * 50} stroke="rgba(120,210,255,0.08)" />
					))}
					{/* parallel compute cells lighting in waves around the core */}
					{Array.from({length: 12 * 6}, (_, i) => {
						const cx = core.x - 300 + (i % 12) * 50, cy = core.y - 150 + Math.floor(i / 12) * 50;
						const wave = 0.5 + 0.5 * Math.sin(t * 6 - (i % 12) * 0.6 - Math.floor(i / 12) * 0.9);
						return <rect key={'c' + i} x={cx + 4} y={cy + 4} width={42} height={42} rx={5} fill={`rgba(0,200,240,${(0.05 + 0.32 * wave) * par})`} stroke={`rgba(0,200,240,${0.25 * par})`} />;
					})}
					{nodes.map((n, i) => {
						const on = ramp(t, cloudT[i], cloudT[i] + 0.8, ease);
						const len = Math.hypot(n.x - core.x, n.y - core.y);
						return (
							<g key={i} opacity={on}>
								<line x1={core.x} y1={core.y} x2={mix(core.x, n.x, on)} y2={mix(core.y, n.y, on)} stroke="url(#link)" strokeWidth={4} opacity={0.85} />
								<line x1={core.x} y1={core.y} x2={n.x} y2={n.y} stroke={C.cyan} strokeWidth={14} opacity={0.08} />
								{Array.from({length: 5}, (_, p) => {
									const u = ((t * 0.55 + p / 5 + i * 0.13) % 1) * on;
									const back = p % 2 === 1;
									const uu = back ? 1 - u : u;
									return <circle key={p} cx={mix(core.x, n.x, uu)} cy={mix(core.y, n.y, uu)} r={7} fill={back ? C.green : '#bff6ff'} opacity={0.9 * Math.sin(Math.PI * u)} />;
								})}
								<circle cx={n.x} cy={n.y} r={70 + 8 * Math.sin(t * 3 + i)} fill="rgba(0,174,239,0.08)" stroke={C.cyan} strokeWidth={2} strokeDasharray={`${len / 20} 12`} />
							</g>
						);
					})}
					<circle cx={core.x} cy={core.y} r={120} fill="rgba(0,166,81,0.12)" stroke={C.green} strokeWidth={3} />
					<circle cx={core.x} cy={core.y} r={160 + 10 * Math.sin(t * 2)} fill="none" stroke={C.cyan} strokeWidth={1.5} strokeDasharray="4 10" />
				</svg>
				{/* billboard labels (counter-rotated so they face the camera) */}
				{[{...core, title: c.core.title, sub: c.core.sub, on: 1, big: true}, ...nodes.map((n, i) => ({...n, title: c.clouds[i].name, sub: c.clouds[i].sub, on: ramp(t, cloudT[i] + 0.15, cloudT[i] + 0.8), big: false}))].map((l, i) => (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: l.x - 260,
							top: l.y - (l.big ? 175 : 190),
							width: 520,
							textAlign: 'center',
							transformOrigin: '50% 100%',
							transform: `rotateZ(${-rot}deg) rotateX(${-tilt}deg) translateY(${(1 - l.on) * 30}px)`,
							opacity: l.on,
							fontFamily: FONT,
						}}
					>
						<div style={{direction: l.title.match(/[A-Za-z]/) ? 'ltr' : 'rtl', fontSize: l.big ? 72 : 62, fontWeight: 800, color: C.ice, textShadow: '0 4px 30px rgba(0,0,0,0.9)'}}>{l.title}</div>
						<div style={{direction: 'rtl', fontSize: l.big ? 32 : 30, color: l.big ? C.green : C.cyan, fontWeight: 600, textShadow: '0 2px 20px rgba(0,0,0,0.9)'}}>{l.sub}</div>
					</div>
				))}
			</div>
			{/* capability chips */}
			<div style={{position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, direction: 'rtl', fontFamily: FONT}}>
				{c.capabilities.map((cap, i) => (
					<div key={cap} style={{padding: '14px 34px', borderRadius: 40, background: 'rgba(6,20,38,0.75)', border: `1.5px solid ${i === 1 ? C.green : C.cyan}`, color: C.ice, fontSize: 32, fontWeight: 700, opacity: capOn[i], transform: `translateY(${(1 - capOn[i]) * 30}px)`, boxShadow: `0 0 30px rgba(0,200,240,${0.25 * capOn[i]})`}}>
						{cap}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const S3: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const c = sceneContent(S).onScreen as Content;
	const titleT = RW(S, 's3_1', 2) - 0.15; // "ה-AI Factory"
	const dgxT = RW(S, 's3_2', 6);
	const archIn = RW(S, 's3_2', 9) - 0.6; // "תשתיות ענן"
	const cloudT = [RW(S, 's3_2', 10), RW(S, 's3_2', 13), RW(S, 's3_2', 14), RW(S, 's3_2', 15)];
	const capT = [RW(S, 's3_3', 2), RW(S, 's3_3', 4), RW(S, 's3_3', 6)];
	const archOut = RW(S, 's3_4', 0) + 0.4;
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s3_entry" from={0} dur={3.6} enter="flash" enterDur={0.6} zoom={[1.0, 1.18]} rate={1.0} />
			<Shot src="s3_rack" from={3.4} dur={dgxT - 0.6 - 3.4} enter="blur" enterDur={0.8} zoom={[1.08, 1.16]} rate={0.7} dim={0.25} />
			<Shot src="s3_gpu" from={dgxT - 0.6} dur={archIn - dgxT + 0.6} enter="whipL" enterDur={0.45} zoom={[1.05, 1.2]} rate={0.8} />
			<Shot src="s3_overhead" from={archIn} dur={archOut - archIn} enter="zoom" enterDur={0.9} zoom={[1.15, 1.3]} rate={0.8} dim={0.55} blurBg={3} grade="deep" />
			<Shot src="s3_fiber" from={archOut - 0.2} dur={4.6} enter="blur" enterDur={0.8} zoom={[1.05, 1.25]} rate={0.75} />
			<Shot src="s3_rack" from={archOut + 4.4} dur={28 - archOut - 4.4} enter="whipR" enterDur={0.5} startAt={5} zoom={[1.1, 1.3]} rate={0.8} />
			<TextScrim side="center" amount={0.55 * ramp(t, titleT - 0.5, titleT) * (1 - ramp(t, dgxT - 1.2, dgxT - 0.6))} />
			<HeroTitle text={c.hero} sub={c.heroSub} tin={titleT} tout={dgxT - 0.6} />
			<Eyebrow text={c.eyebrow} tin={titleT + 1.6} tout={dgxT - 0.6} y={150} />
			<TextScrim side="right" amount={0.6 * ramp(t, dgxT - 0.4, dgxT) * (1 - ramp(t, archIn - 0.3, archIn))} />
			<Card x={1920 - 140 - 640} y={360} w={640} tin={dgxT - 0.1} tout={archIn + 0.2} title={c.core.title} sub={c.core.sub} en="COMPUTE CORE" accent={C.green} from="right" titleSize={68} />
			<Architecture c={c} tin={archIn + 0.2} tout={archOut} cloudT={cloudT} capT={capT} />
			<LightSweep tin={titleT + 0.4} dur={1.0} />
			{/* the stream leaves the infrastructure: fibers -> the city */}
			<EnergyStream
				path={[
					[960, 1150],
					[700, 700],
					[1300, 420],
					[1000, -120],
				]}
				head={(tt) => ramp(tt, 25.2, 27.4, easeInOut)}
				tail={(tt) => ramp(tt, 26.4, 28.6, easeInOut)}
				alpha={(tt) => 1 - ramp(tt, 28.2, 28.8)}
				seed={5}
				spread={34}
			/>
		</AbsoluteFill>
	);
};
