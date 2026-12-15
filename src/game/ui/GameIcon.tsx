import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

/**
 * A small drawing for each core game, in one line style: a sign of what it practises. Drawn
 * on a 32 x 32 grid in the accent colour, with one spot of a second colour, so the six sit
 * together as a set on the Games screen and on each game's first screen.
 */
export function GameIcon({ id, size = 26, colour, spot = '#E2574C', paper = 'transparent' }: { id: string; size?: number; colour: string; spot?: string; paper?: string }) {
  const line = { stroke: colour, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {id === 'match' ? (
        <G>
          {/* Two cards, joined. */}
          <Rect x={3} y={5} width={10} height={13} rx={2.4} {...line} fill={paper} />
          <Rect x={19} y={14} width={10} height={13} rx={2.4} {...line} fill={paper} />
          <Path d="M13,11.5 C18,11.5 14,20.5 19,20.5" {...line} />
          <Circle cx={13} cy={11.5} r={1.9} fill={spot} />
          <Circle cx={19} cy={20.5} r={1.9} fill={spot} />
        </G>
      ) : id === 'hunt' ? (
        <G>
          {/* A corner of the sheet, one cell found, and the glass over it. */}
          <Path d="M3,4 H21 M3,10 H21 M3,16 H15 M3,4 V22 M9,4 V22 M15,4 V16 M21,4 V10" {...line} strokeWidth={1.4} opacity={0.75} />
          <Rect x={9} y={10} width={6} height={6} fill={spot} opacity={0.9} />
          <Circle cx={18} cy={19} r={6.4} {...line} />
          <Line x1={22.6} y1={23.6} x2={28.5} y2={29.5} {...line} strokeWidth={2.8} />
        </G>
      ) : id === 'trial' ? (
        <G>
          {/* A stopwatch with a flash of speed. */}
          <Circle cx={15} cy={18} r={10} {...line} />
          <Path d="M12,4 H18 M15,4 V8 M23.5,9.5 l2,-2" {...line} />
          <Path d="M16.5,11 L12,19 H16 L13.8,25.5 L19.8,16.5 H15.8 Z" fill={spot} />
        </G>
      ) : id === 'errors' ? (
        <G>
          {/* A record with one cell crossed out. */}
          <Rect x={3} y={6} width={22} height={18} rx={2} {...line} />
          <Path d="M3,12 H25 M3,18 H25 M12,6 V24" {...line} strokeWidth={1.4} opacity={0.75} />
          <Path d="M15,13.6 l7,3 M22,13.6 l-7,3" stroke={spot} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={25.5} cy={7} r={4.6} fill={spot} />
          <Path d="M25.5,4.8 V7.6" stroke="#FFFFFF" strokeWidth={1.7} strokeLinecap="round" />
          <Circle cx={25.5} cy={9.6} r={0.9} fill="#FFFFFF" />
        </G>
      ) : id === 'builder' ? (
        <G>
          {/* A formula put together: the fx piece, and the last piece clicking into place. */}
          <Rect x={2.5} y={9} width={15} height={14} rx={2.6} {...line} />
          <SvgText x={10} y={19.6} fontSize={10} fontWeight="800" fontStyle="italic" fill={colour} textAnchor="middle">
            fx
          </SvgText>
          <Path d="M20,9 h7 a2.5,2.5 0 0 1 2.5,2.5 v9 a2.5,2.5 0 0 1 -2.5,2.5 h-7 v-4.2 a2.8,2.8 0 0 0 0,-5.6 Z" fill={spot} />
          <Path d="M24.5,3.5 v3.2 M21.5,5 l3,2.6 l3,-2.6" {...line} strokeWidth={1.5} />
        </G>
      ) : id === 'predict' ? (
        <G>
          {/* A formula, and what it will show. */}
          <Rect x={3} y={8} width={26} height={16} rx={2.4} {...line} />
          <Path d="M7,14 H11 M7,18 H11" {...line} />
          <Path d="M15.5,13 q0,-2.6 2.8,-2.6 q2.8,0 2.8,2.4 q0,1.8 -2.8,2.6 V17" {...line} strokeWidth={1.8} />
          <Circle cx={18.3} cy={20.2} r={1.1} fill={colour} />
          <Path d="M26,3.5 l0.9,2.3 l2.3,0.9 l-2.3,0.9 l-0.9,2.3 l-0.9,-2.3 l-2.3,-0.9 l2.3,-0.9 Z" fill={spot} />
        </G>
      ) : (
        <Circle cx={16} cy={16} r={4} fill={colour} />
      )}
    </Svg>
  );
}

/** How a go of each game works, in three short steps, for its first screen. */
export const HOW_IT_GOES: Record<string, readonly string[]> = {
  match: ['Tap an item on the left, then its partner on the right.', 'A wrong pair gives a clue, and costs nothing.', 'Two boards a go. Stars are for pairs right first time.'],
  hunt: ['Each task names a cell, a row, a column or a range.', 'Select it on the sheet, just as you would in a lesson.', 'Eight tasks a go. Stars are for right first time.'],
  errors: ['Each record has one mistake in it.', 'Tap the cell that is wrong, then choose the correction.', 'Stars are for mistakes found first time.'],
  builder: ['Read the question about the records.', 'Tap the pieces in order to build the formula.', 'Leave out the pieces that do not belong.'],
  predict: ['A formula sits in the marked cell.', 'Choose what it will show, before the sheet does.', 'A miss shows you why, on the sheet.'],
};
