/**
 * Brightside Studio: a small marketing studio in the creative quarter. Behind a hoarding of
 * pasted posters the street runs past office blocks with billboards on their roofs, a big
 * board on posts and a bus shelter with an ad in it; the studio has a wide glass front, a
 * screen of rising columns in the window, and a mannequin in a cap and headphones holding the
 * megaphone.
 */
import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { seeded } from '../geometry';
import { PaintDefs, R, Tree } from '../refined/paint';

import { Contact, distant, DistanceHaze, glass, GrassLip, HomeLawn, lampsLit, mix, sceneGeometry, skylinePath } from './kit';

const C = {
  coral: '#F26B5B',
  coralDark: '#C94A3D',
  teal: '#1FA7A0',
  tealDark: '#14807A',
  navy: '#243B53',
  navyDark: '#172A3D',
  sun: '#F7C948',
  cream: '#F6F1E4',
  concrete: '#C9CDD2',
  concreteDark: '#A9AFB6',
  asphalt: '#8E949B',
  asphaltDark: '#7B8188',
  steel: '#5B6470',
  ink: '#22262C',
  posters: ['#F26B5B', '#1FA7A0', '#F7C948', '#7A5CC9', '#3C8DDE', '#F29E4C'],
};

/** A poster: a block of colour with a shape and two lines of "type". No words, so it reads at any size. */
function Poster({ x, y, w, h, tone, kind, far = 0 }: { x: number; y: number; w: number; h: number; tone: string; kind: number; far?: number }) {
  const paper = distant(tone, far);
  const lightInk = distant('#FFFFFF', far * 0.6);
  return (
    <G>
      <Rect x={x} y={y} width={w} height={h} fill={paper} />
      {kind % 3 === 0 ? <Circle cx={x + w * 0.5} cy={y + h * 0.36} r={Math.min(w, h) * 0.22} fill={lightInk} opacity={0.9} /> : null}
      {kind % 3 === 1 ? <Path d={`M${x + w * 0.18},${y + h * 0.56} L${x + w * 0.42},${y + h * 0.36} L${x + w * 0.58},${y + h * 0.46} L${x + w * 0.82},${y + h * 0.18}`} stroke={lightInk} strokeWidth={Math.max(1, w * 0.07)} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {kind % 3 === 2 ? <Path d={`M${x + w * 0.5},${y + h * 0.14} l${w * 0.09},${h * 0.14} l${w * 0.17},${h * 0.02} l${-w * 0.12},${h * 0.1} l${w * 0.03},${h * 0.15} l${-w * 0.17},${-h * 0.08} l${-w * 0.17},${h * 0.08} l${w * 0.03},${-h * 0.15} l${-w * 0.12},${-h * 0.1} l${w * 0.17},${-h * 0.02} Z`} fill={lightInk} opacity={0.9} /> : null}
      <Rect x={x + w * 0.16} y={y + h * 0.7} width={w * 0.68} height={Math.max(0.8, h * 0.07)} fill={lightInk} opacity={0.85} />
      <Rect x={x + w * 0.16} y={y + h * 0.83} width={w * 0.42} height={Math.max(0.8, h * 0.05)} fill={lightInk} opacity={0.6} />
    </G>
  );
}

/** An office block across the street: rows of windows, some with a billboard on the roof. */
function Block({ x, base, w, h, tone, far, board }: { x: number; base: number; w: number; h: number; tone: string; far: number; board: number }) {
  const wall = distant(tone, far);
  const win = glass(distant('#9DB7C9', far));
  const rows = Math.max(2, Math.round(h / (w * 0.34)));
  const cols = 3;
  const top = base - h;
  return (
    <G>
      <Rect x={x} y={top} width={w} height={h} fill={wall} />
      <Rect x={x + w * 0.8} y={top} width={w * 0.2} height={h} fill="#000000" opacity={0.08} />
      <Rect x={x - 1} y={top - 1.5} width={w + 2} height={2.5} fill={distant(mix(tone, '#FFFFFF', 0.35), far)} />
      {R.snow ? <Rect x={x - 1} y={top - 3.2} width={w + 2} height={2.4} rx={1.2} fill={R.snow} /> : null}
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <Rect key={`${r}-${c}`} x={x + w * (0.12 + c * 0.28)} y={top + h * 0.1 + (r * h * 0.84) / rows} width={w * 0.2} height={(h * 0.5) / rows} fill={win} opacity={lampsLit() && (r + c + board) % 3 === 0 ? 0.45 : 1} />
        )),
      )}
      {board >= 0 ? (
        <G>
          <Path d={`M${x + w * 0.24},${top} v${-h * 0.12} M${x + w * 0.76},${top} v${-h * 0.12}`} stroke={distant(C.steel, far)} strokeWidth={1.2} />
          <Poster x={x + w * 0.08} y={top - h * 0.12 - w * 0.42} w={w * 0.84} h={w * 0.42} tone={C.posters[board % C.posters.length]} kind={board} far={far} />
        </G>
      ) : null}
    </G>
  );
}

