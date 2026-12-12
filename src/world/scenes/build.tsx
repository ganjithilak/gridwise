/**
 * Ironbark Yard: a builders' yard on the edge of a town that is still going up. Behind the
 * site fence a tower crane swings over a half-built block; the yard office sells fixings from
 * its hatch, and a hi-vis site dummy in a hard hat keeps the birds company.
 */
import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { seeded } from '../geometry';
import { PaintDefs, R, Tree } from '../refined/paint';

import { Contact, distant, DistanceHaze, glass, GrassLip, HomeLawn, lampsLit, mix, sceneGeometry, skylinePath } from './kit';

const C = {
  sand: '#D9BF8C',
  earth: '#B48E62',
  clay: '#C39A6B',
  gravel: '#A8A69C',
  concrete: '#C9C6BC',
  concreteDark: '#9E9B92',
  crane: '#E7B53A',
  craneDark: '#B98A1E',
  digger: '#E9A62A',
  brick: '#B5573F',
  brickDark: '#8E3F2C',
  cabin: '#4F7C9A',
  cabinDark: '#3B617B',
  hiVis: '#F28A1E',
  hiVisDark: '#C96A0E',
  hazard: '#F2C230',
  ink: '#2C2F33',
};

/** A lattice beam between two points: two chords with zigzag bracing. */
function lattice(x1: number, y1: number, x2: number, y2: number, depth: number, bays: number): string {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / len) * depth;
  const ny = ((x2 - x1) / len) * depth;
  let d = `M${x1},${y1} L${x2},${y2} M${x1 + nx},${y1 + ny} L${x2 + nx},${y2 + ny}`;
  for (let i = 0; i < bays; i++) {
    const a = i / bays;
    const b = (i + 1) / bays;
    const ax = x1 + (x2 - x1) * a;
    const ay = y1 + (y2 - y1) * a;
    const bx = x1 + (x2 - x1) * b;
    const by = y1 + (y2 - y1) * b;
    d += i % 2 === 0 ? ` M${ax},${ay} L${bx + nx},${by + ny}` : ` M${ax + nx},${ay + ny} L${bx},${by}`;
  }
  return d;
}

/** The tower crane, drawn from its foot at (x, base) up to `top`, with its jib reaching `reach` to the right. */
function Crane({ x, base, top, reach, k }: { x: number; base: number; top: number; reach: number; k: number }) {
  const mw = 7 * k; // mast width
  const jibY = top + 16 * k;
  const back = reach * 0.34;
  const colour = distant(C.crane, 0.22);
  const dark = distant(C.craneDark, 0.22);
  const trolley = x + reach * 0.62;
  const hookY = jibY + (base - jibY) * 0.42;
  return (
    <G>
      {/* Mast. */}
      <Path d={lattice(x - mw / 2, base, x - mw / 2, jibY, mw, Math.round((base - jibY) / (mw * 1.15)))} stroke={colour} strokeWidth={1.5 * k} fill="none" strokeLinecap="round" />
      <Path d={`M${x + mw / 2},${base} V${jibY}`} stroke={dark} strokeWidth={1.5 * k} />
      {/* Jib and counter-jib. */}
      <Path d={lattice(x - back, jibY, x + reach, jibY, 4.5 * k, Math.round((reach + back) / (7 * k)))} stroke={colour} strokeWidth={1.2 * k} fill="none" strokeLinecap="round" />
      {/* Tower top and its ties. */}
      <Path d={`M${x - mw / 2},${jibY} L${x},${top} L${x + mw / 2},${jibY}`} stroke={colour} strokeWidth={1.5 * k} fill="none" strokeLinejoin="round" />
      <Path d={`M${x},${top} L${x + reach * 0.78},${jibY} M${x},${top} L${x - back * 0.86},${jibY}`} stroke={dark} strokeWidth={0.8 * k} opacity={0.85} />
      {/* Counterweight and cab. */}
      <Rect x={x - back} y={jibY + 3 * k} width={back * 0.34} height={9 * k} fill={distant(C.concreteDark, 0.25)} />
      <Rect x={x + mw / 2} y={jibY + 5 * k} width={9 * k} height={9 * k} rx={1.5 * k} fill={distant('#F4F1E6', 0.2)} />
      <Rect x={x + mw / 2 + 2 * k} y={jibY + 6.6 * k} width={5.4 * k} height={4 * k} rx={0.8 * k} fill={glass('#86A9C2')} />
      {/* Trolley, cable, hook and a load of timber. */}
      <Rect x={trolley - 3 * k} y={jibY + 4.5 * k} width={6 * k} height={3 * k} fill={dark} />
      <Path d={`M${trolley},${jibY + 7.5 * k} V${hookY}`} stroke={distant(C.ink, 0.3)} strokeWidth={0.7 * k} />
      <Path d={`M${trolley},${hookY} l${-9 * k},${7 * k} M${trolley},${hookY} l${9 * k},${7 * k}`} stroke={distant(C.ink, 0.3)} strokeWidth={0.6 * k} />
      <Rect x={trolley - 11 * k} y={hookY + 7 * k} width={22 * k} height={2.6 * k} fill={distant('#C99B5E', 0.15)} />
      <Rect x={trolley - 11 * k} y={hookY + 9.9 * k} width={22 * k} height={2.6 * k} fill={distant('#B4854C', 0.15)} />
      {/* A beacon on the tower top. */}
      <Circle cx={x} cy={top - 1.5 * k} r={1.6 * k} fill={lampsLit() ? '#FF6A4A' : '#D64B36'} />
      {lampsLit() ? <Circle cx={x} cy={top - 1.5 * k} r={5 * k} fill="#FF6A4A" opacity={0.25} /> : null}
    </G>
  );
}

