/**
 * Ledger Lane: a small accounting practice on an old high street. Behind the railings the
 * town square is paved and lamp-lit, with a columned bank, a clock tower and a terrace of
 * shopfronts; the practice keeps its ledgers in the window, and a tailor's dummy in a
 * waistcoat and bowler hat minds the door.
 */
import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { seeded } from '../geometry';
import { PaintDefs, R, Tree } from '../refined/paint';

import { Contact, distant, DistanceHaze, glass, GrassLip, HomeLawn, lampsLit, mix, sceneGeometry, skylinePath } from './kit';

const C = {
  stone: '#DDD3BF',
  stoneShade: '#BFB39C',
  paving: '#CFC5B4',
  pavingDark: '#B3A996',
  brick: '#A85B45',
  brickDark: '#8A4534',
  slate: '#5E6672',
  green: '#2F5D4C',
  greenLight: '#3F7A63',
  brass: '#D9B45A',
  brassDark: '#A9822E',
  ink: '#2B2A30',
  iron: '#33373D',
  ledgers: ['#7A2E2E', '#2F4F6F', '#3E6B4F', '#8A6A2A', '#5A3E6B', '#2E2E36'],
};

/** A shopfront in the terrace: painted render, a slate roof, sash windows and a shop window. */
function Shopfront({ x, base, w, h, tone, far }: { x: number; base: number; w: number; h: number; tone: string; far: number }) {
  const wall = distant(tone, far);
  const roofH = h * 0.2;
  const win = glass(distant('#8FAFC4', far));
  return (
    <G>
      <Rect x={x} y={base - h} width={w} height={h} fill={wall} />
      <Rect x={x + w * 0.78} y={base - h} width={w * 0.22} height={h} fill="#000000" opacity={0.07} />
      <Path d={`M${x - 1},${base - h} L${x + w * 0.5},${base - h - roofH} L${x + w + 1},${base - h} Z`} fill={distant(C.slate, far)} />
      {R.snow ? <Path d={`M${x - 1},${base - h} L${x + w * 0.5},${base - h - roofH} L${x + w * 0.62},${base - h - roofH * 0.76} L${x + w * 0.2},${base - h} Z`} fill={R.snow} opacity={0.9} /> : null}
      <Rect x={x + w * 0.66} y={base - h - roofH * 0.95} width={w * 0.12} height={roofH * 0.7} fill={distant(C.brickDark, far)} />
      {[0.16, 0.56].map((f) => (
        <Rect key={f} x={x + w * f} y={base - h * 0.86} width={w * 0.28} height={h * 0.26} fill={win} />
      ))}
      <Rect x={x + w * 0.1} y={base - h * 0.44} width={w * 0.8} height={h * 0.44} fill={distant(mix(tone, '#3A3A42', 0.55), far)} />
      <Rect x={x + w * 0.16} y={base - h * 0.38} width={w * 0.42} height={h * 0.28} fill={win} />
      <Rect x={x + w * 0.66} y={base - h * 0.38} width={w * 0.18} height={h * 0.38} fill={distant('#6B4A32', far)} />
      <Rect x={x + w * 0.06} y={base - h * 0.5} width={w * 0.88} height={h * 0.07} fill={distant(mix(tone, '#FFFFFF', 0.4), far)} />
    </G>
  );
}

/** The bank: steps, four columns, a pediment and a brass door. */
function Bank({ x, base, w, h, far }: { x: number; base: number; w: number; h: number; far: number }) {
  const stone = distant(C.stone, far);
  const shade = distant(C.stoneShade, far);
  const cols = 4;
  const colW = w * 0.07;
  const top = base - h;
  const pedH = h * 0.22;
  return (
    <G>
      <Rect x={x + w * 0.06} y={top + pedH} width={w * 0.88} height={h - pedH} fill={shade} />
      <Rect x={x + w * 0.4} y={base - h * 0.42} width={w * 0.2} height={h * 0.36} fill={distant('#6E5222', far)} />
      <Rect x={x + w * 0.435} y={base - h * 0.38} width={w * 0.13} height={h * 0.14} fill={glass(distant('#C9A84E', far))} />
      {[0.14, 0.72].map((f) => (
        <Rect key={f} x={x + w * f} y={top + pedH + h * 0.14} width={w * 0.14} height={h * 0.26} fill={glass(distant('#8FAFC4', far))} />
      ))}
      {Array.from({ length: cols }, (_, i) => {
        const cx = x + w * 0.1 + (i * (w * 0.8 - colW)) / (cols - 1);
        return (
          <G key={i}>
            <Rect x={cx} y={top + pedH} width={colW} height={h - pedH - h * 0.06} fill={stone} />
            <Rect x={cx + colW * 0.62} y={top + pedH} width={colW * 0.38} height={h - pedH - h * 0.06} fill="#000000" opacity={0.1} />
            <Rect x={cx - colW * 0.2} y={top + pedH} width={colW * 1.4} height={h * 0.035} fill={stone} />
          </G>
        );
      })}
      <Path d={`M${x},${top + pedH} L${x + w / 2},${top} L${x + w},${top + pedH} Z`} fill={stone} />
      <Path d={`M${x + w * 0.14},${top + pedH - h * 0.03} L${x + w / 2},${top + h * 0.06} L${x + w * 0.86},${top + pedH - h * 0.03} Z`} fill={shade} />
      <Circle cx={x + w / 2} cy={top + pedH * 0.68} r={h * 0.045} fill={distant(C.brass, far)} />
      {R.snow ? <Path d={`M${x},${top + pedH} L${x + w / 2},${top} L${x + w * 0.6},${top + pedH * 0.2} L${x + w * 0.16},${top + pedH} Z`} fill={R.snow} opacity={0.9} /> : null}
      <Rect x={x - w * 0.03} y={base - h * 0.06} width={w * 1.06} height={h * 0.03} fill={stone} />
      <Rect x={x - w * 0.06} y={base - h * 0.03} width={w * 1.12} height={h * 0.03} fill={shade} />
    </G>
  );
}

