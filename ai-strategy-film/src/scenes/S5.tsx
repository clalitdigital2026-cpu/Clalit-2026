import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shot} from '../components/Shot';
import {Card, Eyebrow, Kinetic} from '../components/Type';
import {mulberry} from '../components/Canvas';
import {LightSweep, TextScrim} from '../components/Overlays';
import {FPS, RW, ease, easeIn, easeInOut, mix, ramp, sceneContent} from '../cues';
import {C, FONT} from '../theme';

const S = 's5';
type Content = {
	eyebrow: string;
	predictive: {en: string; items: string[]; chartLabel: string; alert: string};
	llm: {en: string; items: string[]; summaryTitle: string; summaryLines: string[]};
	tagline: string;
};

const ItemList: React.FC<{items: string[]; times: number[]; tout: number; color: string; x: number; y: number; align?: 'left' | 'right'}> = ({items, times, tout, color, x, y, align = 'left'}) => {
	const t = useCurrentFrame() / FPS;
	const out = ramp(t, tout - 0.45, tout, easeIn);
	if (t > tout + 0.05) return null;
	return (
		<div style={{position: 'absolute', [align]: x, top: y, direction: 'rtl', fontFamily: FONT, display: 'flex', flexDirection: 'column', gap: 16}}>
			{items.map((it, i) => {
				const k = ramp(t, times[i], times[i] + 0.6, ease);
				return (
					<div key={it} style={{display: 'flex', alignItems: 'center', gap: 16, opacity: k * (1 - out), transform: `translateX(${(1 - k) * 40}px)`, filter: `blur(${(1 - k) * 6}px)`}}>
						<div style={{width: 10, height: 10, transform: 'rotate(45deg)', background: color, boxShadow: `0 0 14px ${color}`}} />
						<div style={{fontSize: 36, fontWeight: 600, color: C.ice, textShadow: '0 2px 20px rgba(0,0,0,0.8)'}}>{it}</div>
					</div>
				);
			})}
		</div>
	);
};

/** synthetic clinical trend: the model flags the change before it becomes obvious */
const TrendChart: React.FC<{tin: number; alertT: number; tout: number; label: string; alert: string}> = ({tin, alertT, tout, label, alert}) => {
	const t = useCurrentFrame() / FPS;
	const W = 820, H = 380;
	const data = useMemo(() => {
		const r = mulberry(21);
		return Array.from({length: 90}, (_, i) => {
			const base = 0.32 + 0.03 * Math.sin(i * 0.35);
			const drift = i > 52 ? Math.pow((i - 52) / 38, 1.6) * 0.42 : 0;
			return base + drift + (r() - 0.5) * 0.05;
		});
	}, []);
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 0.6) * (1 - ramp(t, tout - 0.5, tout, easeIn));
	const prog = ramp(t, tin + 0.3, alertT + 0.6, easeInOut) * 0.72;
	const n = Math.max(2, Math.floor(prog * data.length));
	const pts = data.slice(0, n).map((v, i) => [(i / (data.length - 1)) * W, H - v * H] as const);
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
	const al = ramp(t, alertT, alertT + 0.5, ease);
	const last = pts[pts.length - 1];
	// forecast cone from the alert point onward
	const fx0 = last[0], fy0 = last[1];
	const cone = `M${fx0},${fy0} L${W},${H - 0.86 * H} L${W},${H - 0.62 * H} Z`;
	return (
		<div style={{position: 'absolute', left: 130, top: 300, opacity: a, fontFamily: FONT}}>
			<svg width={W} height={H + 40} style={{overflow: 'visible'}}>
				<defs>
					<linearGradient id="tr" x1="0" x2="1">
						<stop offset="0%" stopColor={C.green} />
						<stop offset="100%" stopColor={C.cyan} />
					</linearGradient>
					<linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="rgba(0,174,239,0.30)" />
						<stop offset="100%" stopColor="rgba(0,174,239,0)" />
					</linearGradient>
				</defs>
				{[0, 1, 2, 3, 4].map((i) => (
					<line key={i} x1={0} x2={W} y1={(i * H) / 4} y2={(i * H) / 4} stroke="rgba(180,220,255,0.12)" />
				))}
				<path d={`${d} L${last[0]},${H} L0,${H} Z`} fill="url(#area)" />
				<path d={d} fill="none" stroke="url(#tr)" strokeWidth={4} style={{filter: `drop-shadow(0 0 8px ${C.cyan})`}} />
				<path d={cone} fill={`rgba(0,200,240,${0.16 * al})`} stroke={C.cyan} strokeDasharray="8 8" strokeOpacity={al} />
				<circle cx={last[0]} cy={last[1]} r={8} fill="#dffaff" />
				<circle cx={last[0]} cy={last[1]} r={16 + al * 40 * ((t * 1.2) % 1)} fill="none" stroke={C.green} strokeWidth={3} opacity={al * (1 - ((t * 1.2) % 1))} />
				<line x1={0} x2={W} y1={H} y2={H} stroke="rgba(180,220,255,0.35)" />
			</svg>
			<div style={{position: 'absolute', left: Math.min(last[0] - 40, W - 380), top: last[1] - 110, direction: 'rtl', padding: '10px 20px', borderRadius: 12, background: 'rgba(0,166,81,0.18)', border: `1.5px solid ${C.green}`, color: C.ice, fontSize: 28, fontWeight: 700, opacity: al, transform: `translateY(${(1 - al) * 16}px)`, whiteSpace: 'nowrap'}}>
				{alert}
			</div>
			<div style={{direction: 'rtl', marginTop: 4, fontSize: 20, color: 'rgba(200,225,245,0.65)'}}>{label}</div>
		</div>
	);
};

