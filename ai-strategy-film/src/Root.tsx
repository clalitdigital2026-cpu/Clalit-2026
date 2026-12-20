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
import {POC1} from './v3/POC1';
import {POC2} from './v3/POC2';
import v3timing from './v3/timing.json';
import {Film3} from './v3/Film3';
import v3film from './v3/film.json';
import {Film4, FILM4_DURATION} from './v4/Film4';

loadFonts();
const scenes = {s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7};

export const Root: React.FC = () => (
	<>
		<Composition id="ClalitAIFilm" component={Film} durationInFrames={TL.durationInFrames} fps={FPS} width={1920} height={1080} />
		<Folder name="v4">
			<Composition id="V4-Film" component={Film4} durationInFrames={FILM4_DURATION * FPS} fps={FPS} width={1920} height={1080} />
		</Folder>
		<Folder name="v3">
			<Composition id="V3-Film" component={Film3} durationInFrames={Math.round(v3film.duration * FPS)} fps={FPS} width={1920} height={1080} />
			<Composition id="V3-POC1" component={POC1} durationInFrames={Math.round(v3timing.poc1.duration * FPS)} fps={FPS} width={1920} height={1080} />
			<Composition id="V3-POC2" component={POC2} durationInFrames={Math.round(v3timing.poc2.duration * FPS)} fps={FPS} width={1920} height={1080} />
		</Folder>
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
