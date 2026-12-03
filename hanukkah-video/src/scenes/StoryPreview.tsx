import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {SharedDefs} from '../components/Defs';
import {blocks} from '../timeline';
import {StoryScene} from './StoryScene';
import {FONT} from '../theme';

/** single-story preview composition for fast iteration in the Studio */
export const StoryPreview: React.FC<{index: number}> = ({index}) => {
  const blk = blocks().find((b) => b.index === index)!;
  return (
    <AbsoluteFill style={{fontFamily: FONT, direction: 'rtl'}}>
      <SharedDefs />
      <Background />
      <StoryScene story={blk.story!} index={blk.index} lead={blk.lead} body={blk.body} />
    </AbsoluteFill>
  );
};
