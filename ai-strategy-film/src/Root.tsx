import React from 'react';
import {Composition, Folder, Sequence} from 'remotion';
import {Film} from './Film';
import {FPS, TL} from './cues';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';
import {loadFonts} from './theme';

loadFonts();
const scenes = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7};

export const Root: React.FC = () => (
	<>
		<Composition id="ClalitAIFilm" component={Film} durationInFrames={TL.durationInFrames} fps={FPS} width={1920} height={1080} />
		<Folder name="Scenes">
			{TL.scenes.map((s) => {
				const Comp = scenes[s.id as keyof typeof scenes];
				return (
					<Composition
						key={s.id}
						id={`Scene-${s.id}`}
						component={() => (
							<Sequence>
								<Comp />
							</Sequence>
						)}
						durationInFrames={Math.round(s.duration * FPS)}
						fps={FPS}
						width={1920}
						height={1080}
					/>
				);
			})}
		</Folder>
	</>
);
