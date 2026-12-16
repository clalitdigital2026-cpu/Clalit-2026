import React from 'react';
import {Composition} from 'remotion';
import {NoHeaters} from './NoHeaters';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="NoHeatersLobby"
    component={NoHeaters}
    durationInFrames={600}
    fps={30}
    width={1920}
    height={1080}
  />
);