/**
 * Backdrop: the city's roofs on the horizon, a row of office blocks with billboards, a big
 * board on posts, and the street and its pavement coming towards the viewer between trees.
 */
export const BrandBackdrop = memo(function BrandBackdrop({ width, ground }: { width: number; ground: number }) {
  const { field, horizon } = sceneGeometry(width, ground);
  const k = Math.min(1.5, Math.max(0.8, width / 390));
  const art = useMemo(() => {
    const bottom = field + 8;
    const N = 7;
    const level = (i: number) => horizon + ground * 0.085 + (bottom - horizon - ground * 0.085) * Math.pow(i / N, 1.6);
    const V = { x: width * 0.48, y: horizon - ground * 0.05 };
    const xAt = (at: number, y: number) => V.x + (at - V.x) * ((y - V.y) / (bottom - V.y));
    const courses = Array.from({ length: N + 1 }, (_, i) => level(i));
    const slabs = Array.from({ length: N }, (_, i) => ({ y: courses[i], h: courses[i + 1] - courses[i], far: 1 - i / N }));
    const rand = seeded(88);
    const blocks: { x: number; w: number; h: number; tone: string; board: number }[] = [];
    const tones = ['#D8DDE2', '#E6D7C6', '#C7D6D9', '#E3E0D6', '#D5CADB', '#CAD3C4'];
    let x = -8;
    let n = 0;
    while (x < width + 8) {
      const w = (34 + rand() * 16) * k;
      blocks.push({ x, w, h: ground * (0.11 + rand() * 0.09), tone: tones[n % tones.length], board: n % 3 === 1 ? n : -1 });
      x += w + 1;
      n++;
    }
    return { level, courses, slabs, blocks, xAt, bottom };
  }, [width, ground, field, horizon, k]);

  const street = art.courses[0];
  const boardW = Math.min(width * 0.3, 150);
  const boardH = boardW * 0.46;
  const boardX = width * 0.24;
  const boardBase = art.level(2.2);
  const shelterY = art.level(3.7);
  const shelterX = width * 0.74;

  return (
    <Svg width={width} height={field + 8} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Path d={skylinePath(width, horizon + 2, ground * 0.085, 41, 13)} fill={R.ridgeFar} />
      <Path d={skylinePath(width, horizon + 2, ground * 0.05, 57, 9)} fill={R.ridgeNear} />
      {art.blocks.map((b, i) => (
        <Block key={i} x={b.x} base={street} w={b.w} h={b.h} tone={b.tone} far={0.34} board={b.board} />
      ))}
      {/* The street: pavement, then the road with its centre line, then pavement again. */}
      {art.slabs.map((s, i) => {
        const road = i >= 1 && i <= 3;
        const tone = road ? (i % 2 ? C.asphalt : C.asphaltDark) : i % 2 ? C.concrete : C.concreteDark;
        const paint = distant(tone, s.far);
        return <Rect key={i} x={0} y={s.y} width={width} height={s.h + 0.6} fill={R.snow ? mix(paint, R.snow, road ? 0.3 : 0.55) : paint} />;
      })}
      <Path d={`M0,${art.level(2.5)} H${width}`} stroke={distant('#F4F1E6', 0.3)} strokeWidth={1.4 * k} strokeDasharray={`${12 * k} ${9 * k}`} opacity={0.8} />
      <Ellipse cx={width * 0.5} cy={art.level(5)} rx={width * 0.42} ry={(field - street) * 0.2} fill={R.warmth} opacity={Number(R.warmthStrength) * 1.2} />
      {/* The big board, on two posts across the road. */}
      <G>
        <Path d={`M${boardX + boardW * 0.2},${boardBase} v${-boardH * 1.5} M${boardX + boardW * 0.8},${boardBase} v${-boardH * 1.5}`} stroke={distant(C.steel, 0.2)} strokeWidth={2.4 * k} />
        <Rect x={boardX - 2} y={boardBase - boardH * 1.9 - 2} width={boardW + 4} height={boardH + 4} fill={distant(C.steel, 0.2)} />
        <Rect x={boardX} y={boardBase - boardH * 1.9} width={boardW} height={boardH} fill={distant(C.navy, 0.2)} />
        {[0.3, 0.52, 0.42, 0.7, 0.86].map((f, i) => (
          <Rect key={i} x={boardX + boardW * (0.08 + i * 0.1)} y={boardBase - boardH * 0.98 - boardH * 0.74 * f} width={boardW * 0.07} height={boardH * 0.74 * f} fill={distant(i === 4 ? C.sun : C.teal, 0.15)} />
        ))}
        <Circle cx={boardX + boardW * 0.78} cy={boardBase - boardH * 1.5} r={boardH * 0.2} fill={distant(C.coral, 0.15)} />
        <Rect x={boardX + boardW * 0.64} y={boardBase - boardH * 1.2} width={boardW * 0.28} height={boardH * 0.07} fill={distant(C.cream, 0.2)} />
        <Rect x={boardX + boardW * 0.64} y={boardBase - boardH * 1.08} width={boardW * 0.18} height={boardH * 0.05} fill={distant(C.cream, 0.2)} opacity={0.7} />
        {lampsLit() ? <Rect x={boardX} y={boardBase - boardH * 1.9} width={boardW} height={boardH} fill="#FFE7A6" opacity={0.16} /> : null}
        {R.snow ? <Rect x={boardX - 3} y={boardBase - boardH * 1.9 - 5} width={boardW + 6} height={4} rx={2} fill={R.snow} /> : null}
      </G>
      {/* Trees down both sides. */}
      {[1, 2, 3, 4, 5].map((i) => {
        const y = art.level(i + 0.4);
        const s = (3.6 + i * 2.1) * k;
        return (
          <G key={i}>
            <Tree x={art.xAt(width * -0.06, y)} y={y} s={s} far={i < 3} seed={i + 2} />
            <Tree x={art.xAt(width * 1.08, y)} y={y} s={s} far={i < 3} seed={i + 11} />
          </G>
        );
      })}
      {/* A bus shelter with an ad in its end panel. */}
      <G>
        <Contact x={shelterX + 22 * k} y={shelterY + 1} rx={30 * k} strength={0.22} />
        <Rect x={shelterX} y={shelterY - 26 * k} width={44 * k} height={2.4 * k} rx={1} fill={distant(C.steel, 0.12)} />
        {R.snow ? <Rect x={shelterX} y={shelterY - 28.4 * k} width={44 * k} height={2.6 * k} rx={1.3} fill={R.snow} /> : null}
        <Path d={`M${shelterX + 2 * k},${shelterY - 24 * k} V${shelterY} M${shelterX + 42 * k},${shelterY - 24 * k} V${shelterY}`} stroke={distant(C.steel, 0.12)} strokeWidth={1.6 * k} />
        <Rect x={shelterX + 3 * k} y={shelterY - 22 * k} width={24 * k} height={16 * k} fill={glass('#B7CFDD')} opacity={0.55} />
        <Poster x={shelterX + 29 * k} y={shelterY - 22 * k} w={12 * k} h={19 * k} tone={C.coral} kind={2} far={0.08} />
        <Rect x={shelterX + 5 * k} y={shelterY - 6 * k} width={20 * k} height={1.8 * k} fill={distant('#8A5A36', 0.1)} />
      </G>
      <DistanceHaze width={width} top={horizon - 30} height={(field - horizon) * 0.4 + 30} />
    </Svg>
  );
});

