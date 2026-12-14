/**
 * Northlight Data: a small data lab on open ground under a wide sky. Behind a bank of solar
 * panels the yard runs out past rows of sensor masts to long server halls, a big dish and a
 * radio mast on the ridge; the lab is dark cladding with a green sign, racks of blinking
 * lights in the window and a dish on the roof, and a mannequin in a lab coat and a beanie
 * minds a weather station.
 */
import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { seeded } from '../geometry';
import { PaintDefs, R, Tree } from '../refined/paint';

import { Contact, distant, DistanceHaze, glass, GrassLip, HomeLawn, lampsLit, mix, ridgePath, sceneGeometry } from './kit';

const C = {
  aurora: '#3DDC97',
  auroraDark: '#1FA873',
  cyan: '#38BDF8',
  violet: '#8B7CF6',
  amber: '#F7B955',
  red: '#F2665B',
  slate: '#33415C',
  slateDark: '#232E45',
  panel: '#27457A',
  panelDark: '#1B2F57',
  white: '#F4F6F8',
  cloud: '#DDE3EA',
  concrete: '#CBD1D6',
  concreteDark: '#B2B9C0',
  steel: '#6B7684',
  ink: '#1D2430',
};

/** A dish on a post, tipped up at the sky. */
function Dish({ x, y, s, far = 0, tilt = -32 }: { x: number; y: number; s: number; far?: number; tilt?: number }) {
  const body = distant(C.white, far);
  const shade = distant(C.cloud, far);
  const metal = distant(C.steel, far);
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Path d="M-6,0 L0,-20 L6,0" stroke={metal} strokeWidth={2} fill="none" strokeLinejoin="round" />
      <Rect x={-1.4} y={-24} width={2.8} height={24} fill={metal} />
      <G transform={`rotate(${tilt} 0 -25)`}>
        <Path d="M-17,-27 Q0,-7 17,-27 Z" fill={shade} />
        <Ellipse cx={0} cy={-27} rx={17} ry={4} fill={body} />
        <Ellipse cx={0} cy={-27} rx={12} ry={2.4} fill={shade} opacity={0.7} />
        <Path d="M-10,-27 L0,-41 L10,-27 M0,-27 V-41" stroke={metal} strokeWidth={1} fill="none" />
        <Circle cx={0} cy={-41} r={2} fill={distant(C.red, far)} />
        {R.snow ? <Path d="M-17,-27 Q0,-33 17,-27 Q0,-30 -17,-27 Z" fill={R.snow} /> : null}
      </G>
    </G>
  );
}

/** A long, low server hall: pale cladding, a band of lights, cooling units on the roof. */
function Hall({ x, base, w, h, far, seed }: { x: number; base: number; w: number; h: number; far: number; seed: number }) {
  const top = base - h;
  const wall = distant(seed % 2 ? '#DCE2E8' : '#CFD8E0', far);
  const lit = lampsLit();
  const units = Math.max(2, Math.round(w / 18));
  return (
    <G>
      <Rect x={x} y={top} width={w} height={h} fill={wall} />
      <Rect x={x + w * 0.86} y={top} width={w * 0.14} height={h} fill="#000000" opacity={0.07} />
      <Rect x={x - 1} y={top - 1.6} width={w + 2} height={2.4} fill={distant(C.slate, far)} />
      {R.snow ? <Rect x={x - 1} y={top - 3.4} width={w + 2} height={2.4} rx={1.2} fill={R.snow} /> : null}
      {Array.from({ length: units }, (_, i) => (
        <Rect key={i} x={x + (w * (i + 0.3)) / units} y={top - 5.4} width={(w * 0.4) / units} height={3.8} fill={distant(C.steel, far)} />
      ))}
      <Rect x={x + w * 0.06} y={top + h * 0.3} width={w * 0.7} height={h * 0.2} fill={lit ? R.house : distant(C.slate, far)} opacity={lit ? 0.9 : 0.75} />
      {Array.from({ length: 6 }, (_, i) => (
        <Rect key={i} x={x + w * (0.09 + i * 0.115)} y={top + h * 0.35} width={w * 0.03} height={h * 0.1} fill={distant([C.aurora, C.cyan, C.amber][(i + seed) % 3], far * 0.6)} />
      ))}
      <Rect x={x + w * 0.82} y={top + h * 0.42} width={w * 0.08} height={h * 0.58} fill={distant(C.auroraDark, far)} />
    </G>
  );
}

