import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS, ease, easeInOut, mix, ramp} from '../cues';

export type Enter = 'cut' | 'fade' | 'zoom' | 'whipL' | 'whipR' | 'flash' | 'iris' | 'blur' | 'push';

export type ShotProps = {
	src: string; // id of a Grok clip in public/grok
	from: number; // seconds, relative to the parent sequence
	dur: number; // visible seconds (a tail is added so the next shot can transition over it)
	startAt?: number; // seconds into the source clip
	rate?: number; // playback rate (<1 = slow motion)
	zoom?: [number, number]; // scale at start / end of the shot
	pan?: [number, number, number, number]; // x0,y0,x1,y1 in % of frame
	enter?: Enter;
	enterDur?: number;
	grade?: 'cool' | 'neutral' | 'warm' | 'deep';
	dim?: number; // 0..1 darken to make room for graphics
	blurBg?: number; // px blur (for graphics-heavy moments)
	tail?: number;
	irisCenter?: [number, number];
};

const GRADES: Record<string, string> = {
	cool: 'saturate(0.92) contrast(1.08) brightness(0.96) hue-rotate(-4deg)',
	neutral: 'saturate(1.0) contrast(1.05)',
	warm: 'saturate(1.04) contrast(1.04) brightness(1.03) sepia(0.06)',
	deep: 'saturate(0.85) contrast(1.12) brightness(0.82)',
};

const Inner: React.FC<ShotProps> = (p) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const total = p.dur + (p.tail ?? 1.2);
	const k = Math.min(1, t / total);
	const z = mix(p.zoom?.[0] ?? 1.04, p.zoom?.[1] ?? 1.12, easeInOut(k));
	const px = mix(p.pan?.[0] ?? 0, p.pan?.[2] ?? 0, easeInOut(k));
	const py = mix(p.pan?.[1] ?? 0, p.pan?.[3] ?? 0, easeInOut(k));
	const ed = p.enterDur ?? 0.7;
	const e = ramp(t, 0, ed, ease);
	let opacity = 1;
	let extra = '';
	let blur = p.blurBg ?? 0;
	let clip: string | undefined;
	switch (p.enter ?? 'cut') {
		case 'fade':
			opacity = e;
			break;
		case 'zoom':
			opacity = ramp(t, 0, ed * 0.5);
			extra = ` scale(${mix(1.35, 1, e)})`;
			blur += (1 - e) * 18;
			break;
		case 'blur':
			opacity = ramp(t, 0, ed * 0.6);
			blur += (1 - e) * 24;
			break;
		case 'whipL':
		case 'whipR': {
			const dir = p.enter === 'whipL' ? -1 : 1;
			extra = ` translateX(${dir * (1 - e) * 60}%)`;
			blur += (1 - ramp(t, 0, ed * 0.8)) * 30;
			break;
		}
		case 'push':
			extra = ` translateY(${(1 - e) * 12}%) scale(${mix(1.12, 1, e)})`;
			opacity = ramp(t, 0, ed * 0.5);
			break;
		case 'iris': {
			const [cx, cy] = p.irisCenter ?? [50, 50];
			clip = `circle(${mix(0, 120, ramp(t, 0, ed, easeInOut))}% at ${cx}% ${cy}%)`;
			break;
		}
		case 'flash':
			break;
	}
	const flash = p.enter === 'flash' ? 1 - ramp(t, 0, ed * 0.8) : 0;
	return (
		<AbsoluteFill style={{opacity, clipPath: clip, overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					transform: `translate(${px}%, ${py}%) scale(${z})${extra}`,
					filter: `${GRADES[p.grade ?? 'cool']} blur(${blur.toFixed(2)}px) brightness(${1 - (p.dim ?? 0)})`,
				}}
			>
				<OffthreadVideo
					src={staticFile(`grok/${p.src}.mp4`)}
					startFrom={Math.round((p.startAt ?? 0) * FPS)}
					playbackRate={p.rate ?? 1}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>
			{flash > 0 && <AbsoluteFill style={{background: `rgba(220,245,255,${flash * 0.85})`, mixBlendMode: 'screen'}} />}
		</AbsoluteFill>
	);
};

export const Shot: React.FC<ShotProps> = (p) => (
	<Sequence from={Math.round(p.from * FPS)} durationInFrames={Math.round((p.dur + (p.tail ?? 1.2)) * FPS)} layout="none">
		<Inner {...p} />
	</Sequence>
);