/** The clock tower over the square. */
function ClockTower({ x, base, w, h, far }: { x: number; base: number; w: number; h: number; far: number }) {
  const wall = distant(C.brick, far);
  const top = base - h;
  return (
    <G>
      <Rect x={x} y={top + h * 0.2} width={w} height={h * 0.8} fill={wall} />
      <Rect x={x + w * 0.7} y={top + h * 0.2} width={w * 0.3} height={h * 0.8} fill="#000000" opacity={0.1} />
      <Rect x={x - w * 0.08} y={top + h * 0.2} width={w * 1.16} height={h * 0.03} fill={distant(C.stone, far)} />
      <Path d={`M${x - w * 0.06},${top + h * 0.2} L${x + w / 2},${top} L${x + w * 1.06},${top + h * 0.2} Z`} fill={distant(C.slate, far)} />
      {R.snow ? <Path d={`M${x - w * 0.06},${top + h * 0.2} L${x + w / 2},${top} L${x + w * 0.62},${top + h * 0.05} L${x + w * 0.2},${top + h * 0.2} Z`} fill={R.snow} opacity={0.9} /> : null}
      <Circle cx={x + w / 2} cy={top + h * 0.36} r={w * 0.36} fill={lampsLit() ? '#FFF1C4' : distant('#F6F1E2', far)} />
      <Circle cx={x + w / 2} cy={top + h * 0.36} r={w * 0.36} fill="none" stroke={distant(C.brassDark, far)} strokeWidth={w * 0.06} />
      <Path d={`M${x + w / 2},${top + h * 0.36} v${-w * 0.24} M${x + w / 2},${top + h * 0.36} l${w * 0.16},${w * 0.08}`} stroke={distant(C.ink, far)} strokeWidth={w * 0.05} strokeLinecap="round" />
      <Rect x={x + w * 0.34} y={top + h * 0.62} width={w * 0.32} height={h * 0.14} fill={glass(distant('#8FAFC4', far))} />
    </G>
  );
}

/** A street lamp, lit at night. */
function Lamp({ x, y, s, far }: { x: number; y: number; s: number; far: number }) {
  return (
    <G>
      <Rect x={x - 0.6 * s} y={y - 22 * s} width={1.2 * s} height={22 * s} fill={distant(C.iron, far)} />
      <Rect x={x - 1.6 * s} y={y - 1.6 * s} width={3.2 * s} height={1.6 * s} fill={distant(C.iron, far)} />
      <Path d={`M${x - 2.4 * s},${y - 22 * s} h${4.8 * s} l${-1 * s},${-4.4 * s} h${-2.8 * s} Z`} fill={lampsLit() ? '#FFE7A6' : distant('#F2ECD9', far)} />
      <Path d={`M${x - 3 * s},${y - 26.4 * s} h${6 * s} l${-3 * s},${-2.4 * s} Z`} fill={distant(C.iron, far)} />
      {lampsLit() ? <Circle cx={x} cy={y - 24 * s} r={9 * s} fill="#FFE7A6" opacity={0.28} /> : null}
    </G>
  );
}

/**
 * Backdrop: the town's roofs on the horizon, a terrace of shopfronts, the bank and the clock
 * tower, and the paved square coming towards the viewer between rows of trees and lamps.
 */