/** A sensor mast in the yard: a pole, a box, a little panel and a light. */
function Sensor({ x, y, s, far, tone }: { x: number; y: number; s: number; far: number; tone: string }) {
  const metal = distant(C.steel, far);
  return (
    <G>
      <Ellipse cx={x + s * 0.2} cy={y} rx={s * 0.5} ry={s * 0.07} fill={R.shadow} opacity={0.2} />
      <Rect x={x - s * 0.035} y={y - s * 1.5} width={s * 0.07} height={s * 1.5} fill={metal} />
      <Path d={`M${x - s * 0.3},${y - s * 1.36} h${s * 0.6}`} stroke={metal} strokeWidth={Math.max(0.8, s * 0.05)} />
      <Path d={`M${x - s * 0.42},${y - s * 1.2} l${s * 0.3},${-s * 0.16} v${s * 0.16} l${-s * 0.3},${s * 0.16} Z`} fill={distant(C.panel, far)} />
      <Rect x={x + s * 0.05} y={y - s * 1.1} width={s * 0.26} height={s * 0.34} rx={s * 0.03} fill={distant(C.white, far)} />
      <Circle cx={x + s * 0.3} cy={y - s * 1.42} r={Math.max(1, s * 0.09)} fill={distant(tone, far * 0.5)} />
      {lampsLit() ? <Circle cx={x + s * 0.3} cy={y - s * 1.42} r={s * 0.3} fill={tone} opacity={0.22} /> : null}
      {R.snow ? <Rect x={x + s * 0.03} y={y - s * 1.15} width={s * 0.3} height={s * 0.07} rx={s * 0.03} fill={R.snow} /> : null}
    </G>
  );
}

/**
 * Backdrop: a ridge with a radio mast and dishes, a row of server halls, then the yard coming
 * towards the viewer with a cable run down the middle, sensor masts on one side and trees on
 * the other, a big dish and a rack of solar panels.
 */
export const DataBackdrop = memo(function DataBackdrop({ width, ground }: { width: number; ground: number }) {
  const { field, horizon } = sceneGeometry(width, ground);
  const k = Math.min(1.5, Math.max(0.8, width / 390));
  const art = useMemo(() => {
    const bottom = field + 8;
    const N = 7;
    const start = horizon + ground * 0.085;
    const level = (i: number) => start + (bottom - start) * Math.pow(i / N, 1.6);
    const V = { x: width * 0.5, y: horizon - ground * 0.05 };
    const xAt = (at: number, y: number) => V.x + (at - V.x) * ((y - V.y) / (bottom - V.y));
    const courses = Array.from({ length: N + 1 }, (_, i) => level(i));
    const slabs = Array.from({ length: N }, (_, i) => ({ y: courses[i], h: courses[i + 1] - courses[i], far: 1 - i / N }));
    const rand = seeded(131);
    const halls: { x: number; w: number; h: number }[] = [];
    let x = -10;
    while (x < width + 10) {
      const w = (58 + rand() * 34) * k;
      halls.push({ x, w, h: ground * (0.07 + rand() * 0.035) });
      x += w + (3 + rand() * 9) * k;
    }
    return { level, courses, slabs, halls, xAt, bottom };
  }, [width, ground, field, horizon, k]);

  const yard = art.courses[0];
  const ridge = horizon + 2;
  const mastX = width * 0.82;
  const mastH = ground * 0.19;
  const dishY = art.level(2.3);
  const dishS = Math.min(width * 0.17, 84);
  const solarY = art.level(3.8);
  const solarX = width * 0.7;
  const tones = [C.aurora, C.cyan, C.amber, C.violet];

  return (
    <Svg width={width} height={field + 8} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Path d={ridgePath(width, ridge - ground * 0.035, ground * 0.03, 0.6, yard + 2)} fill={R.ridgeFar} />
      {/* The radio mast and two small dishes stand on the far ridge. */}
      <G opacity={0.9}>
        <Path d={`M${mastX - 5 * k},${ridge - ground * 0.02} L${mastX},${ridge - mastH} L${mastX + 5 * k},${ridge - ground * 0.02}`} stroke={distant(C.steel, 0.55)} strokeWidth={1.2} fill="none" />
        {[0.2, 0.4, 0.6, 0.8].map((f) => (
          <Path key={f} d={`M${mastX - 5 * k * (1 - f)},${ridge - mastH * f} h${10 * k * (1 - f)}`} stroke={distant(C.steel, 0.55)} strokeWidth={0.9} />
        ))}
        <Circle cx={mastX} cy={ridge - mastH - 1.6} r={1.8 * k} fill={C.red} />
        {lampsLit() ? <Circle cx={mastX} cy={ridge - mastH - 1.6} r={7 * k} fill={C.red} opacity={0.25} /> : null}
        <Dish x={width * 0.1} y={ridge - ground * 0.035} s={15 * k} far={0.6} />
        <Dish x={width * 0.17} y={ridge - ground * 0.03} s={11 * k} far={0.65} tilt={-20} />
        <Dish x={width * 0.58} y={ridge - ground * 0.03} s={12 * k} far={0.65} tilt={28} />
      </G>
      <Path d={ridgePath(width, ridge + ground * 0.012, ground * 0.018, 2.4, yard + 2)} fill={R.ridgeNear} />
      {art.halls.map((b, i) => (
        <Hall key={i} x={b.x} base={yard} w={b.w} h={b.h} far={0.36} seed={i} />
      ))}
      {/* The yard: bands of pale concrete, with a cable run down the middle. */}
      {art.slabs.map((s, i) => {
        const paint = distant(i % 2 ? C.concrete : C.concreteDark, s.far);
        return <Rect key={i} x={0} y={s.y} width={width} height={s.h + 0.6} fill={R.snow ? mix(paint, R.snow, 0.5) : paint} />;
      })}
      <Path
        d={`M${art.xAt(width * 0.4, yard)},${yard} L${art.xAt(width * 0.4, art.bottom)},${art.bottom} L${art.xAt(width * 0.6, art.bottom)},${art.bottom} L${art.xAt(width * 0.6, yard)},${yard} Z`}
        fill={distant(C.slate, 0.35)}
        opacity={R.snow ? 0.3 : 0.5}
      />
      {[1, 2, 3, 4, 5, 6].map((i) => {
        const y = art.level(i);
        return <Path key={i} d={`M${art.xAt(width * 0.4, y)},${y} H${art.xAt(width * 0.6, y)}`} stroke={distant(C.aurora, 0.3)} strokeWidth={1 + i * 0.25} opacity={0.75} />;
      })}
      <Ellipse cx={width * 0.5} cy={art.level(5)} rx={width * 0.42} ry={(field - yard) * 0.2} fill={R.warmth} opacity={Number(R.warmthStrength) * 1.2} />
      {/* The big dish, across the yard. */}
      <Contact x={width * 0.25 + 4} y={dishY + 1} rx={dishS * 0.42} strength={0.22} />
      <Dish x={width * 0.25} y={dishY} s={dishS} far={0.16} />
      {/* Sensor masts down the left, trees down the right. */}
      {[1, 2, 3, 4, 5].map((i) => {
        const y = art.level(i + 0.4);
        const far = Math.max(0, 0.5 - i * 0.1);
        return (
          <G key={i}>
            {i !== 2 ? <Sensor x={art.xAt(width * 0.02, y)} y={y} s={(5 + i * 3.4) * k} far={far} tone={tones[i % tones.length]} /> : null}
            <Tree x={art.xAt(width * 1.08, y)} y={y} s={(3.6 + i * 2.1) * k} far={i < 3} seed={i + 21} />
          </G>
        );
      })}
      {/* A rack of solar panels facing the sun. */}
      <G>
        <Contact x={solarX + 26 * k} y={solarY + 1} rx={34 * k} strength={0.22} />
        {[0, 1, 2].map((i) => {
          const px = solarX + i * 18 * k;
          return (
            <G key={i}>
              <Path d={`M${px + 4 * k},${solarY} v${-9 * k} M${px + 13 * k},${solarY} v${-15 * k}`} stroke={distant(C.steel, 0.12)} strokeWidth={1.3 * k} />
              <Path d={`M${px},${solarY - 7 * k} L${px + 15 * k},${solarY - 19 * k} L${px + 17 * k},${solarY - 10 * k} L${px + 2 * k},${solarY + 1 * k} Z`} fill={distant(C.panel, 0.1)} />
              <Path d={`M${px + 5 * k},${solarY - 11 * k} l${2 * k},${8.4 * k} M${px + 10 * k},${solarY - 15 * k} l${2 * k},${8.4 * k} M${px + 1 * k},${solarY - 3 * k} l${15 * k},${-12 * k}`} stroke={distant(C.cyan, 0.2)} strokeWidth={0.6} opacity={0.7} />
              {R.snow ? <Path d={`M${px},${solarY - 7 * k} L${px + 15 * k},${solarY - 19 * k} l${0.5 * k},${2.4 * k} L${px + 0.5 * k},${solarY - 4.6 * k} Z`} fill={R.snow} /> : null}
            </G>
          );
        })}
      </G>
      <DistanceHaze width={width} top={horizon - 30} height={(field - horizon) * 0.4 + 30} />
    </Svg>
  );
});

