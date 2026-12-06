import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../cues';

/** Deterministic per-frame canvas layer. draw(ctx, t) is called for every rendered frame. */
export const CanvasLayer: React.FC<{draw: (ctx: CanvasRenderingContext2D, t: number) => void; style?: React.CSSProperties; blend?: React.CSSProperties['mixBlendMode']}> = ({draw, style, blend = 'screen'}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const frame = useCurrentFrame();
	useLayoutEffect(() => {
		const c = ref.current;
		if (!c) return;
		const ctx = c.getContext('2d')!;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, c.width, c.height);
		draw(ctx, frame / FPS);
	}, [frame, draw]);
	return (
		<AbsoluteFill style={{mixBlendMode: blend, ...style}}>
			<canvas ref={ref} width={1920} height={1080} style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
	);
};

// ---- small deterministic RNG -------------------------------------------------
export const mulberry = (seed: number) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---- 3D projection --------------------------------------------------------
export type V3 = [number, number, number];
export type Cam = {x: number; y: number; z: number; ry: number; rx: number; fov: number; cx?: number; cy?: number};

export const project = (p: V3, cam: Cam): [number, number, number] | null => {
	let [x, y, z] = [p[0] - cam.x, p[1] - cam.y, p[2] - cam.z];
	const cy = Math.cos(cam.ry), sy = Math.sin(cam.ry);
	[x, z] = [x * cy - z * sy, x * sy + z * cy];
	const cx = Math.cos(cam.rx), sx = Math.sin(cam.rx);
	[y, z] = [y * cx - z * sx, y * sx + z * cx];
	if (z < 8) return null;
	const s = cam.fov / z;
	return [(cam.cx ?? 960) + x * s, (cam.cy ?? 540) + y * s, s];
};

/** brand colour ramp green -> cyan -> electric */
export const brandRGB = (k: number): [number, number, number] => {
	const g = [0, 166, 81], c = [0, 174, 239], e = [120, 230, 255];
	if (k < 0.6) {
		const u = k / 0.6;
		return [g[0] + (c[0] - g[0]) * u, g[1] + (c[1] - g[1]) * u, g[2] + (c[2] - g[2]) * u];
	}
	const u = (k - 0.6) / 0.4;
	return [c[0] + (e[0] - c[0]) * u, c[1] + (e[1] - c[1]) * u, c[2] + (e[2] - c[2]) * u];
};
export const rgba = (c: [number, number, number], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

/** soft glowing dot (cheap: two filled circles, additive) */
export const glowDot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: [number, number, number], a: number) => {
	if (!(r > 0) || !(a > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return;
	ctx.fillStyle = rgba(col, a * 0.18);
	ctx.beginPath();
	ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = rgba([Math.min(255, col[0] + 120), Math.min(255, col[1] + 60), Math.min(255, col[2] + 40)], a);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fill();
};
