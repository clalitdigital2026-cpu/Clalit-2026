import React from 'react';
import {Person, SvgOrb} from '../components/shapes';
import {C} from '../theme';
import {svgProps, timeline, VisualProps} from './types';

/** fallback illustration for newly added stories */
export const VGeneric: React.FC<VisualProps> = ({f, d}) => {
  const {P} = timeline(f, d);
  const t = P(0, 0.3);
  return (
    <svg {...svgProps(1060, 940)}>
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={530} cy={470} rx={(200 + i * 110) * t} ry={(80 + i * 44) * t} fill="none" stroke={i % 2 ? C.turq : C.gold} strokeWidth={3} opacity={0.6} transform={`rotate(${-12 + i * 8 + f * 0.2} 530 470)`} />
      ))}
      <SvgOrb x={530} y={300} r={16 * t} rot={f} />
      <Person x={530} y={620} s={1.4 * t} tone="turq" pose="up" />
    </svg>
  );
};