/** load forecast bars (synthetic, unlabelled values): past solid, forecast outlined */
const LoadBars: React.FC<{tin: number; tout: number}> = ({tin, tout}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 0.6) * (1 - ramp(t, tout - 0.4, tout, easeIn));
	const vals = [0.42, 0.5, 0.47, 0.58, 0.66, 0.61, 0.72, 0.8, 0.86, 0.78, 0.7, 0.62];
	return (
		<div style={{position: 'absolute', right: 140, top: 420, width: 560, opacity: a, direction: 'rtl', fontFamily: FONT}}>
			<div style={{display: 'flex', gap: 10, alignItems: 'flex-end', height: 220, direction: 'ltr'}}>
				{vals.map((v, i) => {
					const k = ramp(t, tin + 0.2 + i * 0.06, tin + 0.7 + i * 0.06, ease);
					const fc = i >= 7;
					return <div key={i} style={{flex: 1, height: `${v * k * 100}%`, borderRadius: 6, background: fc ? 'rgba(0,200,240,0.15)' : `linear-gradient(0deg, ${C.green}, ${C.cyan})`, border: fc ? `2px dashed ${C.cyan}` : undefined}} />;
				})}
			</div>
			<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 20, color: 'rgba(200,225,245,0.65)', marginTop: 10}}>
				<span>תחזית</span>
				<span>בפועל</span>
			</div>
		</div>
	);
};