/** The block going up: finished floors below, a bare frame with scaffolding above. */
function RisingBlock({ x, base, w, h, k }: { x: number; base: number; w: number; h: number; k: number }) {
  const floors = 6;
  const fh = h / floors;
  const bays = 4;
  const bw = w / bays;
  const wall = distant('#DCCBAE', 0.1);
  const wallShade = distant('#B8A587', 0.1);
  const slab = distant('#BDB9AD', 0.1);
  const column = distant('#8F8B82', 0.1);
  const pole = distant('#8D99A3', 0.2);
  const out: React.ReactNode[] = [];
  for (let f = 0; f < floors; f++) {
    const y = base - (f + 1) * fh;
    const built = f < 3;
    for (let b = 0; b < bays; b++) {
      const bx = x + b * bw;
      if (built || (f === 3 && b < 2)) {
        out.push(<Rect key={`w${f}-${b}`} x={bx} y={y} width={bw} height={fh} fill={b >= bays - 1 ? wallShade : wall} />);
        out.push(<Rect key={`g${f}-${b}`} x={bx + bw * 0.24} y={y + fh * 0.26} width={bw * 0.52} height={fh * 0.5} fill={f === 3 ? distant('#59666E', 0.1) : glass(distant('#7FA6C0', 0.1))} />);
      } else {
        // Bare frame: the sky shows through.
        out.push(<Rect key={`c${f}-${b}`} x={bx} y={y} width={1.6 * k} height={fh} fill={column} />);
      }
    }
    out.push(<Rect key={`cr${f}`} x={x + w - 1.6 * k} y={y} width={1.6 * k} height={fh} fill={column} />);
    out.push(<Rect key={`s${f}`} x={x - 1.5 * k} y={y - 1.2 * k} width={w + 3 * k} height={2.4 * k} fill={slab} />);
  }
  // Scaffolding up the right-hand side, with boards and a run of orange netting.
  const sx = x + w + 1.5 * k;
  const sw = 9 * k;
  const levels = floors + 1;
  let scaffold = `M${sx},${base} V${base - h - fh * 0.4} M${sx + sw},${base} V${base - h - fh * 0.4}`;
  for (let i = 1; i < levels; i++) {
    const y = base - i * fh;
    scaffold += ` M${sx},${y} H${sx + sw}`;
    scaffold += i % 2 ? ` M${sx},${y} L${sx + sw},${y + fh}` : ` M${sx + sw},${y} L${sx},${y + fh}`;
  }
  return (
    <G>
      {out}
      <Path d={scaffold} stroke={pole} strokeWidth={0.9 * k} fill="none" />
      <Rect x={sx} y={base - fh * 5} width={sw} height={fh * 0.9} fill={distant(C.hiVis, 0.15)} opacity={0.75} />
      <Rect x={x + bw * 2} y={base - fh * 4} width={bw * 2} height={fh * 0.45} fill={distant(C.hiVis, 0.15)} opacity={0.7} />
      {/* Reinforcing bars standing out of the top slab. */}
      <Path d={Array.from({ length: bays + 1 }, (_, i) => `M${x + i * bw + 0.8 * k},${base - h} v${-fh * 0.45}`).join(' ')} stroke={distant('#8A5A44', 0.2)} strokeWidth={0.8 * k} />
    </G>
  );
}

/** A finished block of flats in the distance. */
function Flats({ x, base, w, h, tone }: { x: number; base: number; w: number; h: number; tone: string }) {
  const cols = Math.max(3, Math.round(w / 9));
  const rows = Math.max(4, Math.round(h / 11));
  const cw = w / cols;
  const rh = h / (rows + 0.6);
  const lit = seeded(Math.round(x + w));
  return (
    <G>
      <Rect x={x} y={base - h} width={w} height={h} fill={tone} />
      <Rect x={x + w * 0.72} y={base - h} width={w * 0.28} height={h} fill="#000000" opacity={0.08} />
      <Rect x={x - 1} y={base - h - 2} width={w + 2} height={2.4} fill={mix(tone, '#5A5148', 0.35)} />
      <Rect x={x + w * 0.2} y={base - h - 6} width={w * 0.22} height={4.5} fill={mix(tone, '#5A5148', 0.25)} />
      {Array.from({ length: rows * cols }, (_, i) => {
        const cx = i % cols;
        const ry = Math.floor(i / cols);
        const on = lit() > 0.45;
        return <Rect key={i} x={x + cx * cw + cw * 0.22} y={base - h + rh * 0.5 + ry * rh} width={cw * 0.56} height={rh * 0.55} fill={lampsLit() ? (on ? R.house : mix(tone, '#20242B', 0.5)) : mix(tone, '#6F8EA3', 0.55)} />;
      })}
    </G>
  );
}

/** A digger at rest: tracks, cab, boom and bucket. Drawn about 46 wide at scale 1, standing on (x, y). */
function Digger({ x, y, s, far }: { x: number; y: number; s: number; far: number }) {
  const body = distant(C.digger, far);
  const dark = distant('#A9741A', far);
  const ink = distant(C.ink, far);
  return (
    <G transform={`translate(${x},${y}) scale(${s})`}>
      <Ellipse cx={2} cy={1} rx={27} ry={3} fill={R.shadow} opacity={0.22} />
      <Rect x={-20} y={-7} width={34} height={7} rx={3.5} fill={ink} />
      <Rect x={-17} y={-5.4} width={28} height={3.6} rx={1.8} fill={distant('#5A5F66', far)} />
      <Path d="M-16,-7 L-14,-19 L6,-19 L9,-7 Z" fill={body} />
      <Rect x={-6} y={-29} width={12} height={11} rx={1.5} fill={body} />
      <Rect x={-4} y={-27.2} width={8} height={6.4} rx={1} fill={glass(distant('#8FB0C6', far))} />
      <Path d="M-15,-13 h8" stroke={dark} strokeWidth={1.2} />
      {/* Boom, arm and bucket. */}
      <Path d="M5,-18 L20,-36 L24,-33 L10,-14 Z" fill={dark} />
      <Path d="M20,-36 L33,-20 L30,-17.6 L18.5,-32 Z" fill={body} />
      <Path d="M29,-21 l7,4 l-2,7 l-7,-3 Z" fill={ink} />
      <Path d="M10,-22 L21,-33" stroke={distant('#D9DEE2', far)} strokeWidth={1.1} strokeLinecap="round" />
    </G>
  );
}

