import React from 'react';
import Svg, { Circle } from 'react-native-svg';

const SLOTS = 60; // five decades of Our Father, ten Hail Marys and Glory Be
const PER_DECADE = 12;

export function RosaryRing({ decade, bead, finished, color, soft, size = 280 }: {
  decade: number; bead: number; finished: boolean; color: string; soft: string; size?: number;
}) {
  const c = size / 2;
  const radius = c - 16;
  const current = decade * PER_DECADE + bead;
  const at = (slot: number) => {
    const a = ((-90 + (slot * 360) / SLOTS) * Math.PI) / 180;
    return { cx: c + radius * Math.cos(a), cy: c + radius * Math.sin(a) };
  };
  return (
    <Svg width={size} height={size}>
      <Circle cx={c} cy={c} r={radius} stroke={color + '40'} strokeWidth={1} fill="none" />
      {Array.from({ length: SLOTS }, (_, i) => {
        const inDecade = i % PER_DECADE;
        const r = inDecade === 0 ? 6.5 : inDecade === PER_DECADE - 1 ? 4.8 : 3.4;
        const prayed = finished || i < current;
        return <Circle key={i} {...at(i)} r={r} fill={prayed ? color : '#171B28'} stroke={prayed ? 'none' : color + '66'} />;
      })}
      {!finished && <Circle {...at(current)} r={16} fill={soft + '44'} />}
      {!finished && <Circle {...at(current)} r={7.5} fill={soft} />}
    </Svg>
  );
}
