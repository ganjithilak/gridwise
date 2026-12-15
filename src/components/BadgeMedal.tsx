import { useId } from 'react';
import { useWorldId } from '@/worlds';

import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';

/**
 * A badge's medal: a gold disc on two ribbon tails, with an emblem that says what kind of
 * badge it is. Not yet earned, it is the same medal in quiet grey, so the shape of what is
 * coming is already there. Drawn in code like everything else in the app, sharp at any size.
 */
export function BadgeMedal({ id, earned, size = 44 }: { id: string; earned: boolean; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  // A finished unit is a sprout on the farm; away from it nothing is a plant, so it is a star.
  const farm = useWorldId() === 'farm';
  const kind = emblemFor(id, farm);
  const metal = earned ? (kind.tone === 'silver' ? SILVER : GOLD) : DIM;
  const ribbon = earned ? kind.ribbon : ['#4A5568', '#2D3748'];
  const ink = earned ? metal.ink : '#8A94A6';
  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 40 46">
      <Defs>
        <LinearGradient id={`m${uid}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={metal.light} />
          <Stop offset="0.55" stopColor={metal.mid} />
          <Stop offset="1" stopColor={metal.deep} />
        </LinearGradient>
      </Defs>
      {/* Ribbon tails behind the disc. */}
      <Polygon points="11,26 7,44 13,40 17,45 20,29" fill={ribbon[0]} />
      <Polygon points="29,26 33,44 27,40 23,45 20,29" fill={ribbon[1]} />
      {/* The disc, its rim and a soft highlight. */}
      <Circle cx={20} cy={18} r={16} fill={metal.deep} />
      <Circle cx={20} cy={18} r={14.2} fill={`url(#m${uid})`} />
      <Circle cx={20} cy={18} r={11.4} fill="none" stroke={metal.deep} strokeOpacity={0.35} strokeWidth={0.8} />
      {earned ? <Path d="M9.5,12 A12,12 0 0 1 22,5.2" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" fill="none" /> : null}
      <G>{kind.draw(ink)}</G>
    </Svg>
  );
}

const GOLD = { light: '#FFE9A8', mid: '#F2BF4A', deep: '#B9821C', ink: '#7A4E0A' };
const SILVER = { light: '#F4F7FB', mid: '#C9D3E0', deep: '#7D8CA3', ink: '#3E4C63' };
const DIM = { light: '#3A4558', mid: '#2C3646', deep: '#1E2633', ink: '#8A94A6' };

interface Emblem {
  tone: 'gold' | 'silver';
  ribbon: [string, string];
  draw: (ink: string) => React.ReactNode;
}

const text = (label: string, ink: string, size = 9) => (
  <SvgText x={20} y={18 + size * 0.36} fontSize={size} fontWeight="800" fill={ink} textAnchor="middle">
    {label}
  </SvgText>
);

/** A small sprouting leaf pair: a unit of the course, grown. */
const sprout = (ink: string) => (
  <G fill={ink}>
    <Rect x={19.2} y={15} width={1.6} height={10} rx={0.8} />
    <Path d="M20,17 C14,17 12.5,12 13,10 C17,10 20,12.5 20,17 Z" />
    <Path d="M20,15 C26,15 27.5,10 27,8 C23,8 20,10.5 20,15 Z" />
  </G>
);

/** A flame: days in a row. */
const flame = (ink: string, days: string) => (
  <G>
    <Path d="M20,7 C23,11 26,13 26,18.5 C26,22.5 23.3,25 20,25 C16.7,25 14,22.5 14,18.5 C14,15.5 16,14 17,11.5 C18,14 19.5,14.5 20,7 Z" fill={ink} opacity={0.9} />
    <SvgText x={20} y={22.2} fontSize={7} fontWeight="900" fill="#FFFFFF" textAnchor="middle">
      {days}
    </SvgText>
  </G>
);

const check = (ink: string) => <Path d="M13.5,18.5 l4.2,4.2 l8.8,-9" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
const star = (ink: string) => <Polygon points="20,8.5 22.6,14.6 29,15.1 24.1,19.3 25.7,25.6 20,22.2 14.3,25.6 15.9,19.3 11,15.1 17.4,14.6" fill={ink} />;
const flag = (ink: string) => (
  <G fill={ink}>
    <Rect x={14} y={9} width={1.8} height={17} rx={0.9} />
    <Path d="M15.8,9.5 h11 l-3,4 l3,4 h-11 z" />
  </G>
);
const grid = (ink: string) => (
  <G stroke={ink} strokeWidth={1.4} fill="none">
    <Rect x={12.5} y={10.5} width={15} height={15} rx={1.5} />
    <Path d="M17.5,10.5 v15 M22.5,10.5 v15 M12.5,15.5 h15 M12.5,20.5 h15" />
  </G>
);
const bolt = (ink: string) => <Polygon points="22,7.5 13.5,19.5 19.2,19.5 17.5,28.5 26.5,16 20.6,16" fill={ink} />;
const controller = (ink: string) => (
  <G>
    <Rect x={11} y={13} width={18} height={10} rx={5} fill={ink} />
    <Path d="M15,16.2 v3.6 M13.2,18 h3.6" stroke="#FFFFFF" strokeWidth={1.3} strokeLinecap="round" />
    <Circle cx={24.5} cy={16.8} r={1.1} fill="#FFFFFF" />
    <Circle cx={26.2} cy={19.2} r={1.1} fill="#FFFFFF" />
  </G>
);

/** Which emblem a badge carries, from its ID (see progress/badges.ts and progress/engage.ts). */
export function emblemFor(id: string, farm = true): Emblem {
  const green: [string, string] = ['#2F9E6B', '#1F7A51'];
  const blue: [string, string] = ['#3B68F0', '#1E3FB8'];
  const red: [string, string] = ['#E0563B', '#B23B24'];
  const purple: [string, string] = ['#8B5CF6', '#6D28D9'];
  if (id.startsWith('unit:')) return { tone: 'gold', ribbon: green, draw: farm ? sprout : star };
  if (id.startsWith('streak:')) return { tone: 'gold', ribbon: red, draw: (ink) => flame(ink, id.slice('streak:'.length)) };
  switch (id) {
    case 'first:lesson':
      return { tone: 'silver', ribbon: blue, draw: flag };
    case 'flawless':
      return { tone: 'gold', ribbon: blue, draw: check };
    case 'lessons:10':
      return { tone: 'gold', ribbon: blue, draw: (ink) => text('10', ink, 11) };
    case 'level:5':
      return { tone: 'gold', ribbon: purple, draw: star };
    case 'quests:1':
      return { tone: 'silver', ribbon: green, draw: check };
    case 'quests:7':
      return { tone: 'gold', ribbon: green, draw: (ink) => text('7', ink, 13) };
    case 'game:first':
      return { tone: 'silver', ribbon: purple, draw: controller };
    case 'trial:all':
      return { tone: 'gold', ribbon: purple, draw: bolt };
    case 'grid:stars':
      return { tone: 'gold', ribbon: purple, draw: grid };
    default:
      return { tone: 'silver', ribbon: blue, draw: star };
  }
}