/** A megaphone on a short stand, pointing up and out. */
function Megaphone({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Defs>
        <LinearGradient id="bs-horn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF8A78" />
          <Stop offset="1" stopColor={C.coralDark} />
        </LinearGradient>
      </Defs>
      <Ellipse cx={2} cy={1} rx={18} ry={3.2} fill={R.shadow} opacity={0.3} />
      <Path d="M-2,0 L0,-20 M-10,0 L0,-20 M8,0 L0,-20" stroke={C.steel} strokeWidth={1.8} strokeLinecap="round" />
      <G transform="rotate(-18 0 -26)">
        <Rect x={-16} y={-31} width={12} height={10} rx={2} fill={C.navy} />
        <Path d="M-5,-32 L16,-42 L16,-10 L-5,-20 Z" fill="url(#bs-horn)" />
        <Ellipse cx={16} cy={-26} rx={4.4} ry={16} fill={C.cream} />
        <Ellipse cx={16} cy={-26} rx={2.4} ry={11} fill={C.coralDark} />
        <Rect x={-12} y={-21} width={4} height={9} rx={1.4} fill={C.ink} />
        <Path d="M24,-36 q5,10 0,20 M29,-40 q8,14 0,28" stroke={C.sun} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.9} />
      </G>
      {R.snow ? <Path d="M-6,-37 q10,-9 20,-11 l1,3 q-10,3 -19,11 Z" fill={R.snow} /> : null}
    </G>
  );
}

