import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS, ease, easeIn, ramp} from '../cues';
import {C, FONT} from '../theme';

const useT = () => useCurrentFrame() / FPS;

type Pos = {x?: number; y?: number; align?: 'right' | 'center' | 'left'; width?: number};

const posStyle = ({x = 140, y = 420, align = 'right', width = 1400}: Pos): React.CSSProperties => {
	const base: React.CSSProperties = {position: 'absolute', top: y, width, direction: 'rtl', fontFamily: FONT};
	if (align === 'right') return {...base, right: x, textAlign: 'right'};
	if (align === 'left') return {...base, left: x, textAlign: 'right'};
	return {...base, left: (1920 - width) / 2, textAlign: 'center'};
};

/** Small uppercase-style label with a glowing accent line (reference-film style eyebrow). */
export const Eyebrow: React.FC<Pos & {text: string; tin: number; tout: number; color?: string}> = ({text, tin, tout, color = C.cyan, ...pos}) => {
	const t = useT();
	const a = ramp(t, tin, tin + 0.6) * (1 - ramp(t, tout - 0.4, tout, easeIn));
	const line = ramp(t, tin, tin + 0.9);
	const align = pos.align ?? 'right';
	return (
		<div style={{...posStyle(pos), opacity: a}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18, justifyContent: align === 'center' ? 'center' : 'flex-start'}}>
				<div style={{width: 6, height: 30, background: color, boxShadow: `0 0 16px ${color}`, transform: `scaleY(${line})`}} />
				<div style={{fontSize: 30, fontWeight: 500, letterSpacing: 1, color, textShadow: `0 0 24px ${color}66`, transform: `translateX(${(1 - a) * 20}px)`}}>
					{text}
				</div>
			</div>
		</div>
	);
};

/** Kinetic headline: words rise out of a soft blur, one after another (RTL order).
 * `times` (absolute to parent) lets each word land exactly on the spoken word. */
export const Kinetic: React.FC<
	Pos & {
		text: string;
		tin: number;
		tout: number;
		size?: number;
		weight?: number;
		color?: string;
		accent?: string[]; // words drawn in the brand gradient
		stagger?: number;
		times?: number[];
		glow?: boolean;
		exit?: 'up' | 'blur' | 'fade';
		lineHeight?: number;
		tracking?: number;
	}
