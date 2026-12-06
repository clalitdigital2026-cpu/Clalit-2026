import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Card, Eyebrow, Kinetic} from '../components/Type';
import {LightSweep, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';

const S = 's6';
type Content = {eyebrow: string; tools: {name: string; sub: string}[]; kinetic: string[]};

/** neutral, abstract glyphs (deliberately NOT the vendors' logos) */
const Glyph: React.FC<{kind: number; k: number}> = ({kind, k}) => (
	<svg width={64} height={64} viewBox="0 0 64 64" style={{filter: `drop-shadow(0 0 10px ${C.cyan})`}}>
		{kind === 0 && <path d="M32 4 C34 22 42 30 60 32 C42 34 34 42 32 60 C30 42 22 34 4 32 C22 30 30 22 32 4Z" fill="none" stroke={C.cyan} strokeWidth={3} strokeDasharray={200} strokeDashoffset={200 * (1 - k)} />}
		{kind === 1 && (
			<g fill="none" stroke={C.cyan} strokeWidth={3} strokeDasharray={260} strokeDashoffset={260 * (1 - k)}>
				<rect x={8} y={14} width={48} height={36} rx={8} />
				<path d="M20 32 h24 M32 22 v20" />
			</g>
		)}
		{kind === 2 && (
			<g fill="none" stroke={C.green} strokeWidth={3} strokeDasharray={260} strokeDashoffset={260 * (1 - k)}>
				<path d="M22 18 L8 32 L22 46 M42 18 L56 32 L42 46 M36 12 L28 52" />
			</g>
		)}
	</svg>
);

/** a generic AI-assistant panel: prompt typed -> answer drafted */
const Assistant: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 0.6, ease) * (1 - ramp(t, tout - 0.4, tout, easeIn));
	const prompt = 'סכם לי את עיקרי המסמך';
	const typed = prompt.slice(0, Math.floor(ramp(t, tin + 0.5, tin + 1.8) * prompt.length));
	const ans = ramp(t, tin + 2.0, tin + 3.6, easeInOut);
	return (
		<div style={{position: 'absolute', left: 140, top: 250, width: 720, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, fontFamily: FONT, direction: 'rtl', borderRadius: 24, background: 'rgba(8,26,46,0.82)', backdropFilter: 'blur(16px)', boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(160,220,255,0.18)', padding: 34}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 26}}>
				<div style={{width: 14, height: 14, borderRadius: 7, background: C.green, boxShadow: `0 0 12px ${C.green}`}} />
				<div style={{fontSize: 26, fontWeight: 700, color: C.ice}}>עוזר AI ארגוני</div>
			</div>
			<div style={{fontSize: 34, color: C.ice, padding: '18px 24px', borderRadius: 16, background: 'rgba(255,255,255,0.06)', minHeight: 44}}>
				{typed}
				<span style={{opacity: Math.sin(t * 10) > 0 ? 1 : 0, color: C.cyan}}>|</span>
			</div>
			<div style={{marginTop: 24}}>
				{[0.95, 0.82, 0.9, 0.6].map((w, i) => (
					<div key={i} style={{height: 12, borderRadius: 6, marginTop: 16, width: `${w * 100 * ramp(ans, i * 0.2, i * 0.2 + 0.45)}%`, background: `linear-gradient(270deg, ${C.cyan}, rgba(0,174,239,0.25))`}} />
				))}
			</div>
		</div>
	);
};

/** process animation: 6 manual steps fold into 2 */
const Workflow: React.FC<{tin: number; fold: number; tout: number}> = ({tin, fold, tout}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 0.6) * (1 - ramp(t, tout - 0.4, tout, easeIn));
	const k = ramp(t, fold, fold + 1.4, easeInOut);
	const n = 6;
	return (
		<div style={{position: 'absolute', left: 140, top: 760, width: 900, height: 140, opacity: a}}>
			{Array.from({length: n}, (_, i) => {
				const keep = i === 0 || i === n - 1;
				const x0 = i * 150;
				const x1 = keep ? (i === 0 ? 180 : 560) : 370;
				const x = mix(x0, x1, k);
				const op = keep ? 1 : 1 - ramp(k, 0.3, 0.8);
				return (
					<div key={i} style={{position: 'absolute', left: x, top: 30, width: 120, height: 80, borderRadius: 14, border: `2px solid ${keep && k > 0.5 ? C.green : 'rgba(180,220,255,0.45)'}`, background: keep && k > 0.5 ? 'rgba(0,166,81,0.15)' : 'rgba(6,20,38,0.6)', opacity: op, boxShadow: keep && k > 0.5 ? `0 0 30px rgba(0,166,81,0.4)` : undefined, backdropFilter: 'blur(10px)', padding: '12px 14px', boxSizing: 'border-box', direction: 'rtl', fontFamily: FONT}}>
						<div style={{fontSize: 18, fontWeight: 800, color: keep && k > 0.5 ? C.green : C.cyan, lineHeight: 1}}>{keep && k > 0.5 ? (i === 0 ? 1 : 2) : i + 1}</div>
						{[0.8, 0.55].map((w, j) => (
							<div key={j} style={{height: 5, width: `${w * 100}%`, marginTop: 9, borderRadius: 3, background: keep && k > 0.5 ? 'rgba(0,166,81,0.7)' : 'rgba(180,220,255,0.35)'}} />
						))}
					</div>
				);
			})}
			<div style={{position: 'absolute', left: mix(0, 300, k), top: 68, height: 3, width: mix(870, 260, k), background: `linear-gradient(90deg, ${C.cyan}, ${C.green})`, opacity: 0.8, zIndex: -1}} />
			<div style={{position: 'absolute', left: 370 + 20, top: 40, width: 80, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ramp(k, 0.6, 1), fontFamily: FONT, fontSize: 40, color: C.cyan}}>⚡</div>
		</div>
	);
};

