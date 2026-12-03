import React from 'react';
import {Composition, Folder} from 'remotion';
import {HanukkahVideo} from './Video';
import {totalFrames, blocks} from './timeline';
import {fontsLoaded} from './fonts';
import {StoryPreview} from './scenes/StoryPreview';

// make sure fonts are registered before any frame is captured
void fontsLoaded;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HanukkahLights"
        component={HanukkahVideo}
        durationInFrames={totalFrames()}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{withMusic: true}}
      />
      <Folder name="Stories">
        {blocks()
          .filter((b) => b.kind === 'story')
          .map((b) => (
            <Composition
              key={b.index}
              id={`Story-${String(b.story!.id).padStart(2, '0')}`}
              component={StoryPreview}
              durationInFrames={b.lead + b.body + b.tail}
              fps={30}
              width={1920}
              height={1080}
              defaultProps={{index: b.index}}
            />
          ))}
      </Folder>
    </>
  );
};
