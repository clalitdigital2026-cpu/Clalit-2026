// Timing helpers. Every visual cue is anchored to scene starts or to spoken-word
// timestamps from the voiceover (src/timeline.json, built by tools/build_timeline.py).
// The audio mixer (tools/make_audio.py) uses exactly the same anchors.
import {Easing, interpolate} from 'remotion';
import timeline from './timeline.json';
import content from '../content.json';

export const FPS = timeline.fps;
export const TL = timeline;

const sceneById = Object.fromEntries(timeline.scenes.map((s) => [s.id, s]));
const voById = Object.fromEntries(timeline.vo.map((v) => [v.id, v]));

export const scene = (id: string) => sceneById[id];
export const sceneContent = (id: string) => content.scenes.find((s) => s.id === id)!;

/** absolute time (s) of word idx of VO line; negative idx counts from the end */
export const W = (line: string, idx = 0, end = false) => {
	const ws = voById[line].words;
	const w = ws[idx < 0 ? ws.length + idx : idx];
	return end ? w.end : w.start;
};
export const VO = (line: string) => voById[line];

/** time relative to a scene */
export const R = (sceneId: string, absT: number) => absT - sceneById[sceneId].start;
export const RW = (sceneId: string, line: string, idx = 0, end = false) => R(sceneId, W(line, idx, end));

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // expo-ish out
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);

/** 0..1 ramp between t0 and t1 with easing */
export const ramp = (t: number, t0: number, t1: number, e = ease) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** in -> hold -> out envelope */
export const life = (t: number, tin: number, tout: number, fadeIn = 0.5, fadeOut = 0.5) =>
	Math.min(ramp(t, tin, tin + fadeIn), 1 - ramp(t, tout - fadeOut, tout, easeIn));

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
