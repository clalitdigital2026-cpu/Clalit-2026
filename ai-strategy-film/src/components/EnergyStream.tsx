import React, {useCallback} from 'react';
import {CanvasLayer, brandRGB, glowDot, mulberry, rgba} from './Canvas';

/**
 * The recurring motif of the film: a digital energy stream in Clalit green -> cyan.
 * A bundle of luminous strands following a cubic path, with particles travelling along it.
 * `head` / `tail` (0..1) control how much of the path is lit, so the stream can be drawn on,
 * travel across the frame and dissolve - which is how it carries us between scenes.
 */
export type Path = [[number, number], [number, number], [number, number], [number, number]];

const bez = (p: Path, u: number): [number, number] => {
	const v = 1 - u;
	return [
		v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0],
		v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1],
	];
};

export const drawStream = (
	ctx: CanvasRenderingContext2D,
	path: Path,
	t: number,
	opts: {head: number; tail: number; strands?: number; spread?: number; width?: number; alpha?: number; particles?: number; seed?: number; speed?: number},
) => {
	const {head, tail, strands = 7, spread = 26, width = 2.2, alpha = 1, particles = 90, seed = 1, speed = 0.35} = opts;
	if (head <= tail || alpha <= 0.001) return;
	ctx.save();
	ctx.globalCompositeOperation = 'lighter';
	ctx.lineCap = 'round';
	const steps = 90;
	for (let s = 0; s < strands; s++) {
		const off = (s - (strands - 1) / 2) / Math.max(1, (strands - 1) / 2);
		const ph = s * 1.7 + seed;
		const col = brandRGB(s / Math.max(1, strands - 1));
		for (const [lw, la] of [
			[width * 7, 0.05],
			[width * 2.6, 0.16],
			[width, 0.85],
		] as const) {
			ctx.strokeStyle = rgba(col, la * alpha * (s === Math.floor(strands / 2) ? 1 : 0.7));
			ctx.lineWidth = lw;
			ctx.beginPath();
			for (let i = 0; i <= steps; i++) {
				const u = tail + (head - tail) * (i / steps);
				const [x, y] = bez(path, u);
				const [x2, y2] = bez(path, Math.min(1, u + 0.002));
				const nx = -(y2 - y), ny = x2 - x;
				const nl = Math.hypot(nx, ny) || 1;
				const taper = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - tail) / Math.max(0.001, head - tail))));
				const w = off * spread * (0.35 + 0.65 * taper) * (1 + 0.25 * Math.sin(u * 14 + t * 2.2 + ph));
				const px = x + (nx / nl) * w, py = y + (ny / nl) * w;
				if (i === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.stroke();
		}
	}
	const r = mulberry(seed * 977);
	for (let i = 0; i < particles; i++) {
		const base = r(), sp = 0.6 + r() * 0.8, lane = (r() - 0.5) * 2, size = 1 + r() * 2.4;
		const u = tail + (head - tail) * ((base + t * speed * sp) % 1);
		const [x, y] = bez(path, u);
		const [x2, y2] = bez(path, Math.min(1, u + 0.002));
		const nx = -(y2 - y), ny = x2 - x, nl = Math.hypot(nx, ny) || 1;
		const px = x + (nx / nl) * lane * spread * 1.2, py = y + (ny / nl) * lane * spread * 1.2;
		const edge = Math.min(1, (u - tail) / 0.05, (head - u) / 0.05);
		glowDot(ctx, px, py, size, brandRGB(r()), Math.max(0, edge) * alpha * 0.9);
	}
	// bright leading head
	const [hx, hy] = bez(path, head);
	if (head < 0.999) {
		const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 90);
		g.addColorStop(0, `rgba(210,250,255,${0.9 * alpha})`);
		g.addColorStop(0.2, `rgba(0,200,240,${0.35 * alpha})`);
		g.addColorStop(1, 'rgba(0,200,240,0)');
		ctx.fillStyle = g;
		ctx.fillRect(hx - 90, hy - 90, 180, 180);
	}
	ctx.restore();
};

export const EnergyStream: React.FC<{path: Path; head: (t: number) => number; tail: (t: number) => number; alpha?: (t: number) => number; strands?: number; spread?: number; width?: number; seed?: number; particles?: number}> = ({path, head, tail, alpha, ...rest}) => {
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => drawStream(ctx, path, t, {head: head(t), tail: tail(t), alpha: alpha ? alpha(t) : 1, ...rest}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[path, head, tail, alpha],
	);
	return <CanvasLayer draw={draw} />;
};
