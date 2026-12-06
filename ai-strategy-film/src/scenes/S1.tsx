import React, {useCallback, useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Shot} from '../components/Shot';
import {Flash, Kinetic} from '../components/Type';
import {CanvasLayer, Cam, V3, brandRGB, glowDot, mulberry, project, rgba} from '../components/Canvas';
import {EnergyStream} from '../components/EnergyStream';
import {LightSweep, TextScrim} from '../components/Overlays';
import {RW, easeIn, easeInOut, ramp, sceneContent} from '../cues';

const S = 's1';

/** 0-5.2s: a single point of light splits into thousands of nodes forming a 3D neural network; the camera dives in. */
const useNetwork = () =>
	useMemo(() => {
		const r = mulberry(11);
		const nodes: {p: V3; d: number; k: number; layer: number}[] = [];
		const layers = 9;
		for (let L = 0; L < layers; L++) {
			const n = 70 + Math.round(40 * Math.sin((L / (layers - 1)) * Math.PI));
			for (let i = 0; i < n; i++) {
				const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * (260 + 160 * Math.sin((L / (layers - 1)) * Math.PI));
				nodes.push({p: [Math.cos(a) * rad, Math.sin(a) * rad * 0.7, (L - (layers - 1) / 2) * 150 + (r() - 0.5) * 60], d: r(), k: r(), layer: L});
			}
		}
		const edges: [number, number][] = [];
		for (let i = 0; i < nodes.length; i++) {
			const a = nodes[i];
			for (let c = 0; c < 3; c++) {
				let best = -1, bd = 1e9;
				for (let j = 0; j < nodes.length; j++) {
					if (nodes[j].layer !== a.layer + 1) continue;
					const dd = Math.hypot(nodes[j].p[0] - a.p[0] + (c - 1) * 90, nodes[j].p[1] - a.p[1]);
					if (dd < bd && !edges.some((e) => e[0] === i && e[1] === j)) {
						bd = dd;
						best = j;
					}
				}
				if (best >= 0) edges.push([i, best]);
			}
		}
		const dust = Array.from({length: 500}, () => [(r() - 0.5) * 3000, (r() - 0.5) * 2000, (r() - 0.5) * 3000, r()] as const);
		return {nodes, edges, dust};
	}, []);

const NeuralNet: React.FC = () => {
	const {nodes, edges, dust} = useNetwork();
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, t: number) => {
			if (t > 6.2) return;
			ctx.globalCompositeOperation = 'lighter';
			const born = ramp(t, 0.25, 0.7); // the first point
			const split = ramp(t, 1.4, 3.4); // expansion
			const dive = ramp(t, 2.2, 5.6, easeIn);
			const fade = 1 - ramp(t, 5.0, 5.9);
			const cam: Cam = {x: 0, y: 0, z: -1150 + dive * 2000, ry: 0.5 - split * 0.55 + t * 0.05, rx: 0.12 - split * 0.1, fov: 1100};
			// single seed of light
			if (split < 0.15) {
				const pulse = 1 + 0.35 * Math.sin(t * 9) * ramp(t, 0.7, 1.4);
				const g = ctx.createRadialGradient(960, 540, 0, 960, 540, 140 * pulse);
				g.addColorStop(0, `rgba(230,255,255,${born})`);
				g.addColorStop(0.08, `rgba(0,200,240,${0.8 * born})`);
				g.addColorStop(0.4, `rgba(0,166,81,${0.18 * born})`);
				g.addColorStop(1, 'rgba(0,0,0,0)');
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, 1920, 1080);
			}
			const pos = (n: (typeof nodes)[number]): V3 => {
				const e = Math.min(1, Math.max(0, (split - n.d * 0.4) / 0.6));
				const ee = 1 - Math.pow(1 - e, 3);
				return [n.p[0] * ee, n.p[1] * ee, n.p[2] * ee];
			};
			const P = nodes.map((n) => project(pos(n), cam));
			// connections with travelling pulses
			ctx.lineWidth = 1;
			for (let i = 0; i < edges.length; i++) {
				const [a, b] = edges[i];
				const pa = P[a], pb = P[b];
				if (!pa || !pb) continue;
				const al = Math.min(1, split * 1.4) * 0.22 * fade * Math.min(1, (pa[2] + pb[2]) * 0.9);
				if (al < 0.01) continue;
				ctx.strokeStyle = rgba(brandRGB(nodes[a].k), al);
				ctx.beginPath();
				ctx.moveTo(pa[0], pa[1]);
				ctx.lineTo(pb[0], pb[1]);
				ctx.stroke();
				const u = (t * 0.9 + nodes[a].d * 3) % 1;
				if (split > 0.5 && i % 3 === 0) glowDot(ctx, pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u, 1.4, [180, 250, 255], 0.8 * fade);
			}
			for (let i = 0; i < nodes.length; i++) {
				const p = P[i];
				if (!p) continue;
				const tw = 0.65 + 0.35 * Math.sin(t * 4 + nodes[i].d * 30);
				glowDot(ctx, p[0], p[1], Math.min(7, 1.6 * p[2] + 0.6), brandRGB(nodes[i].k), Math.min(1, split * 3) * tw * fade);
			}
			for (const d of dust) {
				const p = project([d[0], d[1], d[2]], cam);
				if (p) glowDot(ctx, p[0], p[1], 0.8 + p[2], brandRGB(d[3]), 0.25 * split * fade);
			}
		},
		[nodes, edges, dust],
	);
	return <CanvasLayer draw={draw} />;
};