> = ({text, tin, tout, size = 96, weight = 800, color = C.ice, accent = [], stagger = 0.07, times, glow = true, exit = 'blur', lineHeight = 1.12, tracking = -1, ...pos}) => {
	const t = useT();
	const words = text.split(' ');
	const out = ramp(t, tout - 0.45, tout, easeIn);
	if (t < tin - 0.1 || t > tout + 0.1) return null;
	return (
		<div style={{...posStyle(pos), fontSize: size, fontWeight: weight, lineHeight, letterSpacing: tracking}}>
			{words.map((w, i) => {
				const t0 = times?.[i] ?? tin + i * stagger;
				const k = ramp(t, t0, t0 + 0.65, ease);
				const isAcc = accent.some((a) => w.includes(a));
				const blur = (1 - k) * 14 + (exit === 'blur' ? out * 16 : 0);
				const ty = (1 - k) * size * 0.45 - (exit === 'up' ? out * size * 0.4 : 0);
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							marginLeft: size * 0.24,
							opacity: k * (1 - out),
							filter: `blur(${blur.toFixed(2)}px)`,
							transform: `translateY(${ty}px)`,
							color: isAcc ? 'transparent' : color,
							backgroundImage: isAcc ? `linear-gradient(270deg, ${C.green}, ${C.cyan} 70%, ${C.electric})` : undefined,
							WebkitBackgroundClip: isAcc ? 'text' : undefined,
							backgroundClip: isAcc ? 'text' : undefined,
							textShadow: glow && !isAcc ? '0 4px 40px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.4)' : undefined,
							unicodeBidi: 'isolate',
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

/** Huge flash title for the opening montage: scales through the frame with a light streak. */
export const Flash: React.FC<{text: string; tin: number; tout: number; size?: number; accent?: string[]}> = ({text, tin, tout, size = 150, accent = []}) => {
	const t = useT();
	if (t < tin || t > tout) return null;
	const k = (t - tin) / (tout - tin);
	const a = ramp(t, tin, tin + 0.18) * (1 - ramp(t, tout - 0.25, tout, easeIn));
	const s = 1.08 - 0.1 * k;
	const sweep = ramp(t, tin, tin + 0.7);
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl'}}>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: size,
					letterSpacing: -3,
					color: C.ice,
					opacity: a,
					transform: `scale(${s})`,
					filter: `blur(${(1 - ramp(t, tin, tin + 0.25)) * 12}px)`,
					textShadow: '0 0 60px rgba(0,200,240,0.35), 0 8px 50px rgba(0,0,0,0.7)',
					position: 'relative',
				}}
			>
				{[0, 1].map((layer) => (
					<div key={layer} style={layer ? {position: 'absolute', inset: 0} : undefined}>
						{text.split(' ').map((w, i) => {
							const acc = accent.some((x) => w.includes(x));
							const sweepBg = `linear-gradient(100deg, transparent ${sweep * 130 - 30}%, rgba(255,255,255,0.95) ${sweep * 130 - 18}%, transparent ${sweep * 130 - 6}%)`;
							return (
								<span
									key={i}
									style={{
										marginLeft: size * 0.22,
										unicodeBidi: 'isolate',
										color: layer || acc ? 'transparent' : undefined,
										backgroundImage: layer ? sweepBg : acc ? `linear-gradient(270deg, ${C.green}, ${C.cyan})` : undefined,
										backgroundSize: layer ? `${100 * 1}% 100%` : undefined,
										WebkitBackgroundClip: layer || acc ? 'text' : undefined,
										textShadow: layer ? 'none' : undefined,
									}}
								>
									{w}
								</span>
							);
						})}
					</div>
				))}
			</div>
		</div>
	);
};

/** Glass information card (no PowerPoint boxes: thin edge light, deep blur, accent rail). */
export const Card: React.FC<{
	x: number;
	y: number;
	w: number;
	h?: number;
	tin: number;
	tout: number;
	title: string;
	sub?: string;
	en?: string;
	num?: string;
	accent?: string;
	dimmed?: number;
	children?: React.ReactNode;
	from?: 'up' | 'right' | 'left' | 'depth';
	titleSize?: number;
}> = ({x, y, w, h, tin, tout, title, sub, en, num, accent = C.cyan, dimmed = 0, children, from = 'up', titleSize = 44}) => {
	const t = useT();
	const k = ramp(t, tin, tin + 0.8, ease);
	const o = ramp(t, tout - 0.5, tout, easeIn);
	if (t < tin - 0.05 || t > tout + 0.05) return null;
	const off = {up: `translateY(${(1 - k) * 60}px)`, right: `translateX(${(1 - k) * 120}px)`, left: `translateX(${-(1 - k) * 120}px)`, depth: `scale(${0.85 + 0.15 * k})`}[from];
	const edge = ramp(t, tin + 0.2, tin + 1.2);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				direction: 'rtl',
				fontFamily: FONT,
				opacity: k * (1 - o) * (1 - dimmed * 0.6),
				transform: `${off} translateY(${-o * 30}px)`,
				filter: `blur(${(1 - k) * 8 + o * 8}px)`,
				background: 'linear-gradient(160deg, rgba(14,40,66,0.62), rgba(6,20,38,0.78))',
				backdropFilter: 'blur(18px)',
				borderRadius: 22,
				padding: '30px 36px 32px',
				boxShadow: `0 30px 80px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(160,220,255,0.12)`,
				overflow: 'hidden',
			}}
		>
			<div style={{position: 'absolute', top: 0, right: 0, height: 3, width: `${edge * 100}%`, background: `linear-gradient(270deg, ${accent}, transparent)`, boxShadow: `0 0 20px ${accent}`}} />
			{(num || en) && (
				<div style={{display: 'flex', gap: 14, alignItems: 'baseline', marginBottom: 10}}>
					{num && <span style={{fontSize: 26, fontWeight: 800, color: accent, fontVariantNumeric: 'tabular-nums'}}>{num}</span>}
					{en && <span style={{fontSize: 20, fontWeight: 500, letterSpacing: 3, color: `${accent}`, direction: 'ltr', unicodeBidi: 'isolate'}}>{en}</span>}
				</div>
			)}
			<div style={{fontSize: titleSize, fontWeight: 800, color: C.ice, lineHeight: 1.1, letterSpacing: -0.5}}>{title}</div>
			{sub && <div style={{fontSize: 25, fontWeight: 400, color: 'rgba(220,240,255,0.78)', marginTop: 12, lineHeight: 1.35}}>{sub}</div>}
			{children}
		</div>
	);
};