/** A weather station on a tripod: spinning cups, a vane, a logger box and a small panel. */
function WeatherStation({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Ellipse cx={2} cy={1} rx={19} ry={3.2} fill={R.shadow} opacity={0.3} />
      <Path d="M-11,0 L0,-24 M11,0 L0,-24 M0,0 V-24" stroke={C.steel} strokeWidth={1.8} strokeLinecap="round" />
      <Rect x={-1.3} y={-52} width={2.6} height={30} fill={C.steel} />
      {/* Cups. */}
      <Path d="M-12,-52 H12" stroke={C.ink} strokeWidth={1.2} />
      <Path d="M-16,-55 a4,4 0 0 0 8,0 Z" fill={C.white} />
      <Path d="M8,-55 a4,4 0 0 0 8,0 Z" fill={C.white} />
      <Circle cx={0} cy={-53} r={2.2} fill={C.aurora} />
      {/* Vane. */}
      <Path d="M-1,-44 H13 M13,-44 l5,-3.4 v6.8 Z" stroke={C.ink} strokeWidth={1.1} fill={C.red} strokeLinejoin="round" />
      {/* Panel and logger. */}
      <Path d="M-17,-33 L-3,-40 L-3,-30 L-17,-23 Z" fill={C.panel} />
      <Path d="M-12.4,-35.4 v10 M-7.6,-37.8 v10 M-17,-28 L-3,-35" stroke={C.cyan} strokeWidth={0.6} opacity={0.75} />
      <Rect x={2} y={-36} width={11} height={14} rx={1.4} fill={C.white} />
      <Rect x={2} y={-36} width={11} height={14} rx={1.4} fill="#000000" opacity={0.06} />
      <Rect x={4} y={-33.6} width={7} height={4.4} rx={0.6} fill={C.slateDark} />
      <Path d="M4.8,-30.4 l1.6,-1.6 l1.4,1 l1.8,-2" stroke={C.aurora} strokeWidth={0.7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={5.4} cy={-25.4} r={1} fill={C.aurora} />
      <Circle cx={9} cy={-25.4} r={1} fill={C.amber} />
      {lampsLit() ? <Circle cx={0} cy={-53} r={8} fill={C.aurora} opacity={0.25} /> : null}
      {R.snow ? <Path d="M-17,-33 L-3,-40 l0,2 L-17,-31 Z M2,-37.4 h11 v1.8 h-11 Z" fill={R.snow} /> : null}
    </G>
  );
}

/** A cable reel on its side with a flight case of drives beside it. */
function ReelAndCase({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Ellipse cx={4} cy={1} rx={29} ry={3.6} fill={R.shadow} opacity={0.32} />
      {/* The reel. */}
      <Circle cx={-9} cy={-15} r={15} fill="#B98A56" />
      <Circle cx={-9} cy={-15} r={15} fill="none" stroke="#8A6238" strokeWidth={1.4} />
      <Circle cx={-9} cy={-15} r={10.4} fill={C.ink} />
      <G stroke={C.slate} strokeWidth={0.8} fill="none">
        <Circle cx={-9} cy={-15} r={8.4} />
        <Circle cx={-9} cy={-15} r={6.2} />
      </G>
      <Circle cx={-9} cy={-15} r={4} fill="#B98A56" />
      <Circle cx={-9} cy={-15} r={1.4} fill="#6B4528" />
      <Path d="M0,-9 q7,5 12,9" stroke={C.ink} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Rect x={11} y={-1.6} width={3.4} height={2.4} rx={0.6} fill={C.amber} />
      {/* The case: ribbed, two catches, a row of lights. */}
      <Rect x={12} y={-20} width={24} height={20} rx={2} fill={C.slate} />
      <Rect x={12} y={-20} width={24} height={6} rx={2} fill={C.slateDark} />
      <Path d="M12,-14 h24" stroke={C.steel} strokeWidth={1} />
      <Rect x={16} y={-16} width={3.4} height={4} rx={0.6} fill={C.cloud} />
      <Rect x={28.6} y={-16} width={3.4} height={4} rx={0.6} fill={C.cloud} />
      <Path d="M20.6,-20 q3.4,-4.6 6.8,0" stroke={C.steel} strokeWidth={1.4} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <Circle key={i} cx={17 + i * 4.6} cy={-6.4} r={1.2} fill={[C.aurora, C.aurora, C.amber, C.cyan][i]} />
      ))}
      <Rect x={30} y={-20} width={6} height={20} rx={2} fill="#000000" opacity={0.12} />
      {R.snow ? <Rect x={12} y={-21.6} width={24} height={2.6} rx={1.3} fill={R.snow} /> : null}
    </G>
  );
}