/** A concrete mixer truck, about 50 wide at scale 1, standing on (x, y). */
function MixerTruck({ x, y, s, far }: { x: number; y: number; s: number; far: number }) {
  const ink = distant(C.ink, far);
  return (
    <G transform={`translate(${x},${y}) scale(${s})`}>
      <Ellipse cx={0} cy={1} rx={28} ry={3} fill={R.shadow} opacity={0.22} />
      <Rect x={-24} y={-9} width={46} height={4} rx={1} fill={distant('#5A5F66', far)} />
      <Path d="M12,-9 V-22 Q12,-24 14,-24 H20 L24,-17 V-9 Z" fill={distant('#D8573E', far)} />
      <Path d="M15,-22 H19.4 L22,-17 H15 Z" fill={glass(distant('#8FB0C6', far))} />
      <G transform="rotate(-14 -6 -18)">
        <Ellipse cx={-6} cy={-18} rx={17} ry={9.5} fill={distant('#E9E4D6', far)} />
        <Path d="M-14,-26.4 L-11,-9.8 M-6,-27.5 L-4,-8.5 M2,-26.6 L3.6,-9.6" stroke={distant('#D8573E', far)} strokeWidth={2.2} />
        <Ellipse cx={-6} cy={-18} rx={17} ry={9.5} fill="none" stroke={distant('#B9B3A2', far)} strokeWidth={0.8} />
      </G>
      <Path d="M-24,-13 l-6,7" stroke={distant('#8C979F', far)} strokeWidth={2} strokeLinecap="round" />
      {[-17, -8, 16].map((cx) => (
        <G key={cx}>
          <Circle cx={cx} cy={-4} r={4.4} fill={ink} />
          <Circle cx={cx} cy={-4} r={1.6} fill={distant('#B9C0C6', far)} />
        </G>
      ))}
    </G>
  );
}

/** Timber stacked on bearers. */
function TimberStack({ x, y, w, k }: { x: number; y: number; w: number; k: number }) {
  return (
    <G>
      <Ellipse cx={x + w / 2} cy={y + 1} rx={w * 0.62} ry={2.4 * k} fill={R.shadow} opacity={0.2} />
      {[0, 1, 2].map((r) => (
        <G key={r}>
          <Rect x={x + r * 1.5 * k} y={y - (r + 1) * 3.4 * k} width={w - r * 3 * k} height={3 * k} fill={distant(r % 2 ? '#C79A5C' : '#D8AE70', 0.15)} />
          <Rect x={x + r * 1.5 * k} y={y - (r + 1) * 3.4 * k + 2.2 * k} width={w - r * 3 * k} height={0.8 * k} fill="#000000" opacity={0.14} />
        </G>
      ))}
    </G>
  );
}

/** A heap of sand or gravel. */
function Heap({ x, y, w, h, colour }: { x: number; y: number; w: number; h: number; colour: string }) {
  return (
    <G>
      <Path d={`M${x - w / 2},${y} Q${x - w * 0.18},${y - h * 1.1} ${x},${y - h} Q${x + w * 0.22},${y - h * 0.96} ${x + w / 2},${y} Z`} fill={colour} />
      <Path d={`M${x},${y - h} Q${x + w * 0.22},${y - h * 0.96} ${x + w / 2},${y} L${x + w * 0.08},${y} Q${x + w * 0.1},${y - h * 0.5} ${x},${y - h} Z`} fill="#000000" opacity={0.1} />
    </G>
  );
}

/**
 * Backdrop: the town's hazy skyline, street trees that keep the season, the open ground of
 * the site with its tracks and heaps, a block rising under a tower crane, and finished flats.
 */