/** A crate of rolled posters with a paste bucket beside it. */
function PosterCrate({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Ellipse cx={3} cy={1} rx={27} ry={3.6} fill={R.shadow} opacity={0.32} />
      {[
        [-14, C.posters[0], -40], [-6, C.posters[1], -46], [2, C.posters[2], -42], [10, C.posters[3], -47], [-10, C.posters[4], -36], [6, C.posters[5], -37],
      ].map(([cx, tone, top], i) => (
        <G key={i}>
          <Rect x={Number(cx) - 3} y={Number(top)} width={6} height={-Number(top) - 14} fill={C.cream} />
          <Rect x={Number(cx) - 3} y={Number(top) + 4} width={6} height={5} fill={String(tone)} />
          <Ellipse cx={Number(cx)} cy={Number(top)} rx={3} ry={1.4} fill="#FFFFFF" />
          <Ellipse cx={Number(cx)} cy={Number(top)} rx={1.2} ry={0.6} fill={C.concreteDark} />
        </G>
      ))}
      <Rect x={-20} y={-20} width={40} height={20} rx={1.6} fill="#B98A56" />
      <Path d="M-20,-13.6 h40 M-20,-6.8 h40" stroke="#8A6238" strokeWidth={1} />
      <Rect x={-20} y={-20} width={4} height={20} fill="#8A6238" opacity={0.6} />
      <Rect x={16} y={-20} width={4} height={20} fill="#8A6238" opacity={0.6} />
      <Rect x={10} y={-20} width={10} height={20} fill="#000000" opacity={0.1} />
      {/* Paste bucket and brush. */}
      <Path d="M24,-12 h13 l-1.6,12 h-9.8 Z" fill={C.teal} />
      <Path d="M24,-12 h13 l-0.4,3 h-12.2 Z" fill="#FFFFFF" opacity={0.25} />
      <Path d="M24.6,-12 q6,-9 12,0" stroke={C.steel} strokeWidth={1} fill="none" />
      <Path d="M33,-12 l6,-12" stroke="#8A6238" strokeWidth={1.8} strokeLinecap="round" />
      <Rect x={37} y={-28} width={5} height={5} rx={1} fill={C.cream} transform="rotate(27 39 -26)" />
    </G>
  );
}

