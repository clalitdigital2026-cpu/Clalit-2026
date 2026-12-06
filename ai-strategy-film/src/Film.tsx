import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {FPS, TL} from './cues';
import {loadFonts} from './theme';
import {Grain, Vignette} from './components/Overlays';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';

loadFonts();

const SCENES: Record<string, React.FC> = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7};
const TAIL = 1.4; // each scene keeps rendering under the next one's entrance transition

export const Film: React.FC = () => (
	<AbsoluteFill style={{background: '#02070f'}}>
		{TL.scenes.map((s, i) => {
			const Comp = SCENES[s.id];
			const last = i === TL.scenes.length - 1;
			return (
				<Sequence key={s.id} name={`${s.id} | ${s.title}`} from={Math.round(s.start * FPS)} durationInFrames={Math.round((s.duration + (last ? 0 : TAIL)) * FPS)}>
					<Comp />
				</Sequence>
			);
		})}
		<Vignette strength={0.7} />
		<Grain opacity={0.05} />
		<Audio src={staticFile('audio/mix.wav')} />
	</AbsoluteFill>
);