export const BuildBackdrop = memo(function BuildBackdrop({ width, ground }: { width: number; ground: number }) {
  const { field, horizon } = sceneGeometry(width, ground);
  const k = Math.min(1.5, Math.max(0.8, width / 390));
  const art = useMemo(() => {
    const rand = seeded(41);
    const bottom = field + 8;
    const N = 6;
    const level = (i: number, x: number) => {
      const t = Math.pow(i / N, 1.5);
      return horizon + (bottom - horizon) * t + (1.5 + i * 1.6) * Math.sin((x / width) * Math.PI * 1.5 + i * 1.1) * (i === 0 ? 0 : 1);
    };
    const tones = [C.sand, C.clay, C.gravel, C.sand, C.earth, C.clay];
    const bands = Array.from({ length: N }, (_, i) => {
      const top = Array.from({ length: 13 }, (_, n) => `${((width * n) / 12).toFixed(1)},${level(i, (width * n) / 12).toFixed(1)}`);
      const bot = Array.from({ length: 13 }, (_, n) => `${((width * (12 - n)) / 12).toFixed(1)},${level(i + 1, (width * (12 - n)) / 12).toFixed(1)}`);
      const fill = distant(mix(tones[i], R.stubble, 0.25), 1 - i / N);
      // Under snow the open ground goes white, like the fields do.
      return { d: `M${top.join(' L')} L${bot.join(' L')} Z`, fill: R.snow ? mix(fill, R.snow, 0.6) : fill };
    });
    // The haul road: two pairs of wheel tracks from the gate towards the block.
    const V = { x: width * 0.3, y: horizon - ground * 0.12 };
    const track = (at: number) => {
      const x = (y: number) => V.x + (at - V.x) * ((y - V.y) / (bottom - V.y));
      return `M${x(level(1, at)).toFixed(1)},${level(1, at).toFixed(1)} Q${(x(level(3, at)) + 6).toFixed(1)},${level(3, at).toFixed(1)} ${x(bottom).toFixed(1)},${bottom}`;
    };
    const tracks = [width * 0.52, width * 0.58, width * 0.66, width * 0.72].map(track);
    const trees: { x: number; s: number }[] = [];
    for (let x = rand() * 30; x < width; x += 26 + rand() * 40) trees.push({ x, s: 4.2 + rand() * 2.6 });
    const pebbles = Array.from({ length: Math.round(width / 9) }, () => {
      const i = 2 + Math.floor(rand() * 4);
      const x = rand() * width;
      return { x, y: level(i, x) + rand() * 10, r: 0.5 + i * 0.22 };
    });
    return { bands, tracks, trees, pebbles, level };
  }, [width, ground, field, horizon]);

  const blockW = Math.min(width * 0.3, 150);
  const blockH = ground * 0.27;
  const blockBase = art.level(2, width * 0.2) + 2;
  const blockX = width * 0.07;
  const craneX = blockX + blockW + 22 * k;

  return (
    <Svg width={width} height={field + 8} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      {/* The town on the horizon. */}
      <Path d={skylinePath(width, horizon + 2, ground * 0.075, 5, 17)} fill={R.ridgeFar} />
      <Path d={skylinePath(width, horizon + 2, ground * 0.045, 9, 11)} fill={R.ridgeNear} />
      <Flats x={width * 0.6} base={horizon + 3} w={Math.min(width * 0.13, 64)} h={ground * 0.15} tone={distant('#CDBFAB', 0.5)} />
      <Flats x={width * 0.77} base={horizon + 3} w={Math.min(width * 0.17, 80)} h={ground * 0.105} tone={distant('#B9A592', 0.5)} />
      {art.trees.map((t, i) => (
        <Tree key={i} x={t.x} y={horizon + 4} s={t.s} far seed={i} />
      ))}
      {/* The site's open ground. */}
      {art.bands.map((b, i) => (
        <Path key={i} d={b.d} fill={b.fill} />
      ))}
      <G stroke={distant(mix(C.earth, '#5B4630', 0.6), 0.25)} strokeLinecap="round" fill="none" opacity={0.62}>
        {art.tracks.map((d, i) => (
          <Path key={i} d={d} strokeWidth={1.2 + (i % 2) * 0.3} />
        ))}
      </G>
      {art.pebbles.map((p, i) => (
        <Ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 1.5} ry={p.r} fill={i % 3 ? '#FFFFFF' : '#5B4630'} opacity={0.16} />
      ))}
      {/* The block going up, and its crane. */}
      <Crane x={craneX} base={blockBase} top={ground * 0.13} reach={Math.min(width * 0.36, 190)} k={k} />
      <RisingBlock x={blockX} base={blockBase} w={blockW} h={blockH} k={k} />
      <Contact x={blockX + blockW * 0.55} y={blockBase + 1} rx={blockW * 0.7} ry={4} strength={0.2} />
      {/* Plant and stores around the site. */}
      <Heap x={width * 0.6} y={art.level(3, width * 0.6) + 2} w={46 * k} h={15 * k} colour={distant(C.sand, 0.3)} />
      <Heap x={width * 0.68} y={art.level(3, width * 0.68) + 5} w={38 * k} h={12 * k} colour={distant(C.gravel, 0.3)} />
      <Digger x={width * 0.86} y={art.level(3, width * 0.86) + 3} s={0.85 * k} far={0.2} />
      <G>
        {[0, 1, 2].map((i) => (
          <Circle key={i} cx={width * 0.47 + i * 7 * k} cy={art.level(4, width * 0.47) - 3.5 * k} r={3.5 * k} fill={distant('#7FA5B5', 0.2)} stroke={distant('#4F7482', 0.2)} strokeWidth={1.2 * k} />
        ))}
        {[0, 1].map((i) => (
          <Circle key={`t${i}`} cx={width * 0.47 + 3.5 * k + i * 7 * k} cy={art.level(4, width * 0.47) - 9.6 * k} r={3.5 * k} fill={distant('#7FA5B5', 0.2)} stroke={distant('#4F7482', 0.2)} strokeWidth={1.2 * k} />
        ))}
      </G>
      <MixerTruck x={width * 0.62} y={art.level(4, width * 0.62) + 8} s={0.95 * k} far={0.12} />
      <TimberStack x={width * 0.8} y={art.level(5, width * 0.8) + 2} w={44 * k} k={k} />
      {/* Barrier tape along the haul road. */}
      <G>
        {[0.5, 0.56].map((f, i) => (
          <Rect key={i} x={width * f} y={art.level(5, width * f) - 9 * k} width={1.6 * k} height={10 * k} fill={distant(C.hiVis, 0.1)} />
        ))}
        <Path d={`M${width * 0.5},${art.level(5, width * 0.5) - 7 * k} L${width * 0.56 + 1.6 * k},${art.level(5, width * 0.56) - 7 * k}`} stroke="#F4F0E4" strokeWidth={2.2 * k} strokeDasharray={`${3 * k} ${3 * k}`} />
      </G>
      <Tree x={width * 0.985} y={art.level(3, width) + 4} s={11 * k} seed={2} />
      <Tree x={width * 0.01} y={art.level(5, 0) + 2} s={13 * k} seed={5} />
      <DistanceHaze width={width} top={horizon - 30} height={(field - horizon) * 0.4 + 30} />
    </Svg>
  );
});