/** The studio: white render, a coral fascia with its name, a wide glass front and a teal door. */
function Studio({ x, base, w }: { x: number; base: number; w: number }) {
  const u = w / 100;
  const h = w * 1.16;
  const top = base - h;
  const fascia = top + h * 0.16;
  const winTop = fascia + 14 * u;
  const sill = base - 20 * u;
  const lit = lampsLit();
  return (
    <G>
      <Defs>
        <LinearGradient id="bs-wall" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FBF8F0" />
          <Stop offset="1" stopColor="#D8D3C6" />
        </LinearGradient>
        <LinearGradient id="bs-fascia" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF8171" />
          <Stop offset="1" stopColor={C.coralDark} />
        </LinearGradient>
        <LinearGradient id="bs-glass" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={lit ? '#5A4A2A' : '#3A4C59'} />
          <Stop offset="1" stopColor={lit ? '#4A3C22' : '#2A3944'} />
        </LinearGradient>
      </Defs>
      <Contact x={x + w * 0.55} y={base + 1} rx={w * 0.72} ry={w * 0.06} strength={0.35} />

      {/* Walls and a flat roof with a parapet. A neon speech bubble stands on the roof. */}
      <Rect x={x + 3 * u} y={top + 8 * u} width={94 * u} height={base - top - 8 * u} fill="url(#bs-wall)" />
      <Rect x={x + 1 * u} y={top + 5 * u} width={98 * u} height={4.4 * u} rx={1 * u} fill={C.navy} />
      {R.snow ? <Rect x={x + 1 * u} y={top + 2.6 * u} width={98 * u} height={3.6 * u} rx={1.8 * u} fill={R.snow} /> : null}
      <G>
        <Path d={`M${x + 70 * u},${top + 5 * u} v${-5 * u} M${x + 84 * u},${top + 5 * u} v${-5 * u}`} stroke={C.steel} strokeWidth={1.2 * u} />
        <Path d={`M${x + 64 * u},${top - 20 * u} h${26 * u} a${3 * u},${3 * u} 0 0 1 ${3 * u},${3 * u} v${11 * u} a${3 * u},${3 * u} 0 0 1 ${-3 * u},${3 * u} h${-14 * u} l${-5 * u},${5 * u} v${-5 * u} h${-7 * u} a${3 * u},${3 * u} 0 0 1 ${-3 * u},${-3 * u} v${-11 * u} a${3 * u},${3 * u} 0 0 1 ${3 * u},${-3 * u} Z`} fill={C.sun} stroke={C.navy} strokeWidth={1.2 * u} strokeLinejoin="round" />
        <Path d={`M${x + 68 * u},${top - 8 * u} l${5 * u},${-5 * u} l${4 * u},${3 * u} l${8 * u},${-7 * u}`} stroke={C.navy} strokeWidth={1.8 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {lit ? <Circle cx={x + 77 * u} cy={top - 10 * u} r={20 * u} fill="#FFE7A6" opacity={0.22} /> : null}
      </G>

      {/* The name, cream on coral. */}
      <Rect x={x + 1 * u} y={fascia} width={98 * u} height={13 * u} rx={1.4 * u} fill="url(#bs-fascia)" />
      <SvgText x={x + 50 * u} y={fascia + 9.6 * u} fontSize={8.4 * u} fontWeight="900" fill={C.cream} textAnchor="middle" letterSpacing={1 * u}>
        BRIGHTSIDE
      </SvgText>

      {/* The glass front: a screen of rising columns, a camera on its tripod and a plant. */}
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill="url(#bs-glass)" />
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill={R.house || '#FFE7A6'} opacity={lit ? 0.6 : 0.1} />
      <Rect x={x + 12 * u} y={winTop + 6 * u} width={30 * u} height={21 * u} rx={1.2 * u} fill={C.navyDark} />
      <Rect x={x + 13.4 * u} y={winTop + 7.4 * u} width={27.2 * u} height={18.2 * u} rx={0.6 * u} fill={lit ? '#EAF6F5' : '#DCE9EA'} />
      {[0.32, 0.5, 0.44, 0.72, 0.92].map((f, i) => (
        <Rect key={i} x={x + (15.6 + i * 4.8) * u} y={winTop + 24 * u - 14 * u * f} width={3.2 * u} height={14 * u * f} fill={i === 4 ? C.coral : C.teal} />
      ))}
      <Path d={`M${x + 25 * u},${winTop + 27 * u} v${5 * u} M${x + 19 * u},${winTop + 32 * u} h${12 * u}`} stroke={C.navyDark} strokeWidth={1.6 * u} strokeLinecap="round" />
      <G>
        <Path d={`M${x + 54 * u},${winTop + 22 * u} L${x + 48 * u},${sill} M${x + 54 * u},${winTop + 22 * u} L${x + 60 * u},${sill} M${x + 54 * u},${winTop + 22 * u} V${sill}`} stroke={C.ink} strokeWidth={1 * u} />
        <Rect x={x + 48.6 * u} y={winTop + 14 * u} width={11 * u} height={8 * u} rx={1 * u} fill={C.ink} />
        <Circle cx={x + 54 * u} cy={winTop + 18 * u} r={2.6 * u} fill="#5E6B78" />
        <Circle cx={x + 54 * u} cy={winTop + 18 * u} r={1.2 * u} fill="#B9D4E4" />
        <Rect x={x + 50 * u} y={winTop + 12.4 * u} width={4 * u} height={1.8 * u} fill={C.ink} />
      </G>
      <Path d={`M${x + 7 * u},${winTop + 2 * u} L${x + 22 * u},${winTop} L${x + 7 * u},${winTop} Z`} fill="#FFFFFF" opacity={0.12} />
      <Path d={`M${x + 36 * u},${winTop} V${sill}`} stroke={C.navy} strokeWidth={1.2 * u} />
      <Rect x={x + 7 * u} y={winTop} width={58 * u} height={sill - winTop} fill="none" stroke={C.navy} strokeWidth={1.8 * u} />
      <Rect x={x + 5 * u} y={sill} width={62 * u} height={2.6 * u} rx={0.6 * u} fill={C.navy} />

      {/* The door, teal, with a round window and an OPEN tag. */}
      <Rect x={x + 71 * u} y={winTop} width={22 * u} height={base - winTop} fill={C.teal} />
      <Rect x={x + 71 * u} y={winTop} width={22 * u} height={base - winTop} fill="url(#bs-sheen)" />
      <Circle cx={x + 82 * u} cy={winTop + 13 * u} r={6.4 * u} fill={glass('#A9CBDD')} />
      <Circle cx={x + 82 * u} cy={winTop + 13 * u} r={6.4 * u} fill="none" stroke={C.tealDark} strokeWidth={1.2 * u} />
      <Rect x={x + 76.5 * u} y={winTop + 24 * u} width={11 * u} height={5 * u} rx={0.8 * u} fill={C.cream} />
      <Path d={`M${x + 78.4 * u},${winTop + 26.5 * u} h${7.2 * u}`} stroke={C.coral} strokeWidth={1.2 * u} strokeLinecap="round" />
      <Rect x={x + 89 * u} y={winTop + 28 * u} width={1.6 * u} height={7 * u} rx={0.8 * u} fill={C.sun} />
      <Rect x={x + 69 * u} y={base - 2.6 * u} width={26 * u} height={2.6 * u} fill={C.concrete} />

      {/* Under the window: a planter box and an A-board with a rising arrow. */}
      <Rect x={x + 8 * u} y={base - 9 * u} width={26 * u} height={9 * u} rx={1 * u} fill={C.navy} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Ellipse key={i} cx={x + (11 + i * 4.2) * u} cy={base - (11.6 + (i % 2) * 2.2) * u} rx={3.4 * u} ry={3.8 * u} fill={i % 2 ? R.grassLight : R.grass} />
      ))}
      {[1, 3, 4].map((i) => (
        <Circle key={i} cx={x + (11 + i * 4.2) * u} cy={base - (13.4 + (i % 2) * 2.2) * u} r={1.3 * u} fill={i === 3 ? C.sun : C.coral} />
      ))}
      <Path d={`M${x + 41 * u},${base} L${x + 45.6 * u},${base - 21 * u} L${x + 60.4 * u},${base - 21 * u} L${x + 65 * u},${base} Z`} fill={C.cream} stroke={C.navy} strokeWidth={1.4 * u} strokeLinejoin="round" />
      <Path d={`M${x + 46.6 * u},${base - 6 * u} l${4.6 * u},${-5 * u} l${3.2 * u},${2.6 * u} l${5 * u},${-7 * u}`} stroke={C.coral} strokeWidth={1.6 * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Path d={`M${x + 59.6 * u},${base - 15.6 * u} l${-3.6 * u},${0.4 * u} M${x + 59.6 * u},${base - 15.6 * u} l${0.6 * u},${3.6 * u}`} stroke={C.coral} strokeWidth={1.6 * u} strokeLinecap="round" />
    </G>
  );
}

