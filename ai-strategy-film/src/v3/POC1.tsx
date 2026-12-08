/* POC 1: the first 15 seconds. Cuts sit on the music's downbeats/beats (timing.json, 129 BPM),
 * titles land on the spoken words. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../cues';
import {Grain, Vignette} from '../components/Overlays';
import timing from './timing.json';
import {Black, Clip, DataTunnel, Line, NeuralSphere, Scrim, Slam, StreamAccent, WhiteFlash} from './kit';

const T = timing.poc1;
const w = (i: number) => T.words[i].s; // spoken-word time
const [c0, c1, c2, c3, c4] = T.cuts;

export const POC1: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: '#000'}}>
		{/* v3.1: calmer opening, five images (client: the first version cut too fast to read) */}
		{/* cold open: a single line of light ignites, then the bass hit opens on the planet */}
		<StreamAccent tin={0} tout={0.6} path={[[1980, 560], [1400, 520], [600, 560], [-60, 520]]} />
		<Clip src="p1_earth" from={c0} to={c1} startAt={0.8} rate={1.0} zoom={[1.0, 1.14]} enter="flash" punch={0.03} />
		<Sequence from={Math.round(c0 * FPS)} durationInFrames={Math.round((c1 - c0) * FPS)} layout="none">
			<Scrim amount={0.45} />
		</Sequence>
		<Slam tin={c0 + 0.12} tout={w(3) - 0.15} y={520} lines={[{text: 'מהפכת ה-AI', size: 200, accent: ['AI']}, {text: 'ברפואה', size: 140, weight: 300}]} />
		{/* v3.2: one sentence on screen, as spoken */}
		<Line words={['משנה', 'את', 'כללי', 'המשחק', 'בעולם', 'כולו']} times={[w(3), w(4), w(5), w(6), w(7), w(8)]} tout={c1 - 0.05} size={104} accent={['בעולם', 'כולו']} />

		{/* Clalit: bright, real, human */}
		<Clip src="p1_corridor" from={c1} to={c2} startAt={0.4} rate={1.0} zoom={[1.02, 1.1]} grade="bright" />
		<Sequence from={Math.round((w(10) - 0.3) * FPS)} durationInFrames={Math.round((c2 - w(10) + 0.3) * FPS)} layout="none">
			<Scrim where="bottom" amount={0.7} />
		</Sequence>
		<Line words={['ארגון', 'הבריאות', 'המוביל', 'בישראל']} times={[w(10), w(11), w(12), w(13)]} tout={c2 - 0.05} size={92} y={880} accent={['המוביל']} />

		{/* "עמוק בפנים" - into the digital world */}
		<DataTunnel tin={c2} tout={c3 + 0.1} />
		<Line words={['עמוק', 'בפנים']} times={[w(16), w(17)]} tout={c3 - 0.05} size={150} y={540} accent={['בפנים']} />

		<Sequence from={Math.round((c4 + 0.2) * FPS)} durationInFrames={Math.round((T.duration - c4) * FPS)} layout="none">
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, #0a2a44 0%, #020812 75%)'}} />
		</Sequence>
		<Clip src="p1_hand" from={c3} to={c4 + 0.6} startAt={0.4} rate={1.0} zoom={[1.0, 1.15]} exit="fade" tail={0} />
		<Line words={['ישירות', 'לאסטרטגיה']} times={[w(21), w(22)]} tout={c4 + 0.3} size={120} y={200} accent={['לאסטרטגיה']} />

		{/* the light lifts off the glass, becomes the stream, which becomes the AI network we fly through */}
		<StreamAccent tin={c4 - 0.3} tout={T.hit - 0.9} path={[[1150, 880], [1150, 600], [960, 700], [960, 540]]} seed={4} />
		<NeuralSphere tin={c4 - 0.05} tout={T.hit} z0={-1150} z1={-60} bg={false} />
		<WhiteFlash at={T.hit} dur={0.15} />
		<Black tin={T.hit + 0.12} tout={T.duration} />

		<Vignette strength={0.55} />
		<Grain opacity={0.05} />
		{audio && <Audio src={staticFile('v3/audio/poc1_mix.wav')} />}
	</AbsoluteFill>
);
