import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {Background} from './components/Background';
import {SharedDefs} from './components/Defs';
import {blocks, TRANSITION_FRAMES} from './timeline';
import {Intro} from './scenes/Intro';
import {StoryScene} from './scenes/StoryScene';
import {Finale} from './scenes/Finale';
import {lightTransition} from './transitions/LightTransition';
import {FONT} from './theme';

export const HanukkahVideo: React.FC<{withMusic: boolean}> = ({withMusic}) => {
  const b = blocks();
  return (
    <AbsoluteFill style={{fontFamily: FONT, direction: 'rtl', backgroundColor: '#07182F'}}>
      <SharedDefs />
      <Background />
      <TransitionSeries>
        {b.map((blk) => {
          const seqDuration = blk.lead + blk.body + blk.tail;
          const node =
            blk.kind === 'intro' ? (
              <Intro body={blk.body} />
            ) : blk.kind === 'finale' ? (
              <Finale lead={blk.lead} body={blk.body} />
            ) : (
              <StoryScene story={blk.story!} index={blk.index} lead={blk.lead} body={blk.body} />
            );
          const items = [
            <TransitionSeries.Sequence key={`s${blk.index}`} durationInFrames={seqDuration} name={blk.story ? `${blk.story.id}. ${blk.story.name}` : blk.kind}>
              {node}
            </TransitionSeries.Sequence>,
          ];
          if (blk.transitionOut) {
            items.push(
              <TransitionSeries.Transition
                key={`t${blk.index}`}
                presentation={lightTransition({kind: blk.transitionOut, word: blk.story?.transitionWord})}
                timing={linearTiming({durationInFrames: TRANSITION_FRAMES[blk.transitionOut]})}
              />,
            );
          }
          return items;
        })}
      </TransitionSeries>
      {withMusic ? <Audio src={staticFile('audio/soundtrack.mp3')} /> : null}
    </AbsoluteFill>
  );
};