/** The lab: dark cladding, a green sign, racks of lights behind the glass and a dish on the roof. */
function Lab({ x, base, w }: { x: number; base: number; w: number }) {
  const u = w / 100;
  const h = w * 1.16;
  const top = base - h;
  const fascia = top + h * 0.16;
  const winTop = fascia + 14 * u;
  const sill = base - 20 * u;
  const lit = lampsLit();
  const lights = [C.aurora, C.cyan, C.aurora, C.amber, C.aurora, C.violet];
  return (
    <G>
      <Defs>
        <LinearGradient id="nd-wall" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#465672" />
          <Stop offset="1" stopColor={C.slateDark} />
        </LinearGradient>
        <LinearGradient id="nd-fascia" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={C.aurora} />
          <Stop offset="0.6" stopColor="#35C9B4" />
          <Stop offset="1" stopColor={C.cyan} />
        </LinearGradient>
        <LinearGradient id="nd-glass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={lit ? '#2A3550' : '#1E2940'} />
          <Stop offset="1" stopColor={lit ? '#1E2940' : '#141C2E'} />
        </LinearGradient>
      </Defs>
      <Contact x={x + w * 0.55} y={base + 1} rx={w * 0.72} ry={w * 0.06} strength={0.35} />

      {/* Walls in ribbed cladding and a flat roof. A dish and an aerial stand on it. */}
      <Rect x={x + 3 * u} y={top + 8 * u} width={94 * u} height={base - top - 8 * u} fill="url(#nd-wall)" />
      <G stroke="#000000" strokeWidth={0.5 * u} opacity={0.14}>
        {Array.from({ length: 15 }, (_, i) => (
          <Path key={i} d={`M${x + (6 + i * 6.2) * u},${top + 8 * u} V${base}`} />
        ))}
      </G>
      <Rect x={x + 1 * u} y={top + 5 * u} width={98 * u} height={4.4 * u} rx={1 * u} fill={C.cloud} />
      {R.snow ? <Rect x={x + 1 * u} y={top + 2.6 * u} width={98 * u} height={3.6 * u} rx={1.8 * u} fill={R.snow} /> : null}
      <Dish x={x + 74 * u} y={top + 5 * u} s={30 * u} tilt={30} />
      <Path d={`M${x + 20 * u},${top + 5 * u} v${-22 * u} M${x + 15 * u},${top - 9 * u} h${10 * u} M${x + 17 * u},${top - 14 * u} h${6 * u}`} stroke={C.steel} strokeWidth={1.2 * u} strokeLinecap="round" />
      <Circle cx={x + 20 * u} cy={top - 18 * u} r={1.8 * u} fill={C.aurora} />
      {lit ? <Circle cx={x + 20 * u} cy={top - 18 * u} r={8 * u} fill={C.aurora} opacity={0.28} /> : null}

      {/* The name, dark on a band of northern light. */}
      <Rect x={x + 1 * u} y={fascia} width={98 * u} height={13 * u} rx={1.4 * u} fill="url(#nd-fascia)" />
      <SvgText x={x + 50 * u} y={fascia + 9.6 * u} fontSize={8 * u} fontWeight="900" fill={C.slateDark} textAnchor="middle" letterSpacing={0.9 * u}>
        NORTHLIGHT
      </SvgText>

      {/* The glass front: two racks of blinking lights and a screen with a rising line. */}
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill="url(#nd-glass)" />
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill={R.house || '#BFE9FF'} opacity={lit ? 0.3 : 0.08} />
      {[0, 1].map((rack) => {
        const rx = x + (11 + rack * 13) * u;
        return (
          <G key={rack}>
            <Rect x={rx} y={winTop + 5 * u} width={10.6 * u} height={sill - winTop - 5 * u} rx={0.8 * u} fill={C.ink} />
            {Array.from({ length: 7 }, (_, r) => {
              const ry = winTop + (8 + r * 5.2) * u;
              if (ry + 3 * u > sill) return null;
              return (
                <G key={r}>
                  <Rect x={rx + 1.2 * u} y={ry} width={8.2 * u} height={3.4 * u} rx={0.4 * u} fill="#2C3648" />
                  <Circle cx={rx + 2.8 * u} cy={ry + 1.7 * u} r={0.8 * u} fill={lights[(r + rack * 2) % lights.length]} />
                  <Circle cx={rx + 5 * u} cy={ry + 1.7 * u} r={0.8 * u} fill={lights[(r * 3 + rack) % lights.length]} opacity={0.85} />
                  <Rect x={rx + 6.4 * u} y={ry + 1.2 * u} width={2.2 * u} height={1 * u} fill={C.steel} />
                </G>
              );
            })}
          </G>
        );
      })}
      <Rect x={x + 39 * u} y={winTop + 6 * u} width={23 * u} height={17 * u} rx={1.2 * u} fill={C.ink} />
      <Rect x={x + 40.2 * u} y={winTop + 7.2 * u} width={20.6 * u} height={14.6 * u} rx={0.6 * u} fill={lit ? '#12203A' : '#16263F'} />
      <Path d={`M${x + 42 * u},${winTop + 19 * u} l${4 * u},${-3 * u} l${3.4 * u},${1.6 * u} l${4 * u},${-5 * u} l${3 * u},${2 * u} l${3 * u},${-4.6 * u}`} stroke={C.aurora} strokeWidth={1.3 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => (
        <Rect key={i} x={x + (42 + i * 3) * u} y={winTop + (11.4 - (i % 2) * 1.6) * u} width={1.8 * u} height={(2 + (i % 2) * 1.6) * u} fill={C.cyan} opacity={0.8} />
      ))}
      <Path d={`M${x + 50.5 * u},${winTop + 23 * u} v${4 * u} M${x + 45 * u},${winTop + 27 * u} h${11 * u}`} stroke={C.ink} strokeWidth={1.6 * u} strokeLinecap="round" />
      <Path d={`M${x + 7 * u},${winTop + 2 * u} L${x + 22 * u},${winTop} L${x + 7 * u},${winTop} Z`} fill="#FFFFFF" opacity={0.12} />
      <Path d={`M${x + 36 * u},${winTop} V${sill}`} stroke={C.cloud} strokeWidth={1.2 * u} />
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill="none" stroke={C.cloud} strokeWidth={1.8 * u} />
      <Rect x={x + 5 * u} y={sill} width={62 * u} height={2.6 * u} rx={0.6 * u} fill={C.cloud} />

      {/* The door: pale, with a tall slot of glass and a key pad. */}
      <Rect x={x + 71 * u} y={winTop} width={22 * u} height={base - winTop} fill={C.white} />
      <Rect x={x + 71 * u} y={winTop} width={22 * u} height={base - winTop} fill="url(#nd-sheen)" />
      <Rect x={x + 75 * u} y={winTop + 5 * u} width={6 * u} height={24 * u} rx={1 * u} fill={glass('#8FB6CE')} />
      <Rect x={x + 87 * u} y={winTop + 24 * u} width={1.8 * u} height={8 * u} rx={0.9 * u} fill={C.steel} />
      <Rect x={x + 94.4 * u} y={winTop + 18 * u} width={3.6 * u} height={6 * u} rx={0.6 * u} fill={C.ink} />
      <Circle cx={x + 96.2 * u} cy={winTop + 19.6 * u} r={0.8 * u} fill={C.aurora} />
      <Rect x={x + 69 * u} y={base - 2.6 * u} width={26 * u} height={2.6 * u} fill={C.concrete} />

      {/* Under the window: a cooling unit with its fan, and a planter. */}
      <Rect x={x + 8 * u} y={base - 15 * u} width={24 * u} height={15 * u} rx={1 * u} fill={C.cloud} />
      <Rect x={x + 8 * u} y={base - 15 * u} width={24 * u} height={2 * u} rx={1 * u} fill="#FFFFFF" opacity={0.6} />
      <Circle cx={x + 16 * u} cy={base - 7 * u} r={5.4 * u} fill={C.slate} />
      <Path d={`M${x + 16 * u},${base - 12 * u} v${10 * u} M${x + 11 * u},${base - 7 * u} h${10 * u} M${x + 12.4 * u},${base - 10.6 * u} l${7.2 * u},${7.2 * u} M${x + 19.6 * u},${base - 10.6 * u} l${-7.2 * u},${7.2 * u}`} stroke={C.steel} strokeWidth={0.8 * u} />
      <Circle cx={x + 16 * u} cy={base - 7 * u} r={1.4 * u} fill={C.cloud} />
      <Path d={`M${x + 24 * u},${base - 11 * u} h${6 * u} M${x + 24 * u},${base - 8.4 * u} h${6 * u} M${x + 24 * u},${base - 5.8 * u} h${6 * u}`} stroke={C.steel} strokeWidth={0.9 * u} />
      {R.snow ? <Rect x={x + 8 * u} y={base - 16.6 * u} width={24 * u} height={2.6 * u} rx={1.3 * u} fill={R.snow} /> : null}
      <Rect x={x + 40 * u} y={base - 8 * u} width={24 * u} height={8 * u} rx={1 * u} fill={C.slateDark} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Ellipse key={i} cx={x + (43.4 + i * 4.4) * u} cy={base - (10.6 + (i % 2) * 2.2) * u} rx={3.4 * u} ry={3.8 * u} fill={i % 2 ? R.grassLight : R.grass} />
      ))}
    </G>
  );
}