/**
 * Foreground: a timber hoarding pasted with posters, the home lawn, the studio, a framing
 * tree, a megaphone on its stand and a crate of rolled posters, then the grass edge.
 */
export const BrandForeground = memo(function BrandForeground({ width, ground, lip }: { width: number; ground: number; lip: number }) {
  const { field, fenceTop } = sceneGeometry(width, ground);
  const studioW = Math.min(width * 0.34, 190);
  const prop = Math.min(width * 0.13, 70);
  const top = fenceTop + 4;
  const boardH = field + 4 - top;
  const sheets = useMemo(() => {
    const rand = seeded(204);
    const out: { x: number; w: number; h: number; dy: number; tone: string; kind: number }[] = [];
    let x = 6;
    let n = 0;
    while (x < width - 10) {
      const w = 15 + rand() * 9;
      // Leave some bare timber between runs of posters.
      if (n % 4 !== 3) out.push({ x, w, h: boardH * (0.62 + rand() * 0.2), dy: 2 + rand() * 3, tone: C.posters[n % C.posters.length], kind: n });
      x += w + 2 + rand() * 3;
      n++;
    }
    return out;
  }, [width, boardH]);

  return (
    <Svg width={width} height={ground + lip} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Defs>
        <LinearGradient id="bs-timber" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#C9A377" />
          <Stop offset="1" stopColor="#A47E54" />
        </LinearGradient>
        <LinearGradient id="bs-sheen" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <Stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.14} />
        </LinearGradient>
      </Defs>
      <Tree x={width * 0.93} y={field + 4} s={Math.min(width * 0.09, 50)} seed={5} />

      {/* The hoarding: timber boards with a painted cap, posters pasted along it. */}
      <G>
        <Rect x={0} y={top} width={width} height={boardH} fill="url(#bs-timber)" />
        <G stroke="#8A6238" strokeWidth={0.6} opacity={0.45}>
          {Array.from({ length: Math.ceil(width / 11) }, (_, i) => (
            <Path key={i} d={`M${i * 11 + 4},${top} v${boardH}`} />
          ))}
        </G>
        {sheets.map((p, i) => (
          <Poster key={i} x={p.x} y={top + p.dy} w={p.w} h={p.h} tone={p.tone} kind={p.kind} />
        ))}
        <Rect x={0} y={top - 3} width={width} height={4} fill={C.navy} />
        {R.snow ? <Rect x={0} y={top - 5.4} width={width} height={3} rx={1.5} fill={R.snow} /> : null}
        <Rect x={0} y={top} width={width} height={boardH} fill={R.shadow} opacity={0.08} />
      </G>
      <HomeLawn width={width} ground={ground} />
      {/* A paved apron in front of the studio door. */}
      <Ellipse cx={width * 0.2} cy={ground - ground * 0.03} rx={width * 0.3} ry={(ground - field) * 0.2} fill={C.concrete} opacity={0.55} />
      <Ellipse cx={width * 0.15} cy={field + 16} rx={width * 0.22} ry={8} fill={R.shadow} opacity={0.16} />

      <Studio x={width * 0.04} base={ground - ground * 0.035} w={studioW} />
      <Megaphone x={width * 0.71} y={ground - ground * 0.06} s={prop * 0.9} />
      <PosterCrate x={width * 0.87} y={ground - ground * 0.03} s={prop * 0.82} />

      <GrassLip width={width} ground={ground} />
    </Svg>
  );
});