export const BooksBackdrop = memo(function BooksBackdrop({ width, ground }: { width: number; ground: number }) {
  const { field, horizon } = sceneGeometry(width, ground);
  const k = Math.min(1.5, Math.max(0.8, width / 390));
  const art = useMemo(() => {
    const bottom = field + 8;
    const N = 7;
    const level = (i: number) => horizon + ground * 0.085 + (bottom - horizon - ground * 0.085) * Math.pow(i / N, 1.6);
    const V = { x: width * 0.52, y: horizon - ground * 0.05 };
    const xAt = (at: number, y: number) => V.x + (at - V.x) * ((y - V.y) / (bottom - V.y));
    // Paving: courses across, joints fanning out from the vanishing point.
    const courses = Array.from({ length: N + 1 }, (_, i) => level(i));
    const joints: string[] = [];
    for (let j = -9; j <= 9; j++) {
      const at = width * 0.52 + j * width * 0.16;
      joints.push(`M${xAt(at, courses[0]).toFixed(1)},${courses[0].toFixed(1)} L${at.toFixed(1)},${bottom}`);
    }
    const slabs = Array.from({ length: N }, (_, i) => ({ y: courses[i], h: courses[i + 1] - courses[i], far: 1 - i / N }));
    const rand = seeded(63);
    const terrace: { x: number; w: number; h: number; tone: string }[] = [];
    const tones = ['#E6D9BE', '#D9B9A0', '#C9D3C2', '#E2CFA8', '#C8B8B0', '#D6C7D0', '#E8DCC8'];
    let x = -6;
    let n = 0;
    while (x < width + 6) {
      const w = (30 + rand() * 12) * k;
      terrace.push({ x, w, h: ground * (0.1 + rand() * 0.035), tone: tones[n % tones.length] });
      x += w;
      n++;
    }
    return { level, courses, joints, slabs, terrace, xAt, bottom };
  }, [width, ground, field, horizon, k]);

  const street = art.courses[0];
  const bankW = Math.min(width * 0.3, 150);
  const bankX = width * 0.06;
  const towerW = 22 * k;

  return (
    <Svg width={width} height={field + 8} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Path d={skylinePath(width, horizon + 2, ground * 0.06, 21, 15)} fill={R.ridgeFar} />
      <Path d={skylinePath(width, horizon + 2, ground * 0.035, 33, 10)} fill={R.ridgeNear} />
      {/* The terrace along the far side of the square, with the tower and the bank standing over it. */}
      <ClockTower x={width * 0.63} base={street} w={towerW} h={ground * 0.3} far={0.3} />
      {art.terrace.map((t, i) =>
        t.x + t.w > bankX - 4 && t.x < bankX + bankW + 4 ? null : <Shopfront key={i} x={t.x} base={street} w={t.w} h={t.h} tone={t.tone} far={0.32} />,
      )}
      <Bank x={bankX} base={street} w={bankW} h={ground * 0.2} far={0.16} />
      {/* The square: paving in courses, lighter where the light pools. */}
      {art.slabs.map((s, i) => (
        <Rect key={i} x={0} y={s.y} width={width} height={s.h + 0.6} fill={R.snow ? mix(distant(i % 2 ? C.paving : C.pavingDark, s.far), R.snow, 0.55) : distant(i % 2 ? C.paving : C.pavingDark, s.far)} />
      ))}
      <Path d={art.joints.join(' ')} stroke={distant('#8E8472', 0.4)} strokeWidth={0.7} opacity={0.5} />
      <Ellipse cx={width * 0.56} cy={art.level(4)} rx={width * 0.42} ry={(field - street) * 0.22} fill={R.warmth} opacity={Number(R.warmthStrength) * 1.2} />
      {/* Trees and lamps down both sides of the square. */}
      {[1, 2, 3, 4, 5].map((i) => {
        const y = art.level(i + 0.4);
        const s = (3.6 + i * 2.1) * k;
        return (
          <G key={i}>
            <Tree x={art.xAt(width * -0.05, y)} y={y} s={s} far={i < 3} seed={i} />
            <Tree x={art.xAt(width * 1.08, y)} y={y} s={s} far={i < 3} seed={i + 7} />
          </G>
        );
      })}
      {[2, 4].map((i) => {
        const y = art.level(i + 0.9);
        return (
          <G key={i}>
            <Lamp x={art.xAt(width * 0.2, y)} y={y} s={(0.5 + i * 0.2) * k} far={0.3 - i * 0.05} />
            <Lamp x={art.xAt(width * 0.84, y)} y={y} s={(0.5 + i * 0.2) * k} far={0.3 - i * 0.05} />
          </G>
        );
      })}
      {/* A fountain in the middle of the square. */}
      <G>
        <Ellipse cx={width * 0.6} cy={art.level(3.2)} rx={26 * k} ry={5.4 * k} fill={distant(C.stoneShade, 0.2)} />
        <Ellipse cx={width * 0.6} cy={art.level(3.2) - 2.2 * k} rx={24 * k} ry={4.6 * k} fill={distant('#8FBAD0', 0.15)} />
        <Rect x={width * 0.6 - 2 * k} y={art.level(3.2) - 14 * k} width={4 * k} height={12 * k} fill={distant(C.stone, 0.2)} />
        <Ellipse cx={width * 0.6} cy={art.level(3.2) - 14 * k} rx={9 * k} ry={2.2 * k} fill={distant(C.stone, 0.15)} />
        <Path d={`M${width * 0.6},${art.level(3.2) - 15 * k} q${-7 * k},${-9 * k} ${-11 * k},${11 * k} M${width * 0.6},${art.level(3.2) - 15 * k} q${7 * k},${-9 * k} ${11 * k},${11 * k}`} stroke="#EAF4F8" strokeWidth={1 * k} fill="none" opacity={0.8} />
      </G>
      {/* A bench. */}
      <G>
        <Rect x={width * 0.3} y={art.level(5) - 7 * k} width={30 * k} height={2.2 * k} rx={1} fill={distant('#8A5A36', 0.1)} />
        <Rect x={width * 0.3} y={art.level(5) - 12 * k} width={30 * k} height={2.2 * k} rx={1} fill={distant('#9A6A44', 0.1)} />
        <Path d={`M${width * 0.3 + 3 * k},${art.level(5) - 12 * k} v${12 * k} M${width * 0.3 + 27 * k},${art.level(5) - 12 * k} v${12 * k}`} stroke={distant(C.iron, 0.1)} strokeWidth={1.4 * k} />
      </G>
      <DistanceHaze width={width} top={horizon - 30} height={(field - horizon) * 0.4 + 30} />
    </Svg>
  );
});