/**
 * Foreground: a bank of solar panels where the farm has its fence, the home lawn, the lab, a
 * framing tree, a weather station and a cable reel with a case of drives, then the grass edge.
 */
export const DataForeground = memo(function DataForeground({ width, ground, lip }: { width: number; ground: number; lip: number }) {
  const { field, fenceTop } = sceneGeometry(width, ground);
  const labW = Math.min(width * 0.34, 190);
  const prop = Math.min(width * 0.13, 70);
  const top = fenceTop + 4;
  const bankH = field + 4 - top;
  const panels = useMemo(() => {
    const count = Math.max(6, Math.round(width / 46));
    const gap = 5;
    const w = (width + gap) / count - gap;
    return Array.from({ length: count }, (_, i) => ({ x: i * (w + gap), w }));
  }, [width]);
  const panelH = bankH * 0.78;

  return (
    <Svg width={width} height={ground + lip} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Defs>
        <LinearGradient id="nd-panel" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#35609F" />
          <Stop offset="0.55" stopColor={C.panel} />
          <Stop offset="1" stopColor={C.panelDark} />
        </LinearGradient>
        <LinearGradient id="nd-sheen" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <Stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.14} />
        </LinearGradient>
      </Defs>
      <Tree x={width * 0.93} y={field + 4} s={Math.min(width * 0.09, 50)} seed={8} />

      {/* The bank of panels: each a dark blue sheet in a pale frame, on short legs. */}
      <G>
        <Rect x={0} y={top + panelH - 2} width={width} height={bankH - panelH + 2} fill={R.shadow} opacity={0.14} />
        {panels.map((p, i) => (
          <G key={i}>
            <Path d={`M${p.x + p.w * 0.2},${top + panelH} V${top + bankH} M${p.x + p.w * 0.8},${top + panelH} V${top + bankH}`} stroke={C.steel} strokeWidth={2} />
            <Rect x={p.x} y={top} width={p.w} height={panelH} rx={1.4} fill={C.cloud} />
            <Rect x={p.x + 1.4} y={top + 1.4} width={p.w - 2.8} height={panelH - 2.8} rx={0.8} fill="url(#nd-panel)" />
            <G stroke={C.cyan} strokeWidth={0.5} opacity={0.5}>
              {[1, 2, 3].map((c) => (
                <Path key={`c${c}`} d={`M${p.x + (p.w * c) / 4},${top + 1.4} V${top + panelH - 1.4}`} />
              ))}
              {[1, 2].map((r) => (
                <Path key={`r${r}`} d={`M${p.x + 1.4},${top + (panelH * r) / 3} H${p.x + p.w - 1.4}`} />
              ))}
            </G>
            <Path d={`M${p.x + 1.4},${top + panelH * 0.5} L${p.x + p.w * 0.5},${top + 1.4} H${p.x + 1.4} Z`} fill="#FFFFFF" opacity={0.08} />
            {R.snow ? <Rect x={p.x - 0.6} y={top - 2.4} width={p.w + 1.2} height={3.4} rx={1.7} fill={R.snow} /> : null}
          </G>
        ))}
        <Rect x={0} y={top} width={width} height={bankH} fill={R.shadow} opacity={0.08} />
      </G>
      <HomeLawn width={width} ground={ground} />
      {/* A concrete apron in front of the lab door. */}
      <Ellipse cx={width * 0.2} cy={ground - ground * 0.03} rx={width * 0.3} ry={(ground - field) * 0.2} fill={C.concrete} opacity={0.55} />
      <Ellipse cx={width * 0.15} cy={field + 16} rx={width * 0.22} ry={8} fill={R.shadow} opacity={0.16} />

      <Lab x={width * 0.04} base={ground - ground * 0.035} w={labW} />
      <WeatherStation x={width * 0.71} y={ground - ground * 0.06} s={prop * 0.86} />
      <ReelAndCase x={width * 0.87} y={ground - ground * 0.03} s={prop * 0.8} />

      <GrassLip width={width} ground={ground} />
    </Svg>
  );
});

