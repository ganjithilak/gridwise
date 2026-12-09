import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { SkyDome } from '../env/SkyDome';
import { seeded } from '../geometry';

import { R } from './paint';

/**
 * Refined sky: a deep, clear blue overhead warming to a soft haze at the horizon, the sun as a
 * bloom of light rather than a disc with an edge, and the spreadsheet atmosphere overhead.
 */
export const RefinedSkyBackdrop = memo(function RefinedSkyBackdrop({ width, height, skyPanel, horizon }: { width: number; height: number; skyPanel: number; horizon: number }) {
  const farmStart = skyPanel / height;
  const sunX = width * 0.18;
  const sunY = skyPanel + (height - skyPanel) * 0.2;
  const big = Math.min(width, 520);
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="rf-sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={R.skyTop} />
          <Stop offset={String(farmStart * 0.7)} stopColor={R.skyHigh} />
          <Stop offset={String(farmStart + (1 - farmStart) * 0.3)} stopColor={R.skyMid} />
          <Stop offset={String(farmStart + (1 - farmStart) * 0.68)} stopColor={R.skyLow} />
          <Stop offset="1" stopColor={R.haze} />
        </LinearGradient>
        <RadialGradient id="rf-sunbloom" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={R.sun} stopOpacity={1} />
          <Stop offset="0.12" stopColor={R.sun} stopOpacity={0.95} />
          <Stop offset="0.3" stopColor={R.sunGlow} stopOpacity={0.35} />
          <Stop offset="1" stopColor={R.sunGlow} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="rf-ray" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={R.ray} stopOpacity={Number(R.rayStrength)} />
          <Stop offset="1" stopColor={R.ray} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={width} height={height} fill="url(#rf-sky)" />
      {R.weather === 'stars' ? <Stars width={width} height={skyPanel + (height - skyPanel) * 0.55} /> : null}
      <SkyDome width={width} horizon={horizon} zenith={-skyPanel * 0.15} labelsAt={skyPanel + (height - skyPanel) * 0.17} />
      {/* Soft shafts of light from the sun. */}
      <G>
        <Path d={`M${sunX},${sunY} L${width * 0.7},${height} L${width * 0.95},${height} Z`} fill="url(#rf-ray)" />
        <Path d={`M${sunX},${sunY} L${width * 0.25},${height} L${width * 0.42},${height} Z`} fill="url(#rf-ray)" />
      </G>
      <Circle cx={sunX} cy={sunY} r={big * (R.weather === 'stars' ? 0.3 : 0.42)} fill="url(#rf-sunbloom)" />
      {R.weather === 'stars' ? <Moon x={sunX} y={sunY} r={big * 0.035} /> : null}
      {R.weather === 'snow' || R.weather === 'petals' || R.weather === 'leaves' ? <Drift kind={R.weather} width={width} top={skyPanel * 0.05} height={height - skyPanel * 0.05} /> : null}
    </Svg>
  );
});

/** A soft, volumetric cloud: no outline, lit from above, cooler and greyer underneath. */
export function RefinedCloudShape({ w }: { w: number }) {
  const h = (w * 80) / 200;
  const puffs: [number, number, number, number][] = [
    [40, 54, 30, 20],
    [70, 40, 34, 28],
    [104, 32, 36, 30],
    [138, 42, 32, 24],
    [164, 56, 26, 16],
    [100, 58, 70, 16],
  ];
  return (
    <Svg width={w} height={h} viewBox="0 0 200 80">
      <Defs>
        <LinearGradient id="rf-cloud" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={R.cloudTop} />
          <Stop offset="0.6" stopColor={R.cloudMid} />
          <Stop offset="1" stopColor={R.cloudBase} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={102} cy={66} rx={78} ry={9} fill={R.cloudShadow} opacity={0.55} />
      <G fill="url(#rf-cloud)">
        {puffs.map(([x, y, rx, ry], i) => (
          <Ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} />
        ))}
      </G>
      <G fill={R.cloudTop} opacity={0.7}>
        <Ellipse cx={96} cy={18} rx={18} ry={7} />
        <Ellipse cx={64} cy={28} rx={12} ry={5} />
      </G>
    </Svg>
  );
}

/** Stars, thickest at the top of the sky and fading towards the horizon. Placed the same way every time. */
function Stars({ width, height }: { width: number; height: number }) {
  const stars = useMemo(() => {
    const rand = seeded(5);
    return Array.from({ length: Math.round((width * height) / 2600) }, () => {
      const y = Math.pow(rand(), 1.6) * height;
      return { x: rand() * width, y, r: rand() > 0.92 ? 1.5 : 0.5 + rand() * 0.7, o: (0.35 + rand() * 0.65) * (1 - (y / height) * 0.7) };
    });
  }, [width, height]);
  return (
    <G fill="#FFFFFF">
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
      ))}
    </G>
  );
}

/** A full moon, softly cratered, sitting in the sun's place. */
function Moon({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={r * 1.6} fill="#DCE4FF" opacity={0.25} />
      <Circle cx={x} cy={y} r={r} fill="#F4F6FF" />
      <G fill="#C9D1EC" opacity={0.7}>
        <Circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} />
        <Circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.16} />
        <Circle cx={x + r * 0.1} cy={y - r * 0.5} r={r * 0.1} />
      </G>
    </G>
  );
}

/** Snowflakes, blossom petals or autumn leaves, scattered on the air. */
function Drift({ kind, width, top, height }: { kind: string; width: number; top: number; height: number }) {
  const bits = useMemo(() => {
    const rand = seeded(kind.length * 7 + 3);
    const per = kind === 'snow' ? 2200 : 9000;
    return Array.from({ length: Math.round((width * height) / per) }, () => ({ x: rand() * width, y: top + rand() * height, s: 0.6 + rand() * 0.9, a: rand() * 180, c: rand() }));
  }, [kind, width, top, height]);
  if (kind === 'snow') {
    return (
      <G fill="#FFFFFF">
        {bits.map((b, i) => (
          <Circle key={i} cx={b.x} cy={b.y} r={b.s * 1.4} opacity={0.5 + b.c * 0.4} />
        ))}
      </G>
    );
  }
  const colours = kind === 'petals' ? ['#FFD3E1', '#FBB6CC', '#FFFFFF'] : ['#E2872F', '#C8502A', '#E9B34A'];
  return (
    <G>
      {bits.map((b, i) => (
        <Path
          key={i}
          transform={`translate(${b.x.toFixed(1)},${b.y.toFixed(1)}) rotate(${b.a.toFixed(0)}) scale(${(b.s * (kind === 'petals' ? 1.1 : 1.6)).toFixed(2)})`}
          d={kind === 'petals' ? 'M0,-3 C2.4,-2 2.4,2 0,3 C-2.4,2 -2.4,-2 0,-3 Z' : 'M0,-4 C2.6,-2.4 2.8,1.6 0,4 C-2.8,1.6 -2.6,-2.4 0,-4 Z M0,-4 L0,4'}
          fill={colours[Math.floor(b.c * 3)]}
          opacity={0.85}
        />
      ))}
    </G>
  );
}