/** A pillar box for the post. */
function PillarBox({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Defs>
        <LinearGradient id="ll-box" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#E0503E" />
          <Stop offset="0.5" stopColor="#C23A2B" />
          <Stop offset="1" stopColor="#8E261C" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={2} cy={1} rx={15} ry={3} fill={R.shadow} opacity={0.3} />
      <Rect x={-10} y={-4} width={20} height={4} rx={1} fill="#2B2A30" />
      <Rect x={-9} y={-42} width={18} height={38} fill="url(#ll-box)" />
      <Path d="M-10.5,-42 Q0,-52 10.5,-42 Z" fill="url(#ll-box)" />
      <Rect x={-10.5} y={-43} width={21} height={2.6} rx={1.2} fill="#A82F22" />
      <Rect x={-6} y={-36} width={12} height={2.6} rx={1} fill="#2B2A30" />
      <Rect x={-5} y={-30} width={10} height={8} rx={0.8} fill="#F4EFE2" />
      <Path d="M-3.4,-27.6 h6.8 M-3.4,-25.4 h4.6" stroke="#6B6A70" strokeWidth={0.8} />
      {R.snow ? <Path d="M-10.5,-43 Q0,-54 10.5,-43 Q0,-48 -10.5,-43 Z" fill={R.snow} /> : null}
    </G>
  );
}

/** A strongbox with its lid up, full of coins. */
function Strongbox({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Defs>
        <LinearGradient id="ll-coin" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE58A" />
          <Stop offset="1" stopColor="#C9962A" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={2} cy={1} rx={27} ry={3.6} fill={R.shadow} opacity={0.32} />
      <Path d="M-20,-20 L-16,-36 L20,-36 L22,-20 Z" fill="#3D4A45" />
      <Path d="M-16,-36 L20,-36 L21,-33 L-15.4,-33 Z" fill="#FFFFFF" opacity={0.14} />
      {[
        [-12, -22], [-4, -24], [4, -22.6], [12, -24], [-8, -27], [1, -28.4], [9, -27.4], [16, -22],
      ].map(([cx, cy], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={5} ry={2.6} fill="url(#ll-coin)" stroke="#A9822E" strokeWidth={0.5} />
      ))}
      <Rect x={-22} y={-20} width={44} height={20} rx={2} fill={C.green} />
      <Rect x={-22} y={-20} width={44} height={20} rx={2} fill="url(#ll-sheen)" />
      <Rect x={-22} y={-14} width={44} height={2.4} fill={C.brass} />
      <Rect x={-22} y={-5.4} width={44} height={2.4} fill={C.brass} />
      <Rect x={-3.6} y={-15} width={7.2} height={8} rx={1.2} fill={C.brass} />
      <Circle cx={0} cy={-11.6} r={1.3} fill={C.ink} />
      <Rect x={10} y={-20} width={12} height={20} rx={2} fill="#000000" opacity={0.14} />
      {/* A few coins that have rolled out. */}
      <Ellipse cx={-27} cy={-1.4} rx={5} ry={2.4} fill="url(#ll-coin)" stroke="#A9822E" strokeWidth={0.5} />
      <Ellipse cx={-27} cy={-3.4} rx={5} ry={2.4} fill="url(#ll-coin)" stroke="#A9822E" strokeWidth={0.5} />
      <Ellipse cx={27} cy={-0.6} rx={5} ry={2.4} fill="url(#ll-coin)" stroke="#A9822E" strokeWidth={0.5} />
    </G>
  );
}