/** A stack of bricks on a pallet. */
function BrickStack({ x, y, w, rows }: { x: number; y: number; w: number; rows: number }) {
  const bh = w / 9;
  const bw = w / 4;
  return (
    <G>
      <Contact x={x + w / 2 + 2} y={y + 1} rx={w * 0.62} />
      <Rect x={x - 1.5} y={y - 3} width={w + 3} height={3} fill={R.woodDark} />
      {Array.from({ length: rows * 4 }, (_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const off = r % 2 ? bw / 2 : 0;
        const bx = x + c * bw - off;
        if (bx + bw > x + w + 0.5) return null;
        return <Rect key={i} x={Math.max(x, bx) + 0.4} y={y - 3 - (r + 1) * bh + 0.4} width={(bx < x ? bw / 2 : bw) - 0.8} height={bh - 0.8} rx={0.6} fill={(r + c) % 3 === 0 ? C.brickDark : C.brick} />;
      })}
      <Rect x={x} y={y - 3 - rows * bh} width={w * 0.5} height={rows * bh} fill="#FFFFFF" opacity={0.08} />
    </G>
  );
}

/** A traffic cone. */
function Cone({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 30})`}>
      <Ellipse cx={1} cy={0.5} rx={13} ry={2.6} fill={R.shadow} opacity={0.3} />
      <Rect x={-11} y={-3} width={22} height={3.4} rx={1.2} fill={C.hiVisDark} />
      <Path d="M-7,-3 L-2,-28 Q0,-30 2,-28 L7,-3 Z" fill={C.hiVis} />
      <Path d="M-5.4,-11 L5.4,-11 L4.4,-16 L-4.4,-16 Z" fill="#F7F3E8" />
      <Path d="M0,-29 Q2,-29.5 2,-28 L7,-3 L3,-3 Z" fill="#000000" opacity={0.12} />
    </G>
  );
}

/** A wheelbarrow loaded with sand. */
function Wheelbarrow({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <G transform={`translate(${x},${y}) scale(${s / 40})`}>
      <Ellipse cx={0} cy={1} rx={26} ry={3.4} fill={R.shadow} opacity={0.3} />
      <Path d="M-4,-17 L26,-25 L28,-22.6 L-2,-13 Z" fill="url(#rf-wood)" />
      <Path d="M12,-12 L16,0 M4,-12 L7,0" stroke={R.steelDark} strokeWidth={2} strokeLinecap="round" />
      <Path d="M-22,-23 Q-8,-34 12,-24 L8,-10 L-14,-10 Z" fill={C.sand} />
      <Path d="M-24,-22 L14,-22 L8,-9 L-16,-9 Z" fill="#4F8A5B" />
      <Path d="M-24,-22 L14,-22 L13,-19.6 L-23,-19.6 Z" fill="#FFFFFF" opacity={0.22} />
      <Path d="M2,-22 L14,-22 L8,-9 L0,-9 Z" fill="#000000" opacity={0.14} />
      <Circle cx={-15} cy={-5} r={6} fill={C.ink} />
      <Circle cx={-15} cy={-5} r={2.4} fill={R.steel} />
    </G>
  );
}

/** The yard office: a site cabin with a serving hatch, tubs of fixings on its counter and its name over the door. */
function YardOffice({ x, base, w }: { x: number; base: number; w: number }) {
  const u = w / 100;
  const h = w * 1.22;
  const top = base - h;
  const roof = top + h * 0.27;
  const floor = base - h * 0.05;
  const hatchTop = roof + h * 0.13;
  const hatchH = h * 0.23;
  const counter = hatchTop + hatchH;
  const tubs = ['#AEB9C1', '#C98D52', '#8B969E', '#D9B45A'];
  const ribs = 16;
  const rw = (92 * u) / ribs;
  return (
    <G>
      <Defs>
        <LinearGradient id="by-cabin" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#5F8FAE" />
          <Stop offset="0.6" stopColor={C.cabin} />
          <Stop offset="1" stopColor={C.cabinDark} />
        </LinearGradient>
        <LinearGradient id="by-sign" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7D774" />
          <Stop offset="1" stopColor="#D9A93A" />
        </LinearGradient>
        <LinearGradient id="by-flap" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F5CF4E" />
          <Stop offset="1" stopColor="#D9A62C" />
        </LinearGradient>
      </Defs>
      <Contact x={x + w * 0.55} y={base + 1} rx={w * 0.72} ry={w * 0.06} strength={0.35} />

      {/* Concrete footings. */}
      <Rect x={x + 8 * u} y={floor} width={16 * u} height={base - floor} fill={C.concreteDark} />
      <Rect x={x + 74 * u} y={floor} width={16 * u} height={base - floor} fill={C.concreteDark} />

      {/* The cabin: ribbed steel, lit from the left. */}
      <Rect x={x + 4 * u} y={roof} width={92 * u} height={floor - roof} rx={1.5 * u} fill="url(#by-cabin)" />
      {Array.from({ length: ribs }, (_, i) => (
        <Rect key={i} x={x + 4 * u + i * rw} y={roof + 2 * u} width={rw * 0.32} height={floor - roof - 4 * u} fill={i % 2 ? '#000000' : '#FFFFFF'} opacity={i % 2 ? 0.1 : 0.09} />
      ))}
      <Rect x={x + 4 * u} y={floor - 5 * u} width={92 * u} height={5 * u} fill="#000000" opacity={0.18} />

      {/* Roof slab with a hazard fascia, a vent and a rolled-up drawing. */}
      <Rect x={x} y={roof - 5 * u} width={100 * u} height={6 * u} rx={1.2 * u} fill="#E9E5D8" />
      {R.snow ? <Path d={`M${x},${roof - 5 * u} q${12 * u},${-5 * u} ${30 * u},${-2.4 * u} q${22 * u},${-4 * u} ${40 * u},${-1 * u} q${18 * u},${-3 * u} ${30 * u},${3.4 * u} Z`} fill={R.snow} /> : null}
      <G>
        {Array.from({ length: 13 }, (_, i) => (
          <Path key={i} d={`M${x + i * 8 * u},${roof + 1 * u} l${4 * u},${-3.4 * u} l${4 * u},0 l${-4 * u},${3.4 * u} Z`} fill={i % 2 ? C.ink : C.hazard} opacity={0.92} />
        ))}
      </G>
      <Rect x={x + 70 * u} y={roof - 13 * u} width={14 * u} height={8 * u} rx={1 * u} fill="#C9CED2" />
      <Path d={`M${x + 72 * u},${roof - 10 * u} h${10 * u} M${x + 72 * u},${roof - 8 * u} h${10 * u}`} stroke="#8C979F" strokeWidth={0.8 * u} />

      {/* The sign, on two posts above the roof. */}
      <Rect x={x + 16 * u} y={top + 4 * u} width={2.4 * u} height={roof - top - 8 * u} fill={R.steelDark} />
      <Rect x={x + 56 * u} y={top + 4 * u} width={2.4 * u} height={roof - top - 8 * u} fill={R.steelDark} />
      <Rect x={x + 6 * u} y={top + 2 * u} width={64 * u} height={19 * u} rx={2.4 * u} fill="url(#by-sign)" />
      <Rect x={x + 6 * u} y={top + 2 * u} width={64 * u} height={19 * u} rx={2.4 * u} fill="none" stroke="#8B6418" strokeWidth={0.9 * u} />
      <SvgText x={x + 38 * u} y={top + 10.4 * u} fontSize={7.4 * u} fontWeight="900" fill="#4A2F0C" textAnchor="middle" letterSpacing={0.6 * u}>
        IRONBARK
      </SvgText>
      <SvgText x={x + 38 * u} y={top + 18 * u} fontSize={5.6 * u} fontWeight="800" fill="#6B4812" textAnchor="middle" letterSpacing={1.6 * u}>
        YARD
      </SvgText>

      {/* The serving hatch, its flap propped open, a lamp inside. */}
      <Rect x={x + 9 * u} y={hatchTop} width={50 * u} height={hatchH} rx={1 * u} fill={lampsLit() ? '#5A4A2A' : '#2F4656'} />
      <Rect x={x + 9 * u} y={hatchTop} width={50 * u} height={hatchH} rx={1 * u} fill={R.house || '#FFE7A6'} opacity={lampsLit() ? 0.75 : 0.16} />
      {/* Shelves inside: boxes and coils. */}
      {[0, 1].map((row) => (
        <G key={row}>
          <Rect x={x + 10 * u} y={hatchTop + hatchH * (0.36 + row * 0.34)} width={48 * u} height={1.2 * u} fill="#1E2C36" opacity={0.7} />
          {Array.from({ length: 6 }, (_, i) => (
            <Rect key={i} x={x + 12 * u + i * 7.8 * u} y={hatchTop + hatchH * (0.36 + row * 0.34) - (5 + ((i + row) % 3)) * u} width={5.6 * u} height={(5 + ((i + row) % 3)) * u} rx={0.6 * u} fill={['#C96A3A', '#E2B33C', '#6E93A8', '#8FA86B', '#B8563F', '#D8D2C2'][(i + row * 2) % 6]} opacity={0.9} />
          ))}
        </G>
      ))}
      <Path d={`M${x + 7 * u},${hatchTop} L${x + 61 * u},${hatchTop} L${x + 66 * u},${hatchTop - 9 * u} L${x + 2 * u},${hatchTop - 9 * u} Z`} fill="url(#by-flap)" />
      <Path d={`M${x + 7 * u},${hatchTop} L${x + 61 * u},${hatchTop} L${x + 61.6 * u},${hatchTop - 1.6 * u} L${x + 6.4 * u},${hatchTop - 1.6 * u} Z`} fill="#000000" opacity={0.18} />
      <Path d={`M${x + 4 * u},${hatchTop - 8 * u} L${x + 9 * u},${hatchTop + hatchH * 0.5} M${x + 64 * u},${hatchTop - 8 * u} L${x + 59 * u},${hatchTop + hatchH * 0.5}`} stroke={R.steelDark} strokeWidth={1 * u} />

      {/* The counter, with four tubs of fixings sold by the kilo. */}
      <Rect x={x + 5 * u} y={counter} width={58 * u} height={3.6 * u} rx={0.8 * u} fill="url(#rf-wood-v)" />
      <Rect x={x + 5 * u} y={counter + 3.6 * u} width={58 * u} height={1.4 * u} fill="#000000" opacity={0.22} />
      {tubs.map((fill, i) => {
        const tx = x + 8 * u + i * 13.6 * u;
        return (
          <G key={i}>
            <Path d={`M${tx},${counter - 8 * u} L${tx + 11 * u},${counter - 8 * u} L${tx + 10 * u},${counter} L${tx + 1 * u},${counter} Z`} fill={['#D9573F', '#3F7FA6', '#5C9A62', '#E0A93A'][i]} />
            <Ellipse cx={tx + 5.5 * u} cy={counter - 8 * u} rx={5.5 * u} ry={1.8 * u} fill={fill} />
            <Ellipse cx={tx + 4 * u} cy={counter - 8.3 * u} rx={2.2 * u} ry={0.7 * u} fill="#FFFFFF" opacity={0.5} />
            <Path d={`M${tx + 7.6 * u},${counter - 8 * u} L${tx + 11 * u},${counter - 8 * u} L${tx + 10 * u},${counter} L${tx + 7.4 * u},${counter} Z`} fill="#000000" opacity={0.16} />
          </G>
        );
      })}
      {/* A price board under the counter. */}
      <Rect x={x + 12 * u} y={counter + 9 * u} width={40 * u} height={15 * u} rx={1.2 * u} fill="#2F3A40" />
      <Path d={`M${x + 16 * u},${counter + 13.5 * u} h${20 * u} M${x + 16 * u},${counter + 17 * u} h${30 * u} M${x + 16 * u},${counter + 20.5 * u} h${14 * u}`} stroke="#EDE8D8" strokeWidth={1 * u} strokeLinecap="round" opacity={0.85} />

      {/* The door, with hard hats on pegs beside it. */}
      <Rect x={x + 68 * u} y={hatchTop - 2 * u} width={22 * u} height={floor - hatchTop + 2 * u} rx={1 * u} fill="#E9E5D8" />
      <Rect x={x + 71 * u} y={hatchTop + 2 * u} width={16 * u} height={14 * u} rx={0.8 * u} fill={glass('#8FB0C6')} />
      <Rect x={x + 68 * u} y={hatchTop - 2 * u} width={22 * u} height={floor - hatchTop + 2 * u} rx={1 * u} fill="#000000" opacity={0.06} />
      <Circle cx={x + 72 * u} cy={hatchTop + 30 * u} r={1.3 * u} fill={R.steelDark} />
      {['#F2C230', '#F5F1E6', '#E0573F'].map((fill, i) => (
        <G key={i}>
          <Path d={`M${x + (61.4 + 0) * u},${hatchTop + (8 + i * 9) * u} a${3.4 * u},${3.4 * u} 0 0 1 ${6.8 * u},0 Z`} fill={fill} />
          <Rect x={x + 60.6 * u} y={hatchTop + (8 + i * 9) * u} width={8.4 * u} height={1.1 * u} rx={0.5 * u} fill={fill} />
        </G>
      ))}

      {/* Cement bags by the step. */}
      <Rect x={x - 1 * u} y={base - 5.6 * u} width={17 * u} height={5.6 * u} rx={2.2 * u} fill="#CFC7B3" />
      <Rect x={x + 17 * u} y={base - 5.6 * u} width={17 * u} height={5.6 * u} rx={2.2 * u} fill="#C6BEA9" />
      <Rect x={x + 7 * u} y={base - 11 * u} width={17 * u} height={5.6 * u} rx={2.2 * u} fill="#DDD6C4" />
      <Path d={`M${x + 11 * u},${base - 8.2 * u} h${9 * u}`} stroke="#A9482F" strokeWidth={1.4 * u} strokeLinecap="round" />
    </G>
  );
}

/**
 * Foreground: the site fence, the home lawn, the yard office, a framing tree, a barrow of
 * sand, a pallet of bricks and a pair of cones, then the grass edge over the soil.
 */
export const BuildForeground = memo(function BuildForeground({ width, ground, lip }: { width: number; ground: number; lip: number }) {
  const { field, fenceTop } = sceneGeometry(width, ground);
  const officeW = Math.min(width * 0.34, 190);
  const panel = 62;
  const panels = Math.ceil(width / panel) + 1;
  const fh = field - fenceTop + 4;
  const prop = Math.min(width * 0.13, 70);

  return (
    <Svg width={width} height={ground + lip} style={StyleSheet.absoluteFill} pointerEvents="none">
      <PaintDefs />
      <Tree x={width * 0.93} y={field + 4} s={Math.min(width * 0.09, 50)} seed={3} />

      {/* Site fencing: mesh panels in steel frames, standing in concrete feet. */}
      <G>
        {Array.from({ length: panels }, (_, i) => {
          const px = i * panel - 8;
          const mesh: string[] = [];
          for (let m = 6; m < panel + fh; m += 6) {
            mesh.push(`M${px + Math.min(m, panel)},${fenceTop + 2 + Math.max(0, m - panel)} L${px + Math.max(0, m - fh)},${fenceTop + 2 + Math.min(m, fh)}`);
            mesh.push(`M${px + panel - Math.min(m, panel)},${fenceTop + 2 + Math.max(0, m - panel)} L${px + panel - Math.max(0, m - fh)},${fenceTop + 2 + Math.min(m, fh)}`);
          }
          return (
            <G key={i}>
              <Path d={mesh.join(' ')} stroke={R.steel} strokeWidth={0.75} opacity={0.8} />
              <Rect x={px} y={fenceTop + 1} width={panel} height={fh} rx={2} fill="none" stroke="url(#rf-steel)" strokeWidth={2.4} />
              <Rect x={px - 5} y={field + 2} width={12} height={5} rx={1.5} fill={C.concreteDark} />
            </G>
          );
        })}
        {/* A site notice and a run of hi-vis banner on the fence. */}
        <Rect x={width * 0.44} y={fenceTop + 8} width={34} height={22} rx={2} fill={C.hazard} />
        <Path d={`M${width * 0.44 + 17},${fenceTop + 12} l7,12 h-14 Z`} fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d={`M${width * 0.44 + 17},${fenceTop + 16.5} v3.6`} stroke={C.ink} strokeWidth={1.6} strokeLinecap="round" />
        <Circle cx={width * 0.44 + 17} cy={fenceTop + 22} r={0.9} fill={C.ink} />
      </G>

      <HomeLawn width={width} ground={ground} />
      {/* The yard's gravel apron, under the office. */}
      <Ellipse cx={width * 0.2} cy={ground - ground * 0.03} rx={width * 0.3} ry={(ground - field) * 0.2} fill={C.sand} opacity={0.5} />
      <Ellipse cx={width * 0.15} cy={field + 16} rx={width * 0.22} ry={8} fill={R.shadow} opacity={0.16} />

      <YardOffice x={width * 0.04} base={ground - ground * 0.035} w={officeW} />
      <Wheelbarrow x={width * 0.75} y={ground - ground * 0.045} s={prop * 1.1} />
      <BrickStack x={width * 0.855} y={ground - ground * 0.06} w={prop * 0.86} rows={5} />
      <Cone x={width * 0.955} y={ground - ground * 0.02} s={prop * 0.62} />
      <Cone x={width * 0.645} y={ground - ground * 0.07} s={prop * 0.46} />

      <GrassLip width={width} ground={ground} />
    </Svg>
  );
});

/**
 * The site dummy, in the scarecrow's 100 x 130 box so the birds' perches and the hat line up:
 * the same pole and crossbar, dressed for the site in a hi-vis vest with reflective bands,
 * work gloves, cargo trousers and boots.
 */
export function BuildFigureBody() {
  return (
    <G>
      <Defs>
        <LinearGradient id="by-vest" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFA23A" />
          <Stop offset="1" stopColor={C.hiVisDark} />
        </LinearGradient>
        <LinearGradient id="by-shirt" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#5F7F99" />
          <Stop offset="1" stopColor="#44617A" />
        </LinearGradient>
        <LinearGradient id="by-head" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E3CDA0" />
          <Stop offset="1" stopColor={R.burlapDark} />
        </LinearGradient>
      </Defs>
      <Rect x={48} y={38} width={4.5} height={92} fill="url(#rf-wood)" />
      <Rect x={12} y={45} width={76} height={3.6} fill="url(#rf-wood-v)" />
      {/* Sleeves, with a work glove on each end of the bar. */}
      <Path d="M30,44 C22,44 16,45 13,47 L13,56 C18,55 23,55 31,56 Z" fill="url(#by-shirt)" />
      <Path d="M70,44 C78,44 84,45 87,47 L87,56 C82,55 77,55 69,56 Z" fill="url(#by-shirt)" />
      <Path d="M13,46.5 C9,46 5.5,48 5.5,51.5 C5.5,55 9,57 13,56.5 Z" fill="#E7C55A" />
      <Path d="M87,46.5 C91,46 94.5,48 94.5,51.5 C94.5,55 91,57 87,56.5 Z" fill="#D2AC3E" />
      <Path d="M13,47 v9.4 M87,47 v9.4" stroke="#9C7A22" strokeWidth={1.1} />
      {/* Hi-vis vest with reflective bands. */}
      <Path d="M36,43 C42,41 58,41 64,43 L67,90 C60,93 40,93 33,90 Z" fill="url(#by-vest)" />
      <Path d="M44,42 L50,56 L56,42" fill="#44617A" />
      <Path d="M34.6,66 C44,68.5 56,68.5 65.4,66 L65.7,71 C56,73.5 44,73.5 34.3,71 Z" fill="#E9EEF0" />
      <Path d="M33.8,78 C44,80.5 56,80.5 66.2,78 L66.5,83 C56,85.5 44,85.5 33.5,83 Z" fill="#E9EEF0" />
      <Path d="M40,42.6 L42,90.8 M60,42.6 L58,90.8" stroke="#E9EEF0" strokeWidth={2.6} opacity={0.95} />
      <Path d="M50,56 L49,91" stroke="#9C4E08" strokeWidth={0.8} opacity={0.7} />
      <Path d="M36,43 C42,41 50,41 50,41 L48,90 C42,92 37,91 33,90 Z" fill="#FFFFFF" opacity={0.08} />
      {/* Tool belt with a tape measure. */}
      <Rect x={33} y={88} width={34} height={4.4} rx={1} fill="#5B4027" />
      <Rect x={54} y={87} width={7} height={6.6} rx={1.4} fill="#F2C230" />
      <Circle cx={57.5} cy={90.3} r={1.5} fill="#2C2F33" />
      {/* Cargo trousers and boots. */}
      <Path d="M38,92 L37,113 L48,113 L50,98 L52,113 L63,113 L62,92 Z" fill="#4A4F55" />
      <Rect x={39} y={101} width={6} height={6} rx={1} fill="#3C4146" />
      <Path d="M36,113 h13 v4.6 h-15 q0,-3.4 2,-4.6 Z M51,113 h13 q2,1.2 2,4.6 h-15 Z" fill="#7A5230" />
      <Path d="M34,117.6 h15 M51,117.6 h15" stroke="#3E2A16" strokeWidth={1.4} />
      {/* The sack head, tied at the neck, with a quiet stitched face. */}
      <Path d="M44,40 Q50,44 56,40 L55,44 Q50,46 45,44 Z" fill="#9C7E52" />
      <Ellipse cx={50} cy={29} rx={11} ry={12} fill="url(#by-head)" />
      <Path d="M41,30 q9,-2 18,0 M41,36 q9,-2 18,0" stroke={R.burlapDark} strokeWidth={0.4} opacity={0.6} fill="none" />
      <Circle cx={46.2} cy={28.4} r={1.5} fill="#4A3726" />
      <Circle cx={53.8} cy={28.4} r={1.5} fill="#4A3726" />
      <Path d="M45.5,34 Q50,37.4 54.5,34" stroke="#4A3726" strokeWidth={0.9} fill="none" strokeLinecap="round" />
    </G>
  );
}

/** A yellow hard hat, in the hat's 46 x 26 box. */
export function BuildFigureHat() {
  return (
    <G>
      <Defs>
        <LinearGradient id="by-hat" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE072" />
          <Stop offset="1" stopColor="#D9A21E" />
        </LinearGradient>
      </Defs>
      <Path d="M8,21 Q8,6 23,6 Q38,6 38,21 Z" fill="url(#by-hat)" />
      <Path d="M20.4,6.2 Q23,5.2 25.6,6.2 L26.4,21 L19.6,21 Z" fill="#FFF0A8" opacity={0.75} />
      <Path d="M30,7.6 Q38,10 38,21 L32,21 Q33,12 30,7.6 Z" fill="#000000" opacity={0.12} />
      <Path d="M4,21 Q23,17.4 43.5,21 Q44.5,23.6 42,24 Q23,21.4 5,24 Q2.6,23.4 4,21 Z" fill="#E8B52A" />
      <Path d="M12,12 q2,-3 5,-4" stroke="#FFF7D0" strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.9} />
    </G>
  );
}