/**
 * The lab's mannequin, in the scarecrow's 100 x 130 box so the birds' perches and the hat line
 * up: a white lab coat over a green jumper, a pass on its pocket, a tablet with a chart hung
 * from one hand and a coil of cable from the other.
 */
export function DataFigureBody() {
  return (
    <G>
      <Defs>
        <LinearGradient id="nd-coat" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#CFD6DE" />
        </LinearGradient>
        <LinearGradient id="nd-head" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E3CDA0" />
          <Stop offset="1" stopColor={R.burlapDark} />
        </LinearGradient>
      </Defs>
      <Rect x={48} y={38} width={4.5} height={92} fill="url(#rf-wood)" />
      <Rect x={12} y={45} width={76} height={3.6} fill="url(#rf-wood-v)" />
      {/* Coat sleeves with turned cuffs. */}
      <Path d="M30,43 C22,43 16,44 11,46 L11,57 C18,56 23,56 31,57 Z" fill="url(#nd-coat)" />
      <Path d="M70,43 C78,43 84,44 89,46 L89,57 C82,56 77,56 69,57 Z" fill="url(#nd-coat)" />
      <Rect x={8} y={45.6} width={4.4} height={12} rx={1.4} fill={C.auroraDark} />
      <Rect x={87.6} y={45.6} width={4.4} height={12} rx={1.4} fill={C.auroraDark} />
      {/* A tablet with a chart on it, hung from one cuff. */}
      <Path d="M10,57.6 v4" stroke="#6B4528" strokeWidth={0.8} />
      <Rect x={2} y={61.4} width={16} height={12.4} rx={1.6} fill={C.ink} />
      <Rect x={3.4} y={62.8} width={13.2} height={9.6} rx={0.6} fill="#16263F" />
      <Rect x={5} y={68.4} width={1.8} height={3} fill={C.cyan} />
      <Rect x={7.8} y={66.6} width={1.8} height={4.8} fill={C.cyan} />
      <Rect x={10.6} y={67.6} width={1.8} height={3.8} fill={C.cyan} />
      <Rect x={13.4} y={64.6} width={1.8} height={6.8} fill={C.aurora} />
      {/* A coil of cable hung from the other. */}
      <Path d="M90,57.6 v4" stroke="#6B4528" strokeWidth={0.8} />
      <Ellipse cx={90} cy={69} rx={6.4} ry={7.6} fill="none" stroke={C.ink} strokeWidth={2.4} />
      <Ellipse cx={90} cy={69} rx={4.4} ry={5.6} fill="none" stroke={C.slate} strokeWidth={1.2} />
      <Rect x={87.6} y={61} width={4.8} height={2.6} rx={0.8} fill={C.amber} />
      <Path d="M94,75 q3,3 1.6,6" stroke={C.ink} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <Rect x={94.2} y={80.4} width={2.8} height={3.6} rx={0.6} fill={C.amber} />
      {/* The coat, open over a green jumper. */}
      <Path d="M35,43 C42,40.6 58,40.6 65,43 L68,98 C60,101.4 40,101.4 32,98 Z" fill="url(#nd-coat)" />
      <Path d="M44,42 L50,60 L56,42 C53,41 47,41 44,42 Z" fill={C.auroraDark} />
      <Path d="M44,42 L50,60 L50,100" stroke="#B9C2CC" strokeWidth={0.9} fill="none" />
      <Path d="M44,42 L41,50 L46.6,52 Z M56,42 L59,50 L53.4,52 Z" fill="#E7ECF1" stroke="#B9C2CC" strokeWidth={0.5} />
      <Circle cx={52.2} cy={68} r={0.9} fill="#9AA5B1" />
      <Circle cx={52.2} cy={78} r={0.9} fill="#9AA5B1" />
      <Circle cx={52.2} cy={88} r={0.9} fill="#9AA5B1" />
      {/* Pocket with pens and a pass. */}
      <Path d="M55,62 h8.4 v8 h-8.4 Z" fill="none" stroke="#B9C2CC" strokeWidth={0.7} />
      <Rect x={56.2} y={58.6} width={1.3} height={4.4} rx={0.6} fill={C.cyan} />
      <Rect x={58.4} y={58.2} width={1.3} height={4.8} rx={0.6} fill={C.red} />
      <Rect x={36.6} y={62} width={8.4} height={10.4} rx={1} fill={C.white} stroke="#B9C2CC" strokeWidth={0.5} />
      <Rect x={36.6} y={62} width={8.4} height={2.8} rx={1} fill={C.aurora} />
      <Circle cx={40.8} cy={67.6} r={1.5} fill={C.slate} />
      <Path d="M38.4,70.6 h4.8" stroke={C.slate} strokeWidth={0.7} />
      <Path d="M36,82 h8 v7 h-8 Z M56,82 h8 v7 h-8 Z" fill="none" stroke="#B9C2CC" strokeWidth={0.7} />
      {/* Trousers and trainers below the coat. */}
      <Path d="M38,98 L37,113 L48,113 L50,102 L52,113 L63,113 L62,98 C55,100.6 45,100.6 38,98 Z" fill={C.slate} />
      <Path d="M34,113 h15 v4.4 h-17 q0,-3.4 2,-4.4 Z M51,113 h15 q2,1 2,4.4 h-17 Z" fill={C.white} />
      <Path d="M32,116.2 h17 M51,116.2 h17" stroke={C.aurora} strokeWidth={1.2} />
      {/* Sack head, round glasses and a stitched smile. */}
      <Ellipse cx={50} cy={29} rx={11} ry={12} fill="url(#nd-head)" />
      <Circle cx={45.6} cy={28.4} r={1.2} fill="#4A3726" />
      <Circle cx={54.4} cy={28.4} r={1.2} fill="#4A3726" />
      <Circle cx={45.6} cy={28.4} r={3.4} fill="#FFFFFF" fillOpacity={0.18} stroke={C.ink} strokeWidth={0.9} />
      <Circle cx={54.4} cy={28.4} r={3.4} fill="#FFFFFF" fillOpacity={0.18} stroke={C.ink} strokeWidth={0.9} />
      <Path d="M49,28.2 h2 M42.2,27.8 l-2.6,-1 M57.8,27.8 l2.6,-1" stroke={C.ink} strokeWidth={0.9} strokeLinecap="round" />
      <Path d="M45.4,34.2 Q50,37.4 54.6,34.2" stroke="#4A3726" strokeWidth={1} fill="none" strokeLinecap="round" />
      <Path d="M46.6,35.2 v1.2 M50,35.9 v1.2 M53.4,35.2 v1.2" stroke="#4A3726" strokeWidth={0.6} />
    </G>
  );
}