/** The practice: a brick shopfront with a green awning, ledgers in the window and its name in gold. */
function Practice({ x, base, w }: { x: number; base: number; w: number }) {
  const u = w / 100;
  const h = w * 1.22;
  const top = base - h;
  const eave = top + h * 0.2;
  const fascia = eave + h * 0.08;
  const awBot = fascia + h * 0.17;
  const sill = top + h * 0.7;
  const winTop = awBot + 1 * u;
  const stripes = 8;
  const sw = (104 * u) / stripes;
  return (
    <G>
      <Defs>
        <LinearGradient id="ll-brick" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B96A52" />
          <Stop offset="1" stopColor={C.brickDark} />
        </LinearGradient>
        <LinearGradient id="ll-awn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.greenLight} />
          <Stop offset="1" stopColor={C.green} />
        </LinearGradient>
        <LinearGradient id="ll-cream" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F6EFDC" />
          <Stop offset="1" stopColor="#D9CFB4" />
        </LinearGradient>
      </Defs>
      <Contact x={x + w * 0.55} y={base + 1} rx={w * 0.72} ry={w * 0.06} strength={0.35} />

      {/* Brick walls, with courses, under a slate roof. */}
      <Rect x={x + 3 * u} y={eave} width={94 * u} height={base - eave} fill="url(#ll-brick)" />
      <G stroke="#6E3528" strokeWidth={0.5 * u} opacity={0.35}>
        {Array.from({ length: 16 }, (_, i) => (
          <Path key={i} d={`M${x + 3 * u},${eave + (i + 1) * 5.6 * u} h${94 * u}`} />
        ))}
      </G>
      <Path d={`M${x - 2 * u},${eave + 1 * u} L${x + 12 * u},${top + 3 * u} L${x + 88 * u},${top + 3 * u} L${x + 102 * u},${eave + 1 * u} Z`} fill={C.slate} />
      <Path d={`M${x + 12 * u},${top + 3 * u} L${x + 88 * u},${top + 3 * u} L${x + 90 * u},${top + 6 * u} L${x + 10.6 * u},${top + 6 * u} Z`} fill="#FFFFFF" opacity={0.14} />
      <G stroke="#3F4651" strokeWidth={0.5 * u} opacity={0.6}>
        {[0.34, 0.67].map((f) => (
          <Path key={f} d={`M${x + (12 - 14 * f) * u},${top + 3 * u + (eave - top - 2 * u) * f} h${(76 + 28 * f) * u}`} />
        ))}
      </G>
      {R.snow ? <Path d={`M${x + 10 * u},${top + 6 * u} L${x + 12 * u},${top + 3 * u} L${x + 88 * u},${top + 3 * u} L${x + 92 * u},${top + 8 * u} Q${x + 50 * u},${top + 2 * u} ${x + 10 * u},${top + 6 * u} Z`} fill={R.snow} /> : null}
      <Rect x={x + 70 * u} y={top - 4 * u} width={10 * u} height={12 * u} fill={C.brickDark} />
      <Rect x={x + 68.6 * u} y={top - 5.6 * u} width={12.8 * u} height={2.6 * u} fill={C.stone} />

      {/* The name, gold on green. */}
      <Rect x={x + 1 * u} y={eave} width={98 * u} height={fascia - eave + 4 * u} rx={1 * u} fill={C.green} />
      <Rect x={x + 1 * u} y={eave} width={98 * u} height={1.6 * u} fill={C.brass} />
      <SvgText x={x + 50 * u} y={eave + 9.4 * u} fontSize={8.2 * u} fontWeight="900" fill="#F2D37A" textAnchor="middle" letterSpacing={0.8 * u}>
        LEDGER LANE
      </SvgText>

      {/* Awning. */}
      <G>
        {Array.from({ length: stripes }, (_, i) => (
          <Path key={i} d={`M${x - 2 * u + i * sw},${fascia + 4 * u} h${sw} l${1.2 * u},${awBot - fascia - 4 * u} h${-sw - 2.4 * u} Z`} fill={i % 2 ? 'url(#ll-cream)' : 'url(#ll-awn)'} />
        ))}
        <Path d={`M${x - 3.2 * u},${awBot} ${Array.from({ length: stripes }, (_, i) => `q${sw / 2 + 0.15 * u},${4 * u} ${sw + 0.3 * u},0`).join(' ')} Z`} fill={C.green} opacity={0.9} />
      </G>

      {/* The window: a lamp-lit office, ledgers on the shelves. */}
      <Rect x={x + 8 * u} y={winTop} width={54 * u} height={sill - winTop} fill={lampsLit() ? '#5A4A2A' : '#33413F'} />
      <Rect x={x + 8 * u} y={winTop} width={54 * u} height={sill - winTop} fill={R.house || '#FFE7A6'} opacity={lampsLit() ? 0.7 : 0.14} />
      {[0, 1].map((row) => {
        const sy = winTop + (sill - winTop) * (0.46 + row * 0.44);
        let bx = x + 10 * u;
        const books: React.ReactNode[] = [];
        for (let i = 0; i < 11; i++) {
          const bw = (3 + ((i * 7 + row * 3) % 3)) * u;
          const bh = (11 + ((i * 5 + row) % 4) * 1.4) * u;
          if (bx + bw > x + 60 * u) break;
          books.push(<Rect key={i} x={bx} y={sy - bh} width={bw - 0.5 * u} height={bh} rx={0.4 * u} fill={C.ledgers[(i + row * 2) % C.ledgers.length]} />);
          books.push(<Rect key={`b${i}`} x={bx} y={sy - bh + 2 * u} width={bw - 0.5 * u} height={1 * u} fill={C.brass} opacity={0.85} />);
          bx += bw;
        }
        return (
          <G key={row}>
            {books}
            <Rect x={x + 8 * u} y={sy} width={54 * u} height={1.4 * u} fill="#5B4027" />
          </G>
        );
      })}
      <Path d={`M${x + 35 * u},${winTop} V${sill}`} stroke="#F2ECD9" strokeWidth={1.4 * u} />
      <Rect x={x + 8 * u} y={winTop} width={54 * u} height={sill - winTop} fill="none" stroke="#F2ECD9" strokeWidth={1.8 * u} />
      <Rect x={x + 6 * u} y={sill} width={58 * u} height={3 * u} rx={0.6 * u} fill={C.stone} />

      {/* The door, panelled, with a brass plate and a lamp over it. */}
      <Rect x={x + 68 * u} y={winTop} width={24 * u} height={base - winTop} fill={C.green} />
      <Rect x={x + 71 * u} y={winTop + 4 * u} width={18 * u} height={16 * u} rx={0.8 * u} fill={glass('#8FB0C6')} />
      <Rect x={x + 71 * u} y={winTop + 24 * u} width={18 * u} height={base - winTop - 30 * u} rx={0.8 * u} fill="#000000" opacity={0.16} />
      <Circle cx={x + 72.6 * u} cy={winTop + 30 * u} r={1.4 * u} fill={C.brass} />
      <Rect x={x + 75 * u} y={winTop + 27 * u} width={10 * u} height={5 * u} rx={0.6 * u} fill={C.brass} />
      <Path d={`M${x + 76.6 * u},${winTop + 28.8 * u} h${6.8 * u} M${x + 76.6 * u},${winTop + 30.4 * u} h${4.6 * u}`} stroke={C.brassDark} strokeWidth={0.6 * u} />
      <Rect x={x + 66 * u} y={base - 3 * u} width={28 * u} height={3 * u} fill={C.stone} />

      {/* Under the window: an A-board and a stack of ledgers on a stool. */}
      <Path d={`M${x + 12 * u},${base} L${x + 17 * u},${base - 22 * u} L${x + 33 * u},${base - 22 * u} L${x + 38 * u},${base} Z`} fill="#2F3A40" />
      <Path d={`M${x + 12 * u},${base} L${x + 17 * u},${base - 22 * u} L${x + 33 * u},${base - 22 * u} L${x + 38 * u},${base} Z`} fill="none" stroke="#8A5A36" strokeWidth={1.4 * u} strokeLinejoin="round" />
      <Path d={`M${x + 19 * u},${base - 17 * u} h${12 * u} M${x + 18 * u},${base - 12.6 * u} h${14 * u} M${x + 17 * u},${base - 8.2 * u} h${10 * u}`} stroke="#EDE8D8" strokeWidth={1 * u} strokeLinecap="round" opacity={0.85} />
      <Path d={`M${x + 29 * u},${base - 9.6 * u} l${2 * u},${2.4 * u} l${4 * u},${-5 * u}`} stroke="#6CCB8A" strokeWidth={1.2 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={x + 45 * u} y={base - 9 * u} width={15 * u} height={2 * u} fill="#8A5A36" />
      <Path d={`M${x + 47 * u},${base - 7 * u} l${-1.6 * u},${7 * u} M${x + 58 * u},${base - 7 * u} l${1.6 * u},${7 * u}`} stroke="#6B4528" strokeWidth={1.4 * u} />
      {[0, 1, 2].map((i) => (
        <G key={i}>
          <Rect x={x + (46 + (i % 2)) * u} y={base - (12.4 + i * 3.4) * u} width={13 * u} height={3.2 * u} rx={0.5 * u} fill={C.ledgers[i]} />
          <Rect x={x + (46 + (i % 2)) * u} y={base - (11.4 + i * 3.4) * u} width={2 * u} height={1.2 * u} fill={C.brass} />
        </G>
      ))}
    </G>
  );
}

/**
 * Foreground: iron railings between brick piers, the home lawn, the practice, a framing tree,
 * a pillar box and a strongbox of coins, then the grass edge over the soil.
 */
export const BooksForeground = memo(function BooksForeground({ width, ground, lip }: { width: number; ground: number; lip: number }) {
  const { field, fenceTop } = sceneGeometry(width, ground);
  const officeW = Math.min(width * 0.34, 190);
  const bay = 78;
  const bays = Math.ceil(width / bay) + 1;
  const prop = Math.min(width * 0.13, 70);
  const railTop = fenceTop + 6;
  const railBot = field + 2;

  return (
    <Svg width={width} height={ground + lip} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Defs>
        <LinearGradient id="ll-pier" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#B96A52" />
          <Stop offset="1" stopColor={C.brickDark} />
        </LinearGradient>
        <LinearGradient id="ll-sheen" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <Stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.14} />
        </LinearGradient>
      </Defs>
      <Tree x={width * 0.93} y={field + 4} s={Math.min(width * 0.09, 50)} seed={3} />

      {/* Railings: spear-topped iron bars between brick piers with stone caps. */}
      <G>
        <Rect x={0} y={railTop + 5} width={width} height={2} fill={C.iron} />
        <Rect x={0} y={railBot - 6} width={width} height={2.4} fill={C.iron} />
        {Array.from({ length: Math.ceil(width / 7) }, (_, i) => (
          <G key={i}>
            <Rect x={i * 7 + 2} y={railTop + 1} width={1.5} height={railBot - railTop - 1} fill={C.iron} />
            <Path d={`M${i * 7 + 2.75},${railTop - 3} l1.9,4 h-3.8 Z`} fill={C.iron} />
          </G>
        ))}
        {Array.from({ length: bays }, (_, i) => {
          const px = i * bay - 14;
          return (
            <G key={`p${i}`}>
              <Rect x={px} y={fenceTop} width={13} height={field - fenceTop + 6} fill="url(#ll-pier)" />
              <Path d={`M${px},${fenceTop + 8} h13 M${px},${fenceTop + 16} h13 M${px},${fenceTop + 24} h13 M${px},${fenceTop + 32} h13`} stroke="#6E3528" strokeWidth={0.6} opacity={0.4} />
              <Rect x={px - 2} y={fenceTop - 3} width={17} height={4} rx={1} fill={C.stone} />
              {R.snow ? <Rect x={px - 2} y={fenceTop - 5.4} width={17} height={3} rx={1.5} fill={R.snow} /> : null}
            </G>
          );
        })}
      </G>
      <HomeLawn width={width} ground={ground} />
      {/* A flagged path to the practice door. */}
      <Ellipse cx={width * 0.2} cy={ground - ground * 0.03} rx={width * 0.3} ry={(ground - field) * 0.2} fill={C.paving} opacity={0.55} />
      <Ellipse cx={width * 0.15} cy={field + 16} rx={width * 0.22} ry={8} fill={R.shadow} opacity={0.16} />

      <Practice x={width * 0.04} base={ground - ground * 0.035} w={officeW} />
      <PillarBox x={width * 0.72} y={ground - ground * 0.06} s={prop * 0.92} />
      <Strongbox x={width * 0.89} y={ground - ground * 0.03} s={prop * 0.86} />

      <GrassLip width={width} ground={ground} />
    </Svg>
  );
});

