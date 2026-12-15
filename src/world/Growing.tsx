/**
 * What stands in the middle of each world and grows as the learner does. The farm grows its
 * plant (Goldspire). The other worlds build something of their own in the same eight steps:
 * Ironbark Yard a building, Ledger Lane stacks of coins, Brightside Studio a billboard and
 * Northlight Data a signal tower.
 *
 * All of them draw in the plant's box (200 wide, 280 high, ground at y = 258), so whatever
 * places the plant places these too.
 */
import type { ComponentType, ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { WorldId } from '@/worlds/ids';

import { lampsLit } from './scenes/kit';

export interface GrowingProps {
  /** 0 to 7, the same steps as the plant's (see `GROWTH_STAGES`). */
  stage: number;
  /** The last stage is finished. */
  ripe?: boolean;
  /** Drawn height in points. The ground sits 92% of the way down. */
  height: number;
}

const VB_W = 200;
const VB_H = 280;
const G0 = 258;
const CX = 100;
/**
 * Nothing that stands taller than the fence reaches right of this: the world's figure stands
 * behind the fence there (see `farmGeometry`), and must never be hidden or run through.
 */
export const CLEAR_RIGHT = 142;

function Box({ height, children }: { height: number; children: ReactNode }) {
  const width = (height * VB_W) / VB_H;
  return (
    <View pointerEvents="none" style={{ width, height }}>
      <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
        <Defs>
          <RadialGradient id="gw-glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} />
            <Stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="gw-pad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#D9DDE1" />
            <Stop offset="1" stopColor="#9EA5AD" />
          </LinearGradient>
          <LinearGradient id="gw-steel" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#9AA6B4" />
            <Stop offset="1" stopColor="#5B6672" />
          </LinearGradient>
        </Defs>
        {children}
      </Svg>
    </View>
  );
}

/** A four-point glint, for the very first step: something small that promises more. */
const Glint = ({ x, y }: { x: number; y: number }) => <Path d={`M${x},${y} l2,-6 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 z`} fill="#FFFFFF" opacity={0.92} />;

/** A concrete pad on the ground with a soft shadow under it. */
const Pad = ({ w = 96, x = CX }: { w?: number; x?: number }) => (
  <G>
    <Ellipse cx={x} cy={G0 + 6} rx={w * 0.62} ry={9} fill="#000000" opacity={0.2} />
    <Rect x={x - w / 2} y={G0 - 3} width={w} height={9} rx={2} fill="url(#gw-pad)" />
    <Rect x={x - w / 2} y={G0 - 3} width={w} height={2} rx={1} fill="#FFFFFF" opacity={0.5} />
  </G>
);

// ───────────────────────────── Ironbark Yard: a building going up ─────────────────────────────

const B = { left: 62, right: 138, storey: 31, steel: '#C4572E', steelDark: '#8E3B1C', slab: '#C9CDD2', glass: '#7FB4D6', glassDark: '#4F86AC', yellow: '#F2B01E', yellowDark: '#B97F0C' };

function BuildFrame({ storeys }: { storeys: number }) {
  const top = G0 - 3 - storeys * B.storey;
  const cols = [B.left, B.left + 25.3, B.right - 25.3, B.right];
  return (
    <G>
      {cols.map((x) => (
        <Rect key={x} x={x - 2} y={top} width={4} height={G0 - 3 - top} fill={B.steel} />
      ))}
      {Array.from({ length: storeys }, (_, i) => {
        const y = G0 - 3 - (i + 1) * B.storey;
        const bay = i % 3;
        return (
          <G key={i}>
            <Rect x={B.left - 2} y={y} width={B.right - B.left + 4} height={4} fill={B.steelDark} />
            <Path d={`M${cols[bay]},${y + 4} L${cols[bay + 1]},${y + B.storey} M${cols[bay + 1]},${y + 4} L${cols[bay]},${y + B.storey}`} stroke={B.steel} strokeWidth={1.6} opacity={0.85} />
          </G>
        );
      })}
    </G>
  );
}

function BuildCladding({ from, to, lit }: { from: number; to: number; lit: boolean }) {
  return (
    <G>
      {Array.from({ length: to - from }, (_, k) => {
        const i = from + k;
        const y = G0 - 3 - (i + 1) * B.storey;
        return (
          <G key={i}>
            <Rect x={B.left - 3} y={y} width={B.right - B.left + 6} height={B.storey} fill={i % 2 ? B.glassDark : B.glass} />
            {[0, 1, 2, 3].map((c) => (
              <Rect key={c} x={B.left + 2 + c * 19} y={y + 7} width={14} height={B.storey - 12} rx={1} fill={lit && (c + i) % 3 !== 0 ? '#FFE7A6' : '#DDF0FB'} opacity={lit ? 0.95 : 0.55} />
            ))}
            <Rect x={B.left - 3} y={y} width={B.right - B.left + 6} height={3.4} fill={B.slab} />
            <Rect x={B.right - 9} y={y} width={12} height={B.storey} fill="#000000" opacity={0.1} />
          </G>
        );
      })}
    </G>
  );
}

/**
 * The tower crane climbs up the middle of the building, as cranes do on real towers, so
 * nothing of it reaches the figure standing behind the fence on the right. Its long jib
 * reaches left over the yard; the short counter-jib and its weights stay over the roof.
 */
function BuildCrane({ top }: { top: number }) {
  const x = CX;
  const jib = top - 26;
  return (
    <G>
      <Rect x={x - 3} y={jib} width={6} height={G0 - jib} fill={B.yellow} />
      <Path d={Array.from({ length: Math.floor((G0 - jib) / 12) }, (_, i) => `M${x - 3},${jib + i * 12} l6,12 M${x + 3},${jib + i * 12} l-6,12`).join(' ')} stroke={B.yellowDark} strokeWidth={1} />
      <Rect x={22} y={jib - 4} width={B.right - 22} height={5} fill={B.yellow} />
      <Path d={`M${x},${jib - 22} L30,${jib - 4} M${x},${jib - 22} L${B.right - 4},${jib - 4} M${x},${jib - 22} V${jib}`} stroke={B.yellowDark} strokeWidth={1.4} />
      <Rect x={B.right - 16} y={jib + 1} width={14} height={9} fill="#6B7684" />
      <Rect x={x - 6} y={jib - 2} width={12} height={10} rx={1.4} fill={B.yellowDark} />
      <Path d={`M44,${jib + 1} V${jib + 30}`} stroke="#3B4350" strokeWidth={1.1} />
      <Path d={`M44,${jib + 30} q-4,5 0,8 q4,-1 3,-4`} stroke="#3B4350" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </G>
  );
}

function BuildGrowing({ stage, ripe = false, height }: GrowingProps) {
  const lit = ripe || lampsLit();
  const frame = [0, 0, 0, 1, 3, 5, 5, 5][stage] ?? 5;
  const clad = [0, 0, 0, 0, 0, 2, 4, 5][stage] ?? 5;
  const top = G0 - 3 - frame * B.storey;
  return (
    <Box height={height}>
      <Pad w={stage >= 2 ? 96 : 84} />
      {stage === 0 ? (
        <G>
          {/* Set out: pegs, a string line and the plans. */}
          <Path d={`M66,${G0 - 3} v-13 M134,${G0 - 3} v-13`} stroke="#B9824C" strokeWidth={3.4} strokeLinecap="round" />
          <Path d={`M66,${G0 - 14} H134`} stroke={B.yellow} strokeWidth={1.4} strokeDasharray="5 3" />
          <Rect x={86} y={G0 - 12} width={28} height={9} rx={4.5} fill="#EAF2FA" />
          <Rect x={86} y={G0 - 12} width={7} height={9} rx={3.5} fill="#5B8FC2" />
          <Path d={`M97,${G0 - 8} h12`} stroke="#5B8FC2" strokeWidth={1} />
          <Glint x={120} y={G0 - 34} />
        </G>
      ) : null}
      {stage === 1 ? (
        <G>
          {/* Footings: a cage of steel bars standing out of the pad. */}
          {[70, 82, 94, 106, 118, 130].map((x) => (
            <Path key={x} d={`M${x},${G0 - 3} v-24`} stroke={B.steelDark} strokeWidth={2.2} strokeLinecap="round" />
          ))}
          <Path d={`M68,${G0 - 12} H132 M68,${G0 - 21} H132`} stroke={B.steel} strokeWidth={1.6} />
          <Path d={`M140,${G0 - 3} q10,-16 22,0 Z`} fill="#8A6446" />
        </G>
      ) : null}
      {stage === 2 ? (
        <G>
          {/* The slab is poured; the first columns start. */}
          {[B.left, B.left + 25.3, B.right - 25.3, B.right].map((x) => (
            <G key={x}>
              <Rect x={x - 2} y={G0 - 21} width={4} height={18} fill={B.steel} />
              <Path d={`M${x - 1},${G0 - 21} v-6 M${x + 1.4},${G0 - 21} v-5`} stroke={B.steelDark} strokeWidth={1} />
            </G>
          ))}
          <Rect x={146} y={G0 - 12} width={18} height={9} fill="#B98A56" />
          <Path d={`M146,${G0 - 7.5} h18`} stroke="#8A6238" strokeWidth={1} />
        </G>
      ) : null}
      {stage === 5 || stage === 6 ? <BuildCrane top={top} /> : null}
      {frame > 0 ? <BuildFrame storeys={frame} /> : null}
      {stage === 4 ? (
        <G stroke="#8A97A6" strokeWidth={1.6}>
          {/* Scaffolding up one side. */}
          <Path d={`M44,${G0 - 3} V${top + 8} M56,${G0 - 3} V${top + 8}`} />
          {[0, 1, 2].map((i) => (
            <Path key={i} d={`M42,${G0 - 3 - (i + 0.5) * B.storey} H58 M44,${G0 - 3 - i * B.storey} L56,${G0 - 3 - (i + 0.5) * B.storey}`} />
          ))}
        </G>
      ) : null}
      {clad > 0 ? <BuildCladding from={0} to={clad} lit={lit} /> : null}
      {stage >= 7 ? (
        <G>
          {/* Finished: a roof with its plant room, a door, and the flag at the top. */}
          <Rect x={B.left - 6} y={top - 5} width={B.right - B.left + 12} height={6} rx={1.4} fill="#4A5563" />
          <Rect x={84} y={top - 17} width={32} height={12} fill="#6B7684" />
          <Rect x={92} y={G0 - 23} width={16} height={20} fill="#2E4155" />
          <Rect x={99.4} y={G0 - 23} width={1.2} height={20} fill="#9AA6B4" />
          <Path d={`M100,${top - 17} v-32`} stroke="#4A5563" strokeWidth={2} />
          {ripe ? <Circle cx={110} cy={top - 41} r={20} fill="url(#gw-glow)" /> : null}
          <Path d={`M101,${top - 49} h20 l-5,6.5 l5,6.5 h-20 Z`} fill={ripe ? B.yellow : B.steel} />
        </G>
      ) : null}
    </Box>
  );
}

// ───────────────────────────── Ledger Lane: coins stacking up ─────────────────────────────

const COIN = 6.2;

function CoinStack({ x, n, w = 24 }: { x: number; n: number; w?: number }) {
  const h = n * COIN;
  const top = G0 - 6 - h;
  const lines = Array.from({ length: n - 1 }, (_, i) => `M${x - w / 2},${top + (i + 1) * COIN} q${w / 2},${3.4} ${w},0`).join(' ');
  return (
    <G>
      <Path d={`M${x - w / 2},${top} v${h} q${w / 2},7 ${w},0 v${-h} Z`} fill="url(#ll-side)" />
      {lines ? <Path d={lines} stroke="#9A6A0E" strokeWidth={0.9} fill="none" opacity={0.75} /> : null}
      <Ellipse cx={x} cy={top} rx={w / 2} ry={3.6} fill="url(#ll-top)" />
      <Ellipse cx={x} cy={top} rx={w / 2 - 3.4} ry={2} fill="none" stroke="#B8860F" strokeWidth={0.8} />
    </G>
  );
}

const STACKS: number[][] = [[], [3], [2, 5], [3, 6, 9], [4, 7, 11, 14], [5, 9, 13, 17, 21], [5, 9, 13, 17, 21], [6, 10, 14, 18, 23]];

function BooksGrowing({ stage, ripe = false, height }: GrowingProps) {
  const stacks = STACKS[stage] ?? STACKS[7];
  // Set a little left of the middle, so the tallest stack stays clear of the figure.
  const gap = 22;
  const first = CX - 12 - ((stacks.length - 1) * gap) / 2;
  const topOf = (i: number) => G0 - 6 - stacks[i] * COIN;
  const last = stacks.length - 1;
  return (
    <Box height={height}>
      <Defs>
        <LinearGradient id="ll-side" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F7D774" />
          <Stop offset="0.5" stopColor="#E3AE2F" />
          <Stop offset="1" stopColor="#A9770F" />
        </LinearGradient>
        <LinearGradient id="ll-top" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF3C4" />
          <Stop offset="1" stopColor="#EFC046" />
        </LinearGradient>
      </Defs>
      {/* The ledger everything stands on. */}
      <Ellipse cx={CX} cy={G0 + 6} rx={78} ry={9} fill="#000000" opacity={0.2} />
      <Rect x={CX - 70} y={G0 - 6} width={140} height={12} rx={2.4} fill="#1F5A48" />
      <Rect x={CX - 70} y={G0 + 2} width={140} height={3} fill="#F3EBD8" />
      <Rect x={CX - 70} y={G0 - 6} width={12} height={12} rx={2.4} fill="#C9A227" />
      <Rect x={CX + 58} y={G0 - 6} width={12} height={12} rx={2.4} fill="#C9A227" />
      {stage === 0 ? (
        <G>
          {/* The first coin, on its edge. */}
          <Circle cx={CX} cy={G0 - 19} r={13} fill="url(#ll-side)" />
          <Circle cx={CX} cy={G0 - 19} r={9.4} fill="none" stroke="#FFF3C4" strokeWidth={1.4} opacity={0.8} />
          <Path d={`M${CX - 3},${G0 - 23} h6 M${CX},${G0 - 26} v14 M${CX - 3},${G0 - 15} h6`} stroke="#8A5F0A" strokeWidth={1.8} strokeLinecap="round" />
          <Glint x={CX + 16} y={G0 - 44} />
        </G>
      ) : null}
      {stacks.map((n, i) => (
        <CoinStack key={i} x={first + i * gap} n={n} w={21} />
      ))}
      {stage >= 6 ? (
        <G>
          {/* The line that says it all: up and to the right. */}
          <Path
            d={stacks.map((_, i) => `${i === 0 ? 'M' : 'L'}${first + i * gap},${topOf(i) - 20}`).join(' ')}
            stroke="#2F9E6B"
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {stacks.map((_, i) => (
            <Circle key={i} cx={first + i * gap} cy={topOf(i) - 20} r={3.4} fill="#FFFFFF" stroke="#2F9E6B" strokeWidth={1.8} />
          ))}
        </G>
      ) : null}
      {stage >= 7 ? (
        <G>
          {ripe ? <Circle cx={first + last * gap} cy={topOf(last) - 42} r={24} fill="url(#gw-glow)" /> : null}
          <Path
            d={`M${first + last * gap},${topOf(last) - 56} l4,9.4 l10,1 l-7.6,6.6 l2.4,9.8 l-8.8,-5.2 l-8.8,5.2 l2.4,-9.8 l-7.6,-6.6 l10,-1 Z`}
            fill={ripe ? '#FFD75A' : '#EFC046'}
            stroke="#A9770F"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          {/* Gold bars in front. */}
          <Path d={`M${CX - 46},${G0 + 1} l4,-9 h20 l4,9 Z M${CX - 18},${G0 + 1} l4,-9 h20 l4,9 Z M${CX - 32},${G0 - 8} l4,-9 h20 l4,9 Z`} fill="url(#ll-top)" stroke="#A9770F" strokeWidth={1} strokeLinejoin="round" />
        </G>
      ) : null}
    </Box>
  );
}

// ───────────────────────────── Brightside Studio: a billboard going up ─────────────────────────────

// The board hangs left of its post's pad, clear of the figure on the right.
const BB = { left: 28, right: 138, top: 68, bottom: 146, post: 83, coral: '#F26B5B', teal: '#1FA7A0', sun: '#F7C948', navy: '#243B53', cream: '#F6F1E4' };

function BrandGrowing({ stage, ripe = false, height }: GrowingProps) {
  // Everything here stands on the board's post, a little left of the middle.
  const CX = BB.post;
  const lit = ripe || lampsLit();
  const post = [0, 0, 44, 104, 112, 112, 112, 112][stage] ?? 112;
  const w = BB.right - BB.left;
  const h = BB.bottom - BB.top;
  const panels = stage === 5 ? 2 : stage >= 6 ? 4 : 0;
  return (
    <Box height={height}>
      <Pad w={70} x={CX} />
      <Rect x={CX - 16} y={G0 - 13} width={32} height={11} rx={1.6} fill="#B2B9C0" />
      {stage === 0 ? (
        <G>
          {/* The wiring comes up first: a cable, a plug and a spark. */}
          <Path d={`M${CX - 6},${G0 - 13} v-7 M${CX + 6},${G0 - 13} v-7`} stroke="#6B7684" strokeWidth={2.4} strokeLinecap="round" />
          <Path d={`M${CX},${G0 - 13} C${CX},${G0 - 30} ${CX + 22},${G0 - 22} ${CX + 20},${G0 - 38}`} stroke={BB.navy} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Rect x={CX + 15} y={G0 - 47} width={10} height={10} rx={2} fill={BB.coral} />
          <Path d={`M${CX + 18},${G0 - 47} v-4 M${CX + 22},${G0 - 47} v-4`} stroke="#6B7684" strokeWidth={1.4} />
          <Glint x={CX + 30} y={G0 - 62} />
        </G>
      ) : null}
      {stage === 1 ? (
        <G>
          {/* A switch box on a short stub, wired in. */}
          <Rect x={CX - 3} y={G0 - 34} width={6} height={22} fill="url(#gw-steel)" />
          <Rect x={CX - 12} y={G0 - 52} width={24} height={20} rx={2} fill={BB.navy} />
          <Circle cx={CX - 5} cy={G0 - 45} r={2.2} fill="#3DDC97" />
          <Rect x={CX + 1} y={G0 - 48} width={7} height={11} rx={1} fill={BB.cream} />
          <Path d={`M${CX + 12},${G0 - 40} q12,4 10,20 t8,16`} stroke={BB.navy} strokeWidth={2} fill="none" strokeLinecap="round" />
        </G>
      ) : null}
      {post > 0 ? (
        <G>
          <Rect x={CX - 5} y={G0 - 13 - post} width={10} height={post} fill="url(#gw-steel)" />
          {Array.from({ length: Math.floor(post / 13) }, (_, i) => (
            <Path key={i} d={`M${CX + 5},${G0 - 20 - i * 13} h6`} stroke="#5B6672" strokeWidth={1.4} />
          ))}
          <Rect x={CX + 10.4} y={G0 - 13 - post + 4} width={1.4} height={post - 8} fill="#5B6672" />
        </G>
      ) : null}
      {stage >= 4 ? (
        <G>
          {/* The frame and its catwalk. */}
          <Rect x={BB.left - 3} y={BB.top - 3} width={w + 6} height={h + 6} rx={2} fill="#4A5563" />
          <Rect x={BB.left} y={BB.top} width={w} height={h} fill={panels === 4 ? BB.coral : '#D9DDE1'} />
          {panels < 4 ? <Path d={`M${BB.left + w / 4},${BB.top} v${h} M${BB.left + w / 2},${BB.top} v${h} M${BB.left + (w * 3) / 4},${BB.top} v${h} M${BB.left},${BB.top + h / 2} h${w}`} stroke="#B2B9C0" strokeWidth={1.2} /> : null}
          {panels === 2 ? <Rect x={BB.left} y={BB.top} width={w / 2} height={h} fill={BB.coral} /> : null}
          {panels >= 2 ? (
            <G>
              {/* The poster: a sun coming up over a rising line. */}
              <Circle cx={BB.left + w * 0.27} cy={BB.top + h * 0.46} r={h * 0.24} fill={BB.sun} />
              <Path d={`M${BB.left + 8},${BB.top + h - 10} h${w / 2 - 16}`} stroke={BB.cream} strokeWidth={4} strokeLinecap="round" />
            </G>
          ) : null}
          {panels === 4 ? (
            <G>
              <Path d={`M${BB.left + w * 0.52},${BB.top + h * 0.72} l${w * 0.12},${-h * 0.22} l${w * 0.1},${h * 0.1} l${w * 0.16},${-h * 0.36}`} stroke={BB.cream} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <Rect x={BB.left + w * 0.54} y={BB.top + h - 14} width={w * 0.36} height={5} rx={2.5} fill={BB.teal} />
            </G>
          ) : null}
          <Rect x={BB.left - 6} y={BB.bottom + 3} width={w + 12} height={3.4} fill="#6B7684" />
          <Path d={Array.from({ length: 8 }, (_, i) => `M${BB.left - 4 + i * 21},${BB.bottom + 3} v-7`).join(' ')} stroke="#6B7684" strokeWidth={1} />
          {stage === 5 ? (
            <G>
              {/* Still pasting: a ladder against the bare half. */}
              <Path d={`M${BB.left + w * 0.7},${BB.bottom + 3} L${BB.left + w * 0.76},${BB.top + 10} M${BB.left + w * 0.78},${BB.bottom + 3} L${BB.left + w * 0.84},${BB.top + 10}`} stroke="#B98A56" strokeWidth={2} />
              <Path d={[0.2, 0.4, 0.6, 0.8].map((t) => `M${BB.left + w * (0.7 + 0.06 * t)},${BB.bottom + 3 - (h - 7) * t} h${w * 0.08}`).join(' ')} stroke="#B98A56" strokeWidth={1.6} />
            </G>
          ) : null}
        </G>
      ) : null}
      {stage >= 6 ? (
        <G>
          {/* Lamps on arms over the top edge. */}
          {[0.2, 0.5, 0.8].map((t) => {
            const x = BB.left + w * t;
            const on = stage >= 7;
            return (
              <G key={t}>
                {on ? <Path d={`M${x},${BB.top - 12} L${x - 22},${BB.top + h * 0.7} H${x + 22} Z`} fill="#FFF3C4" opacity={lit ? 0.22 : 0.12} /> : null}
                <Path d={`M${x},${BB.top - 3} v-9`} stroke="#4A5563" strokeWidth={1.8} />
                <Path d={`M${x - 6},${BB.top - 15} h12 l-2.4,5 h-7.2 Z`} fill={on ? BB.sun : '#6B7684'} />
              </G>
            );
          })}
        </G>
      ) : null}
      {stage >= 7 ? (
        <G>
          {ripe ? <Circle cx={BB.left + w * 0.27} cy={BB.top + h * 0.46} r={34} fill="url(#gw-glow)" /> : null}
          <Glint x={BB.right - 6} y={BB.top - 26} />
          {ripe ? <Glint x={BB.left - 6} y={BB.top + 18} /> : null}
        </G>
      ) : null}
    </Box>
  );
}

// ───────────────────────────── Northlight Data: a signal tower going up ─────────────────────────────

const DT = { aurora: '#3DDC97', cyan: '#38BDF8', slate: '#33415C', steel: '#8793A3', red: '#F2665B', white: '#F4F6F8' };

function DataDish({ x, y, side, s = 1 }: { x: number; y: number; side: 1 | -1; s?: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${side * s},${s})`}>
      <Path d="M0,0 h7" stroke={DT.steel} strokeWidth={2} />
      <Path d="M7,-10 Q17,0 7,10 Z" fill="#DDE3EA" />
      <Ellipse cx={7} cy={0} rx={2.6} ry={10} fill={DT.white} />
      <Path d="M7,0 h9" stroke={DT.steel} strokeWidth={1} />
      <Circle cx={16} cy={0} r={1.6} fill={DT.red} />
    </G>
  );
}

function DataGrowing({ stage, ripe = false, height }: GrowingProps) {
  const lit = ripe || lampsLit();
  const mast = [0, 0, 34, 74, 124, 166, 166, 166][stage] ?? 166;
  const base = G0 - 3;
  const top = base - mast;
  // The tower narrows as it climbs: half its width at any height.
  const half = (y: number) => 5 + ((y - (base - 166)) / 166) * 19;
  const rungs = Math.floor(mast / 17);
  return (
    <Box height={height}>
      <Pad w={78} />
      {stage === 0 ? (
        <G>
          {/* The cable comes up first, with a live end. */}
          <Path d={`M${CX - 4},${base} C${CX - 6},${base - 22} ${CX + 12},${base - 16} ${CX + 8},${base - 34}`} stroke={DT.slate} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Rect x={CX + 3} y={base - 44} width={10} height={11} rx={2} fill={DT.steel} />
          <Circle cx={CX + 8} cy={base - 38.4} r={2.4} fill={DT.aurora} />
          <Circle cx={CX + 8} cy={base - 38.4} r={7} fill={DT.aurora} opacity={0.25} />
          <Glint x={CX + 22} y={base - 58} />
        </G>
      ) : null}
      {stage >= 1 ? (
        <G>
          {/* The cabinet at the foot, lights on. */}
          <Rect x={CX + 26} y={base - 24} width={20} height={24} rx={2} fill={DT.slate} />
          <Rect x={CX + 26} y={base - 24} width={20} height={4} rx={2} fill="#232E45" />
          {[0, 1, 2].map((i) => (
            <Circle key={i} cx={CX + 31 + i * 5} cy={base - 14} r={1.5} fill={[DT.aurora, DT.cyan, DT.aurora][i]} />
          ))}
          <Path d={`M${CX + 30},${base - 8} h12 M${CX + 30},${base - 5} h12`} stroke={DT.steel} strokeWidth={0.9} />
          <Path d={`M${CX + 26},${base - 6} q-10,2 -16,6`} stroke="#232E45" strokeWidth={2} fill="none" />
        </G>
      ) : null}
      {stage === 1 ? <Path d={`M${CX - 20},${base} v-10 M${CX},${base} v-10 M${CX + 20},${base} v-10`} stroke={DT.steel} strokeWidth={3} strokeLinecap="round" /> : null}
      {mast > 0 ? (
        <G>
          <Path d={`M${CX - half(base)},${base} L${CX - half(top)},${top} M${CX + half(base)},${base} L${CX + half(top)},${top}`} stroke={DT.slate} strokeWidth={4} strokeLinecap="round" />
          <Path
            d={Array.from({ length: rungs }, (_, i) => {
              const y1 = base - i * 17;
              const y2 = Math.max(top, y1 - 17);
              return `M${CX - half(y1)},${y1} L${CX + half(y2)},${y2} M${CX + half(y1)},${y1} L${CX - half(y2)},${y2} M${CX - half(y2)},${y2} H${CX + half(y2)}`;
            }).join(' ')}
            stroke="#56678A"
            strokeWidth={1.8}
          />
          {stage < 5 ? <Path d={`M${CX - half(top)},${top} v-6 M${CX + half(top)},${top} v-5`} stroke={DT.slate} strokeWidth={1.4} /> : null}
        </G>
      ) : null}
      {stage >= 5 ? (
        <G>
          <DataDish x={CX + half(base - 96)} y={base - 96} side={1} />
          {stage >= 6 ? (
            <G>
              <DataDish x={CX - half(base - 122)} y={base - 122} side={-1} s={0.9} />
              <DataDish x={CX - half(base - 70)} y={base - 70} side={-1} s={1.1} />
              <Rect x={CX + half(base - 140) + 1} y={base - 150} width={5} height={20} rx={1} fill={DT.white} />
              <Rect x={CX - half(base - 150) - 6} y={base - 160} width={5} height={18} rx={1} fill={DT.white} />
            </G>
          ) : null}
          {/* The aerial at the top. */}
          <Path d={`M${CX},${top} v-22`} stroke={DT.slate} strokeWidth={2.4} strokeLinecap="round" />
          <Circle cx={CX} cy={top - 25} r={3.4} fill={stage >= 7 ? DT.aurora : DT.red} />
        </G>
      ) : null}
      {stage >= 7 ? (
        <G>
          {/* On air: rings of signal from the beacon. */}
          {ripe || lit ? <Circle cx={CX} cy={top - 25} r={26} fill={DT.aurora} opacity={0.16} /> : null}
          <G stroke={ripe ? DT.aurora : DT.cyan} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.9}>
            <Path d={`M${CX - 10},${top - 35} a14,14 0 0 0 0,20 M${CX + 10},${top - 35} a14,14 0 0 1 0,20`} />
            <Path d={`M${CX - 18},${top - 43} a25,25 0 0 0 0,36 M${CX + 18},${top - 43} a25,25 0 0 1 0,36`} opacity={0.6} />
            {ripe ? <Path d={`M${CX - 26},${top - 51} a36,36 0 0 0 0,52 M${CX + 26},${top - 51} a36,36 0 0 1 0,52`} opacity={0.35} /> : null}
          </G>
        </G>
      ) : null}
    </Box>
  );
}

/** What grows in each world other than the farm, whose plant is `Goldspire`. */
export const GROWING: Record<Exclude<WorldId, 'farm'>, ComponentType<GrowingProps>> = {
  build: BuildGrowing,
  books: BooksGrowing,
  brand: BrandGrowing,
  data: DataGrowing,
};
