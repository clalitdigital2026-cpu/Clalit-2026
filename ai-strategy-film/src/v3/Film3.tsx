/* v3 full film: POC1 (opening) -> Body (S2-S7a) -> POC2 (human ending + finale), one master mix. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS} from '../cues';
import {Grain, Vignette} from '../components/Overlays';
import {Body} from './Body';
import film from './film.json';
import {POC1} from './POC1';
import {POC2} from './POC2';
import {StreamAccent} from './kit';

export const Film3: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Sequence durationInFrames={Math.round(film.body * FPS)}>
			<POC1 audio={false} />
		</Sequence>
		<Sequence from={Math.round(film.body * FPS)} durationInFrames={Math.round((film.poc2 - film.body) * FPS)} layout="none">
			{/* Body works in absolute film time: undo the Sequence offset */}
			<Sequence from={-Math.round(film.body * FPS)} layout="none">
				<Body />
				<Vignette strength={0.5} />
				<Grain opacity={0.05} />
			</Sequence>
		</Sequence>
		<Sequence from={Math.round(film.poc2 * FPS)}>
			<POC2 audio={false} />
		</Sequence>
		{/* v3.1: the stream crosses the seam so the hand-off into the finale reads as one movement, not an ending */}
		<StreamAccent tin={film.poc2 - 0.7} tout={film.poc2 + 0.9} path={[[-80, 700], [600, 900], [1300, 250], [2000, 300]]} seed={31} />
		<Audio src={staticFile('v3/audio/film_mix.wav')} />
	</AbsoluteFill>
);