export const S6: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const sc = sceneContent(S);
	const c = sc.onScreen as Content;
	const asstT = RW(S, 's6_2', 0);
	const toolsT = [RW(S, 's6_3', 1), RW(S, 's6_3', 4), RW(S, 's6_3', 7)];
	const kinT = RW(S, 's6_4', 0);
	const order = [1, 0, 2]; // spoken order: מייעלים, מצמצמים, משנים
	const kTimes = [RW(S, 's6_4', 1), RW(S, 's6_4', 3), RW(S, 's6_4', 6)];
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s6_office" from={0} dur={asstT} enter="flash" enterDur={0.6} zoom={[1.02, 1.14]} rate={0.9} />
			<Shot src="s6_service" from={asstT - 0.2} dur={toolsT[0] - asstT - 0.1} enter="blur" enterDur={0.7} zoom={[1.04, 1.12]} pan={[4, 0, 6, 0]} />
			<Shot src="s6_devs" from={toolsT[0] - 0.3} dur={kinT - toolsT[0] + 0.3} enter="whipL" enterDur={0.45} zoom={[1.04, 1.14]} dim={0.4} blurBg={2} />
			<Shot src="s6_hands" from={kinT - 0.2} dur={23 - kinT + 0.2} enter="push" enterDur={0.7} zoom={[1.02, 1.16]} rate={0.75} tail={1.4} />

			<TextScrim side="right" amount={0.6 * (1 - ramp(t, asstT - 0.4, asstT))} />
			<Eyebrow text={c.eyebrow} tin={0.4} tout={asstT - 0.1} y={340} />
			<Kinetic text={sc.title === 'AI לכל עובד' ? 'מהפכת ה-AI מגיעה לכל עובד' : sc.title} tin={0.7} tout={asstT - 0.1} size={96} y={400} accent={['עובד']} stagger={0.1} />

			<TextScrim side="left" amount={0.65 * ramp(t, asstT - 0.2, asstT + 0.2) * (1 - ramp(t, toolsT[0] - 0.4, toolsT[0]))} />
			<Assistant tin={asstT + 0.1} tout={toolsT[0] - 0.1} />

			<TextScrim side="bottom" amount={0.75 * ramp(t, toolsT[0] - 0.3, toolsT[0]) * (1 - ramp(t, kinT - 0.3, kinT))} />
			{c.tools.map((tool, i) => {
				const k = ramp(t, toolsT[i], toolsT[i] + 0.8);
				return (
					<Card key={tool.name} x={1920 - 140 - 520 - i * 560} y={560} w={520} h={300} tin={toolsT[i] - 0.05} tout={kinT + 0.1} title={tool.name} sub={tool.sub} accent={i === 2 ? C.green : C.cyan} from="depth" titleSize={46}>
						<div style={{position: 'absolute', left: 30, top: 26}}>
							<Glyph kind={i} k={k} />
						</div>
					</Card>
				);
			})}

			<TextScrim side="right" amount={0.7 * ramp(t, kinT - 0.2, kinT + 0.2)} />
			{order.map((ci, row) => (
				<Kinetic key={ci} text={c.kinetic[ci]} tin={kTimes[row]} tout={23.4} size={row === 2 ? 92 : 80} weight={row === 2 ? 900 : 800} y={300 + row * 130} x={150} accent={row === 2 ? ['שחשוב', 'באמת.'] : ['יעילות.', 'ידניות.']} stagger={0.06} />
			))}
			<Workflow tin={kinT} fold={kTimes[1]} tout={22.6} />
			<LightSweep tin={toolsT[0] - 0.2} dur={0.8} />
			<LightSweep tin={kTimes[2]} dur={1.0} angle={80} />
		</AbsoluteFill>
	);
};
