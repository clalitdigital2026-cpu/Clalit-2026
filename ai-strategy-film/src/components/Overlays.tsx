import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS, ramp} from '../cues';

/** Cinematic finishing: vignette, subtle film grain, optional side gradient for type legibility. */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse 75% 70% at 50% 50%, transparent 45%, rgba(3,10,20,${strength}) 100%)`, pointerEvents: 'none'}} />
);

/** darkens the right side (RTL text area) so type stays readable on any footage */
export const TextScrim: React.FC<{side?: 'right' | 'left' | 'bottom' | 'center'; amount?: number}> = ({side = 'right', amount = 0.7}) => {
	const g =
		side === 'right'
			? `linear-gradient(270deg, rgba(4,14,28,${amount}) 0%, rgba(4,14,28,${amount * 0.55}) 35%, transparent 65%)`
			: side === 'left'
				? `linear-gradient(90deg, rgba(4,14,28,${amount}) 0%, rgba(4,14,28,${amount * 0.55}) 35%, transparent 65%)`
				: side === 'bottom'
					? `linear-gradient(0deg, rgba(4,14,28,${amount}) 0%, transparent 55%)`
					: `radial-gradient(ellipse 60% 45% at 50% 50%, rgba(4,14,28,${amount}) 0%, transparent 100%)`;
	return <AbsoluteFill style={{background: g, pointerEvents: 'none'}} />;
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => {
	const f = useCurrentFrame();
	const x = (f * 137) % 512, y = (f * 251) % 512;
	return (
		<AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none', overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: -512, backgroundImage: `url(${staticFile('brand/grain.png')})`, backgroundSize: '512px 512px', transform: `translate(${x}px, ${y}px)`}} />
		</AbsoluteFill>
	);
};

/** diagonal light sweep used as a transition accent */
export const LightSweep: React.FC<{tin: number; dur?: number; angle?: number; color?: string}> = ({tin, dur = 0.9, angle = 105, color = '200,245,255'}) => {
	const t = useCurrentFrame() / FPS;
	if (t < tin || t > tin + dur) return null;
	const k = ramp(t, tin, tin + dur);
	const p = -30 + k * 160;
	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(${angle}deg, transparent ${p - 18}%, rgba(${color},0.08) ${p - 8}%, rgba(${color},0.55) ${p}%, rgba(${color},0.08) ${p + 8}%, transparent ${p + 18}%)`,
				mixBlendMode: 'screen',
				pointerEvents: 'none',
			}}
		/>
	);
};

export const Logo: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => (
	<Img src={staticFile('brand/clalit-logo-transparent.png')} style={{width, height: 'auto', ...style}} />
);