export const S1: React.FC = () => {
	const c = sceneContent(S).onScreen as {flashes: string[]; hero: string; closing: string};
	const heroT = RW(S, 's1_2', 5); // "אנחנו"
	const closeT = RW(S, 's1_5', 1); // "הזדמנות"
	return (
		<AbsoluteFill style={{background: '#02070f'}}>
			<NeuralNet />
			{/* rapid montage: chip -> data center -> imaging -> hospital -> CT -> clinic -> the human touch */}
			<Shot src="s1_chip" from={5.0} dur={1.55} enter="zoom" enterDur={0.55} zoom={[1.0, 1.35]} rate={1.3} />
			<Shot src="s1_dc" from={6.55} dur={1.45} enter="whipL" enterDur={0.4} zoom={[1.05, 1.3]} rate={1.2} />
			<Shot src="s1_radiology" from={8.0} dur={2.0} enter="flash" enterDur={0.5} zoom={[1.1, 1.22]} startAt={1.5} />
			<Shot src="s1_hospital" from={10.0} dur={4.0} enter="blur" enterDur={0.7} zoom={[1.04, 1.14]} rate={0.85} />
			<Shot src="s1_ct" from={14.0} dur={2.2} enter="whipR" enterDur={0.45} zoom={[1.06, 1.16]} startAt={1} />
			<Shot src="s1_clinic" from={16.2} dur={3.4} enter="fade" enterDur={0.6} zoom={[1.02, 1.12]} pan={[0, 0, -1.5, 0]} />
			<Shot src="s1_network_hand" from={19.6} dur={4.4} enter="zoom" enterDur={0.7} zoom={[1.0, 1.16]} rate={0.8} tail={1.6} />
			<LightSweep tin={6.5} dur={0.6} />
			<LightSweep tin={13.9} dur={0.7} angle={75} />

			<TextScrim side="center" amount={0.35} />
			<Flash text={c.flashes[0]} tin={3.25} tout={4.95} size={150} />
			<Flash text={c.flashes[1]} tin={RW(S, 's1_1', 5) - 0.1} tout={6.6} size={140} />
			<Flash text={c.flashes[2]} tin={6.75} tout={9.75} size={160} accent={['AI']} />

			<TextScrim side="right" amount={0.55 * ramp(0, 0, 1)} />
			<Kinetic text={c.hero} tin={heroT} tout={13.9} size={150} weight={900} accent={['שם']} y={400} x={150} stagger={0.16} />
			<Kinetic text={c.closing} tin={closeT} tout={23.6} size={110} weight={800} accent={['חיים']} y={430} x={150} times={[closeT, RW(S, 's1_5', 2), RW(S, 's1_5', 3)]} />

			{/* the energy stream is born from the light in the doctor's hand and carries us forward */}
			<EnergyStream
				path={[
					[700, 760],
					[900, 300],
					[1500, 900],
					[2150, 380],
				]}
				head={(t) => ramp(t, 21.4, 23.6, easeInOut)}
				tail={(t) => ramp(t, 22.6, 24.4, easeInOut)}
				alpha={(t) => 1 - ramp(t, 24.0, 24.6)}
				seed={3}
			/>
		</AbsoluteFill>
	);
};