/**
 * The tailor's dummy, in the scarecrow's 100 x 130 box so the birds' perches and the hat line
 * up: a shirt with sleeve garters, a pinstripe waistcoat with a watch chain, a bow tie, and
 * round spectacles on the sack head.
 */
export function BooksFigureBody() {
  return (
    <G>
      <Defs>
        <LinearGradient id="ll-vest" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#4A5568" />
          <Stop offset="1" stopColor="#2F3848" />
        </LinearGradient>
        <LinearGradient id="ll-shirt" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7F3E8" />
          <Stop offset="1" stopColor="#D9D2C0" />
        </LinearGradient>
        <LinearGradient id="ll-head" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E3CDA0" />
          <Stop offset="1" stopColor={R.burlapDark} />
        </LinearGradient>
      </Defs>
      <Rect x={48} y={38} width={4.5} height={92} fill="url(#rf-wood)" />
      <Rect x={12} y={45} width={76} height={3.6} fill="url(#rf-wood-v)" />
      {/* Shirt sleeves, with garters and cuffs. A pencil in one cuff, a ledger hung from the other. */}
      <Path d="M30,44 C22,44 16,45 12,47 L12,56 C18,55 23,55 31,56 Z" fill="url(#ll-shirt)" />
      <Path d="M70,44 C78,44 84,45 88,47 L88,56 C82,55 77,55 69,56 Z" fill="url(#ll-shirt)" />
      <Path d="M24,44.6 v10.6 M76,44.6 v10.6" stroke="#2F5D4C" strokeWidth={1.8} />
      <Rect x={9} y={46.4} width={4} height={10} rx={1} fill="#EDE7D6" />
      <Rect x={87} y={46.4} width={4} height={10} rx={1} fill="#EDE7D6" />
      <Path d="M5,45 l9,3.4" stroke="#E0A93A" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M5,45 l1.6,0.6" stroke="#2B2A30" strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M89,56 v4" stroke="#6B4528" strokeWidth={0.8} />
      <Rect x={83} y={60} width={12} height={15} rx={1} fill="#7A2E2E" />
      <Rect x={83} y={62.4} width={12} height={2} fill="#D9B45A" />
      <Rect x={84.6} y={60} width={1.2} height={15} fill="#000000" opacity={0.2} />
      {/* Shirt front and pinstripe waistcoat. */}
      <Path d="M36,43 C42,41 58,41 64,43 L66,92 C60,94 40,94 34,92 Z" fill="url(#ll-shirt)" />
      <Path d="M36,43 C40,42 44,42 46,42.4 L50,62 L54,42.4 C56,42 60,42 64,43 L66,88 L50,95 L34,88 Z" fill="url(#ll-vest)" />
      <G stroke="#8C99AE" strokeWidth={0.4} opacity={0.6}>
        <Path d="M38,43.4 L36.6,88.6 M41.6,42.8 L40.6,90.4 M45,43 L44.6,92.4 M55,43 L55.4,92.4 M58.4,42.8 L59.4,90.4 M62,43.4 L63.4,88.6" />
      </G>
      <Circle cx={50} cy={68} r={1.1} fill="#D9B45A" />
      <Circle cx={50} cy={75} r={1.1} fill="#D9B45A" />
      <Circle cx={50} cy={82} r={1.1} fill="#D9B45A" />
      <Path d="M40,78 Q46,84 50,79" stroke="#D9B45A" strokeWidth={0.8} fill="none" />
      {/* Bow tie. */}
      <Path d="M50,45.6 L44,42.6 L44,48.8 Z M50,45.6 L56,42.6 L56,48.8 Z" fill="#A9342B" />
      <Circle cx={50} cy={45.7} r={1.5} fill="#7E2019" />
      {/* Trousers and polished shoes. */}
      <Path d="M38,92 L37.4,113 L48,113 L50,99 L52,113 L62.6,113 L62,92 L50,95 Z" fill="#3A3F4A" />
      <Path d="M35,113 h14 v4.4 h-16 q0,-3.4 2,-4.4 Z M51,113 h14 q2,1 2,4.4 h-16 Z" fill="#2B2A30" />
      <Path d="M36,114.4 q3,-1 6,0" stroke="#FFFFFF" strokeWidth={0.7} opacity={0.4} fill="none" />
      {/* Sack head with round spectacles and a neat moustache. */}
      <Path d="M44,40 Q50,44 56,40 L55,44 Q50,46 45,44 Z" fill="#9C7E52" />
      <Ellipse cx={50} cy={29} rx={11} ry={12} fill="url(#ll-head)" />
      <Circle cx={45.6} cy={28.6} r={3.5} fill="#FFFFFF" opacity={0.3} />
      <Circle cx={54.4} cy={28.6} r={3.5} fill="#FFFFFF" opacity={0.3} />
      <Circle cx={45.6} cy={28.6} r={3.5} fill="none" stroke="#A9822E" strokeWidth={0.8} />
      <Circle cx={54.4} cy={28.6} r={3.5} fill="none" stroke="#A9822E" strokeWidth={0.8} />
      <Path d="M49.1,28.4 h1.8 M42.1,28 l-2.4,-1 M57.9,28 l2.4,-1" stroke="#A9822E" strokeWidth={0.8} />
      <Circle cx={45.8} cy={28.8} r={1.1} fill="#4A3726" />
      <Circle cx={54.2} cy={28.8} r={1.1} fill="#4A3726" />
      <Path d="M45.6,34.6 Q48,33 50,34.4 Q52,33 54.4,34.6 Q52,36.2 50,35.4 Q48,36.2 45.6,34.6 Z" fill="#4A3726" />
    </G>
  );
}

/** A bowler hat, in the hat's 46 x 26 box. */
export function BooksFigureHat() {
  return (
    <G>
      <Defs>
        <LinearGradient id="ll-hat" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#4A4A54" />
          <Stop offset="1" stopColor="#1F1F26" />
        </LinearGradient>
      </Defs>
      <Path d="M10,20 Q9,5 23,5 Q37,5 36,20 Z" fill="url(#ll-hat)" />
      <Path d="M3,21 Q23,16.6 43,21 Q45.4,24.4 40,24.4 Q23,21 6,24.4 Q0.6,24.4 3,21 Z" fill="#26262E" />
      <Path d="M10.2,17 Q23,14.6 35.8,17 L36,20 Q23,17.6 10,20 Z" fill="#2F5D4C" />
      <Path d="M14,11 q2,-3.6 6,-4.4" stroke="#8D8D9A" strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.8} />
    </G>
  );
}
