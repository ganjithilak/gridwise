/**
 * What every world's scene shares: the home lawn the learner's tree stands on, the grass edge
 * over the soil, the haze of distance and a few ways of mixing paint. A world brings its own
 * backdrop, its own boundary and buildings, and draws them with the same paint box (`R`), so
 * every colour theme (evening, moonlight, snow, blossom, autumn) lights every world.
 */
import { useMemo } from 'react';
import { Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { farmGeometry } from '../env/Farm';
import { seeded } from '../geometry';
import { R } from '../refined/paint';

export type Pt = { x: number; y: number };

/** Mixes a hex colour towards another by `t` (0..1). */
export function mix(a: string, b: string, t: number): string {
  const p = parseInt(a.slice(1), 16);
  const q = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/** A colour as it looks `far` away (0 near, 1 on the horizon): faded into the theme's haze. */
export const distant = (colour: string, far: number): string => mix(colour, R.hazeTint, 0.62 * far);

/** True when the theme is dark enough for lamps and windows to be lit. */
export const lampsLit = (): boolean => R.house !== '';

/** A window: glass by day, lit from inside at night. */
export const glass = (day = '#9DB7C9'): string => R.house || day;

/** Where a scene's main lines fall, shared with the farm so the tree, the figure and the birds line up. */
export function sceneGeometry(width: number, ground: number) {
  const { field, fenceTop } = farmGeometry(width, ground);
  return { field, fenceTop, horizon: ground * 0.5 };
}

/**
 * The home lawn: the ground from the boundary to the soil line, with texture, a pool of the
 * theme's light and scattered flowers. The middle stays open for the learner's tree.
 */
export function HomeLawn({ width, ground, flowers = true }: { width: number; ground: number; flowers?: boolean }) {
  const { field } = sceneGeometry(width, ground);
  const art = useMemo(() => {
    const rand = seeded(17);
    const blades = Array.from({ length: Math.round(width / 3.2) }, () => {
      const y = field + 8 + rand() * (ground - field - 6);
      const near = (y - field) / (ground - field);
      return { x: rand() * width, y, h: 2 + near * 6 * (0.6 + rand() * 0.6), lean: (rand() - 0.5) * 3, light: rand() > 0.5 };
    });
    const dots = Array.from({ length: Math.round(width / 26) }, () => ({
      x: rand() * width,
      y: field + 14 + rand() * (ground - field - 22),
      c: rand() > 0.7 ? 'a' : rand() > 0.5 ? 'b' : 'c',
    })).filter((f) => Math.abs(f.x - width / 2) > width * 0.18);
    return { blades, dots };
  }, [width, ground, field]);

  return (
    <G>
      <Defs>
        <LinearGradient id="sc-lawn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={R.grassLight} />
          <Stop offset="1" stopColor={R.grass} />
        </LinearGradient>
      </Defs>
      <Path d={`M0,${field + 6} Q${width / 2},${field - 4} ${width},${field + 6} L${width},${ground} L0,${ground} Z`} fill="url(#sc-lawn)" />
      <Ellipse cx={width * 0.6} cy={field + (ground - field) * 0.4} rx={width * 0.55} ry={(ground - field) * 0.18} fill={R.warmth} opacity={Number(R.warmthStrength)} />
      <G strokeLinecap="round">
        {art.blades.map((b, i) => (
          <Path key={i} d={`M${b.x},${b.y} q${b.lean * 0.3},${-b.h * 0.6} ${b.lean},${-b.h}`} stroke={b.light ? R.bladeLight : R.blade} strokeWidth={0.8} opacity={b.light ? 0.5 : 0.35} fill="none" />
        ))}
      </G>
      {flowers
        ? art.dots.map((f, i) => (
            <G key={i}>
              <Path d={`M${f.x},${f.y} v5`} stroke={R.blade} strokeWidth={0.7} opacity={0.7} />
              <Ellipse cx={f.x} cy={f.y} rx={1.7} ry={1.7} fill={f.c === 'a' ? R.flowerA : f.c === 'b' ? R.flowerB : R.flowerC} />
            </G>
          ))
        : null}
    </G>
  );
}

/** The grass edge over the soil: soft blades, no outline. Drawn last, over everything that stands on the lawn. */
export function GrassLip({ width, ground }: { width: number; ground: number }) {
  const edge = useMemo(() => {
    const rand = seeded(29);
    return Array.from({ length: Math.round(width / 5) }, (_, i) => ({ x: i * 5 + rand() * 4, h: 5 + rand() * 9, lean: (rand() - 0.5) * 5 }));
  }, [width]);
  return (
    <G>
      <Defs>
        <LinearGradient id="sc-lip" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={R.grass} />
          <Stop offset="1" stopColor={R.grassDeep} />
        </LinearGradient>
      </Defs>
      <Path d={`M0,${ground - 4} ${Array.from({ length: Math.ceil(width / 14) + 1 }, (_, i) => `Q${i * 14 + 7},${ground + 8} ${i * 14 + 14},${ground + 1}`).join(' ')} L${width},${ground - 6} L0,${ground - 6} Z`} fill="url(#sc-lip)" />
      <G strokeLinecap="round" fill="none">
        {edge.map((b, i) => (
          <Path key={i} d={`M${b.x},${ground + 3} q${b.lean * 0.3},${-b.h * 0.6} ${b.lean},${-b.h}`} stroke={i % 3 === 0 ? R.edgeLight : R.grassDeep} strokeWidth={1.6} />
        ))}
      </G>
    </G>
  );
}

/** The haze of distance, laid over the far half of a backdrop. */
export function DistanceHaze({ width, top, height }: { width: number; top: number; height: number }) {
  return (
    <G>
      <Defs>
        <LinearGradient id="sc-haze" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={R.haze} stopOpacity={0.42} />
          <Stop offset="1" stopColor={R.haze} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={top} width={width} height={height} fill="url(#sc-haze)" />
    </G>
  );
}

/** A soft shadow where something stands on the ground. */
export function Contact({ x, y, rx, ry, strength = 0.3 }: { x: number; y: number; rx: number; ry?: number; strength?: number }) {
  return <Ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.14} fill={R.shadow} opacity={strength} />;
}

/** A rolling line across the scene (a ridge, a kerb, a bank), as the top edge of a filled shape down to `floor`. */
export function ridgePath(width: number, base: number, amp: number, phase: number, floor: number): string {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const x = (width * i) / 23;
    const y = base - amp * (0.6 * Math.sin((x / width) * Math.PI * 2.2 + phase) + 0.4 * Math.sin((x / width) * Math.PI * 5.1 + phase * 2));
    return `L${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return `M0,${floor} ${pts.join(' ')} L${width},${floor} Z`;
}

/** A skyline: a run of flat-topped blocks of uneven height, as one filled shape. */
export function skylinePath(width: number, base: number, rise: number, seed: number, step = 14): string {
  const rand = seeded(seed);
  let d = `M-2,${base}`;
  let x = -2;
  while (x < width + 2) {
    const w = step * (0.6 + rand() * 1.1);
    const h = rise * (0.25 + rand() * 0.75);
    d += ` L${x.toFixed(1)},${(base - h).toFixed(1)} L${(x + w).toFixed(1)},${(base - h).toFixed(1)}`;
    x += w;
  }
  return `${d} L${width + 2},${base} Z`;
}
