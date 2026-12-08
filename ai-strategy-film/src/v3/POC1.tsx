/* POC 1: the first 15 seconds. Cuts sit on the music's downbeats/beats (timing.json, 129 BPM),
 * titles land on the spoken words. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../cues';
import {Grain, Vignette} from '../components/Overlays';
import timing from './timing.json';
import {Black, Clip, DataTunnel, GlitchTitle, Line, NeuralSphere, Scrim, Slam, StreamAccent, WhiteFlash} from './kit';

const T = timing.poc1;
const w = (i: number) => T.words[i].s; // spoken-word time
const [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11] = T.cuts;

export const POC1: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: '#000'}}>
		{/* cold open: a single line of light ignites, then the bass hit cuts to the planet */}
		<StreamAccent tin={0} tout={0.6} path={[[1980, 560], [1400, 520], [600, 560], [-60, 520]]} />
		<Clip src="p1_earth" from={c0} to={c1} startAt={1.2} rate={1.25} zoom={[1.0, 1.28]} enter="flash" />
		<Slam tin={c0 + 0.12} tout={c1 - 0.02} y={520} lines={[{text: 'מהפכת ה-AI', size: 210, accent: ['AI']}, {text: 'ברפואה', size: 150, weight: 300}]} />

		<Clip src="p1_chip" from={c1} to={c2} startAt={0.8} rate={1.5} zoom={[1.05, 1.3]} punch={0.1} />

		{/* "כללי המשחק" - kinetic glitch title on the word */}
		<Sequence from={Math.round(c2 * FPS)} durationInFrames={Math.round((c3 - c2) * FPS)} layout="none">
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 50%, #0b2a44 0%, #030a16 70%)'}} />
		</Sequence>
		<StreamAccent tin={c2 - 0.1} tout={c3 + 0.1} path={[[2000, 700], [1300, 820], [700, 300], [-80, 420]]} seed={2} />
		<GlitchTitle tin={c2} tout={c3 - 0.02} text="כללי המשחק משתנים" accent={['משתנים']} size={176} />

		<Clip src="p1_dc" from={c3} to={c4} startAt={0.4} rate={1.6} zoom={[1.0, 1.15]} enter="whip" exit="zoomThrough" />

		{/* Clalit: bright, real, human */}
		<Clip src="p1_corridor" from={c4} to={c5} startAt={0.6} rate={1.1} zoom={[1.02, 1.1]} grade="bright" enter="flash" />
		<Clip src="p1_clinic" from={c5} to={c6} startAt={0.5} rate={1.1} zoom={[1.0, 1.08]} grade="bright" enter="whip" exit="zoomThrough" />
		<Sequence from={Math.round((w(10) - 0.3) * FPS)} durationInFrames={Math.round((c6 - w(10) + 0.3) * FPS)} layout="none">
			<Scrim where="bottom" amount={0.7} />
		</Sequence>
		<Line words={['ארגון', 'הבריאות', 'המוביל', 'בישראל']} times={[w(10), w(11), w(12), w(13)]} tout={c6 + 0.02} size={92} y={880} accent={['המוביל']} />

		{/* "עמוק בפנים" - we dive inside the digital world */}
		<DataTunnel tin={c6} tout={c7 + 0.1} />
		<Line words={['עמוק', 'בפנים']} times={[w(16), w(17)]} tout={c7 - 0.05} size={150} y={540} accent={['בפנים']} />

		<Clip src="p1_devs" from={c7} to={c8} startAt={1.4} rate={1.2} zoom={[1.08, 1.16]} grade="bright" enter="flash" />
		<Clip src="p1_service" from={c8} to={c9} startAt={2.2} rate={1.1} zoom={[1.04, 1.12]} grade="bright" />
		<Sequence from={Math.round((c10 + 0.2) * FPS)} durationInFrames={Math.round((T.duration - c10) * FPS)} layout="none">
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, #0a2a44 0%, #020812 75%)'}} />
		</Sequence>
		<Clip src="p1_hand" from={c9} to={c10 + 0.6} startAt={0.4} rate={1.0} zoom={[1.0, 1.2]} enter="whip" exit="fade" tail={0} />
		<Line words={['ישירות', 'לאסטרטגיה']} times={[w(21), w(22)]} tout={c10 + 0.3} size={120} y={200} accent={['לאסטרטגיה']} />

		{/* the light lifts off the glass, becomes the stream, which becomes the AI network we fly through */}
		<StreamAccent tin={c10 - 0.3} tout={c11} path={[[1150, 880], [1150, 600], [960, 700], [960, 540]]} seed={4} />
		<NeuralSphere tin={c10 - 0.05} tout={T.hit} z0={-1150} z1={-60} bg={false} />
		<WhiteFlash at={T.hit} dur={0.15} />
		<Black tin={T.hit + 0.12} tout={T.duration} />

		<Vignette strength={0.55} />
		<Grain opacity={0.05} />
		{audio && <Audio src={staticFile('v3/audio/poc1_mix.wav')} />}
	</AbsoluteFill>
);