/** A knitted beanie with a turned-up band and a bobble, in the hat's 46 x 26 box. */
export function DataFigureHat() {
  return (
    <G>
      <Defs>
        <LinearGradient id="nd-knit" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#56E6A9" />
          <Stop offset="1" stopColor={C.auroraDark} />
        </LinearGradient>
      </Defs>
      <Circle cx={23} cy={4.4} r={3.6} fill={C.white} />
      <Circle cx={22} cy={3.6} r={1.4} fill="#FFFFFF" />
      <Path d="M9,19 Q8,6 23,6 Q38,6 37,19 Z" fill="url(#nd-knit)" />
      <Path d="M10.4,13.4 q3.2,-2.4 6.3,0 t6.3,0 t6.3,0 t6.3,0" stroke={C.slateDark} strokeWidth={1.3} fill="none" />
      <Path d="M12.6,9.6 q2.6,-2 5.2,0 t5.2,0 t5.2,0 t5.2,0" stroke={C.cyan} strokeWidth={1} fill="none" opacity={0.9} />
      <Rect x={7.4} y={17.6} width={31.2} height={6.4} rx={2.6} fill={C.slate} />
      <G stroke={C.slateDark} strokeWidth={0.8}>
        {[11, 15, 19, 23, 27, 31, 35].map((x) => (
          <Path key={x} d={`M${x},18.4 v4.8`} />
        ))}
      </G>
      <Rect x={7.4} y={17.6} width={31.2} height={1.6} rx={0.8} fill="#FFFFFF" opacity={0.14} />
    </G>
  );
}