/**
 * The studio's mannequin, in the scarecrow's 100 x 130 box so the birds' perches and the hat
 * line up: a coral hoodie with a lanyard pass, headphones round the neck, a megaphone hung
 * from one hand and a clapperboard from the other.
 */
export function BrandFigureBody() {
  return (
    <G>
      <Defs>
        <LinearGradient id="bs-hood" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FF8171" />
          <Stop offset="1" stopColor={C.coralDark} />
        </LinearGradient>
        <LinearGradient id="bs-head" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E3CDA0" />
          <Stop offset="1" stopColor={R.burlapDark} />
        </LinearGradient>
      </Defs>
      <Rect x={48} y={38} width={4.5} height={92} fill="url(#rf-wood)" />
      <Rect x={12} y={45} width={76} height={3.6} fill="url(#rf-wood-v)" />
      {/* Hoodie sleeves with ribbed cuffs. */}
      <Path d="M30,43 C22,43 16,44 11,46 L11,57 C18,56 23,56 31,57 Z" fill="url(#bs-hood)" />
      <Path d="M70,43 C78,43 84,44 89,46 L89,57 C82,56 77,56 69,57 Z" fill="url(#bs-hood)" />
      <Rect x={8} y={45.6} width={4.4} height={12} rx={1.4} fill={C.coralDark} />
      <Rect x={87.6} y={45.6} width={4.4} height={12} rx={1.4} fill={C.coralDark} />
      {/* A small megaphone hung from one cuff. */}
      <Path d="M10,57.6 v4" stroke="#6B4528" strokeWidth={0.8} />
      <Path d="M6,62 h5 l7,-3 v14 l-7,-3 h-5 Z" fill={C.sun} />
      <Rect x={3.6} y={62.6} width={3} height={6.8} rx={1} fill={C.navy} />
      <Ellipse cx={18} cy={66} rx={1.6} ry={7} fill={C.cream} />
      {/* A clapperboard hung from the other. */}
      <Path d="M90,57.6 v4" stroke="#6B4528" strokeWidth={0.8} />
      <Rect x={82} y={65} width={15} height={11} rx={1} fill={C.ink} />
      <Path d="M82,61.4 h15 v3.6 h-15 Z" fill={C.cream} />
      <Path d="M84,61.4 l2.4,3.6 M88,61.4 l2.4,3.6 M92,61.4 l2.4,3.6" stroke={C.ink} strokeWidth={1.4} />
      <Path d="M84,69 h11 M84,72.4 h7" stroke={C.cream} strokeWidth={0.8} opacity={0.8} />
      {/* The hoodie: body, pocket, drawstrings. */}
      <Path d="M35,43 C42,40.6 58,40.6 65,43 L67,90 C60,93.4 40,93.4 33,90 Z" fill="url(#bs-hood)" />
      <Path d="M40,76 h20 l2,11 h-24 Z" fill={C.coralDark} opacity={0.55} />
      <Path d="M33.4,86.6 C40,89.6 60,89.6 66.6,86.6 L67,90 C60,93.4 40,93.4 33,90 Z" fill={C.coralDark} />
      <Path d="M46.4,45 v12 M53.6,45 v10" stroke={C.cream} strokeWidth={0.9} strokeLinecap="round" />
      {/* Lanyard and pass. */}
      <Path d="M44,43 L50,66 L56,43" stroke={C.teal} strokeWidth={1.3} fill="none" />
      <Rect x={45.6} y={65} width={8.8} height={11} rx={1} fill={C.cream} />
      <Rect x={45.6} y={65} width={8.8} height={3} rx={1} fill={C.teal} />
      <Circle cx={50} cy={71.2} r={1.7} fill={C.navy} />
      <Path d="M47.4,74.4 h5.2" stroke={C.navy} strokeWidth={0.7} />
      {/* Jeans and trainers. */}
      <Path d="M37,90 L36.4,113 L48,113 L50,98 L52,113 L63.6,113 L63,90 C56,93.2 44,93.2 37,90 Z" fill={C.navy} />
      <Path d="M36.4,109 h11.8 M51.8,109 h11.8" stroke="#3B5876" strokeWidth={1.6} />
      <Path d="M34,113 h15 v4.4 h-17 q0,-3.4 2,-4.4 Z M51,113 h15 q2,1 2,4.4 h-17 Z" fill={C.cream} />
      <Path d="M32,116.2 h17 M51,116.2 h17" stroke={C.teal} strokeWidth={1.2} />
      {/* Sack head, friendly eyes and a stitched smile; headphones round the neck. */}
      <Ellipse cx={50} cy={29} rx={11} ry={12} fill="url(#bs-head)" />
      <Circle cx={45.8} cy={28.4} r={1.3} fill="#4A3726" />
      <Circle cx={54.2} cy={28.4} r={1.3} fill="#4A3726" />
      <Path d="M45.4,33.6 Q50,37 54.6,33.6" stroke="#4A3726" strokeWidth={1} fill="none" strokeLinecap="round" />
      <Path d="M46.6,34.6 v1.2 M50,35.4 v1.2 M53.4,34.6 v1.2" stroke="#4A3726" strokeWidth={0.6} />
      <Path d="M40.6,40 Q50,47.4 59.4,40" stroke={C.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Rect x={37.4} y={36.4} width={5.4} height={8} rx={2.4} fill={C.teal} />
      <Rect x={57.2} y={36.4} width={5.4} height={8} rx={2.4} fill={C.teal} />
      <Rect x={38.4} y={38} width={1.4} height={4.8} rx={0.7} fill="#FFFFFF" opacity={0.4} />
    </G>
  );
}

/** A baseball cap worn peak forward, in the hat's 46 x 26 box. */
export function BrandFigureHat() {
  return (
    <G>
      <Defs>
        <LinearGradient id="bs-cap" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#2FBDB5" />
          <Stop offset="1" stopColor={C.tealDark} />
        </LinearGradient>
      </Defs>
      <Path d="M9,21 Q8,6 23,6 Q38,6 37,21 Z" fill="url(#bs-cap)" />
      <Path d="M23,6 V21 M15.4,8.4 Q13,14 13.4,21 M30.6,8.4 Q33,14 32.6,21" stroke={C.tealDark} strokeWidth={0.7} fill="none" opacity={0.7} />
      <Circle cx={23} cy={5.6} r={1.5} fill={C.tealDark} />
      <Path d="M8,20.6 Q23,17.4 38,20.6 Q44.6,21.4 44,24 Q33,22.4 23,22.4 Q13,22.4 8.4,23.4 Q6.6,22 8,20.6 Z" fill={C.navy} />
      <Circle cx={23} cy={13.6} r={3.6} fill={C.sun} />
      <Path d="M21.2,14.6 l1.4,-1.6 l1,0.9 l1.6,-2" stroke={C.navy} strokeWidth={0.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  );
}