/** LLM: a long medical record collapses into a focused summary */
const Summarize: React.FC<{tin: number; collapse: number; tout: number; title: string; lines: string[]}> = ({tin, collapse, tout, title, lines}) => {
	const t = useCurrentFrame() / FPS;
	const rows = useMemo(() => {
		const r = mulberry(33);
		return Array.from({length: 26}, () => 0.45 + r() * 0.55);
	}, []);
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	const a = ramp(t, tin, tin + 0.6) * (1 - ramp(t, tout - 0.5, tout, easeIn));
	const k = ramp(t, collapse, collapse + 1.3, easeInOut);
	const H = mix(640, 330, k);
	return (
		<div style={{position: 'absolute', left: 140, top: mix(220, 330, k), width: 640, height: H, opacity: a, fontFamily: FONT, direction: 'rtl', borderRadius: 20, background: 'rgba(8,26,46,0.78)', backdropFilter: 'blur(14px)', boxShadow: `0 30px 80px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(160,220,255,${0.12 + 0.3 * k})`, overflow: 'hidden', padding: '28px 34px'}}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<div style={{fontSize: 30, fontWeight: 800, color: k > 0.5 ? C.cyan : C.ice}}>{k > 0.5 ? title : 'תיק רפואי'}</div>
				<div style={{fontSize: 17, color: 'rgba(200,225,245,0.6)', border: '1px solid rgba(200,225,245,0.35)', padding: '2px 10px', borderRadius: 14}}>נתונים סינתטיים</div>
			</div>
			{rows.map((w, i) => {
				const vanish = ramp(t, collapse + (i / rows.length) * 0.6, collapse + 0.4 + (i / rows.length) * 0.6);
				return <div key={i} style={{height: 8, width: `${w * 100}%`, borderRadius: 4, background: 'rgba(180,210,235,0.35)', marginTop: i ? 13 : 22, opacity: 1 - vanish, transform: `translateY(${-vanish * 40}px) scaleX(${1 - vanish * 0.5})`, transformOrigin: 'right'}} />;
			})}
			<div style={{position: 'absolute', right: 34, left: 34, top: 96}}>
				{lines.map((l, i) => {
					const s = ramp(t, collapse + 0.9 + i * 0.25, collapse + 1.5 + i * 0.25, ease);
					return (
						<div key={l} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 26, opacity: s, transform: `translateY(${(1 - s) * 20}px)`}}>
							<div style={{width: 34, height: 34, borderRadius: 17, border: `2px solid ${C.green}`, color: C.green, fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
							<div style={{fontSize: 32, fontWeight: 600, color: C.ice}}>{l}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export const S5: React.FC = () => {
	const t = useCurrentFrame() / FPS;
	const sc = sceneContent(S);
	const c = sc.onScreen as Content;
	const predT = RW(S, 's5_2', 0);
	const alertT = RW(S, 's5_2', 4); // "מוקדם"
	const erT = RW(S, 's5_2', 7) - 0.3; // "דרך תכנון חכם"
	const llmT = RW(S, 's5_3', 0) - 0.2;
	const collapseT = RW(S, 's5_3', 3); // "המסייעים"
	const tagT = RW(S, 's5_3', -1, true) + 0.1;
	return (
		<AbsoluteFill style={{background: C.navy}}>
			<Shot src="s5_team" from={0} dur={predT} enter="zoom" enterDur={0.9} zoom={[1.02, 1.14]} rate={0.9} />
			<Shot src="s5_icu" from={predT - 0.3} dur={erT - predT + 0.3} enter="blur" enterDur={0.7} zoom={[1.04, 1.14]} rate={0.8} pan={[3, 0, 5, 0]} />
			<Shot src="s5_er" from={erT} dur={llmT - erT} enter="whipR" enterDur={0.4} zoom={[1.05, 1.12]} rate={0.9} />
			<Shot src="s5_doctor" from={llmT} dur={23 - llmT} enter="blur" enterDur={0.8} zoom={[1.02, 1.15]} rate={0.85} pan={[2, 0, 4, 0]} tail={1.4} />

			<TextScrim side="right" amount={0.6 * (1 - ramp(t, predT - 0.6, predT))} />
			<Eyebrow text={c.eyebrow} tin={0.5} tout={predT - 0.2} y={330} />
			<Kinetic text={sc.title} tin={RW(S, 's5_1', 4) - 0.3} tout={predT - 0.2} size={104} y={390} accent={['לבינה']} stagger={0.1} />

			<TextScrim side="left" amount={0.7 * ramp(t, predT - 0.3, predT) * (1 - ramp(t, tagT - 0.4, tagT))} />
			<Eyebrow text={c.predictive.en} tin={predT} tout={llmT} align="left" x={130} y={220} width={820} color={C.green} />
			<TrendChart tin={predT + 0.1} alertT={alertT} tout={erT + 0.2} label={c.predictive.chartLabel} alert={c.predictive.alert} />
			<ItemList items={c.predictive.items} times={[RW(S, 's5_2', 3), erT + 0.2, RW(S, 's5_2', 8)]} tout={llmT} color={C.green} x={130} y={760} />
			<TextScrim side="right" amount={0.6 * ramp(t, erT, erT + 0.3) * (1 - ramp(t, llmT - 0.3, llmT))} />
			<LoadBars tin={erT + 0.1} tout={llmT} />

			<Eyebrow text={c.llm.en} tin={llmT} tout={tagT} align="left" x={140} y={150} width={900} color={C.cyan} />
			<Summarize tin={llmT + 0.2} collapse={collapseT} tout={tagT} title={c.llm.summaryTitle} lines={c.llm.summaryLines} />
			<ItemList items={c.llm.items} times={[RW(S, 's5_3', 1), RW(S, 's5_3', 6), RW(S, 's5_3', 9)]} tout={tagT} color={C.cyan} x={140} y={720} />

			<TextScrim side="center" amount={0.55 * ramp(t, tagT - 0.3, tagT)} />
			<Kinetic text={c.tagline} tin={tagT} tout={23.6} size={84} weight={800} align="center" width={1800} x={0} y={460} accent={['מעצימה']} stagger={0.08} />
			<LightSweep tin={collapseT + 0.8} dur={0.9} />
		</AbsoluteFill>
	);
};
