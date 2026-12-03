import React from 'react';
import {VisualKey} from '../data/stories';
import {VisualProps} from './types';
import {VGeneric} from './VGeneric';
import {V01BiListen} from './V01BiListen';
import {V02SmallLights} from './V02SmallLights';
import {V03SeatScore} from './V03SeatScore';
import {V04Puzzle} from './V04Puzzle';
import {V05SupportNet} from './V05SupportNet';
import {V06AiHeart} from './V06AiHeart';
import {V07Bridge} from './V07Bridge';
import {V08Stairs} from './V08Stairs';
import {V09Simplify} from './V09Simplify';
import {V10Tree} from './V10Tree';
import {V11Spotlight} from './V11Spotlight';
import {V12Summit} from './V12Summit';
import {V13Maze} from './V13Maze';
import {V14RoundTable} from './V14RoundTable';
import {V15Worlds} from './V15Worlds';

/** maps the `visual` key of a story (src/data/stories.ts) to its illustration */
export const VISUALS: Record<VisualKey, React.FC<VisualProps>> = {
  'bi-listen': V01BiListen,
  'small-lights': V02SmallLights,
  'seat-score': V03SeatScore,
  puzzle: V04Puzzle,
  'support-net': V05SupportNet,
  'ai-heart': V06AiHeart,
  bridge: V07Bridge,
  stairs: V08Stairs,
  simplify: V09Simplify,
  tree: V10Tree,
  spotlight: V11Spotlight,
  summit: V12Summit,
  maze: V13Maze,
  'round-table': V14RoundTable,
  worlds: V15Worlds,
  generic: VGeneric,
};
