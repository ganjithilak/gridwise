import { Platform, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Fragment, useState } from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';

import { chartData, formatGeneral, type Chart, type Sheet } from '@/engine';
import { radius, useTheme } from '@/theme';

interface Props {
  chart: Chart;
  sheet: Sheet;
  /** Demo: the chart has just appeared. */
  height?: number;
}

const PAD = { top: 8, right: 10, bottom: 22, left: 36 };

/** The path of each slice of a pie, going clockwise from the top, as Excel draws it. */
function wedgePaths(values: number[], total: number, cx: number, cy: number, r: number): string[] {
  const out: string[] = [];
  let angle = -Math.PI / 2;
  for (const v of values) {
    const sweep = (Math.max(0, v) / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    angle += sweep;
    const x2 = cx + r * Math.cos(angle);
    const y2 = cy + r * Math.sin(angle);
    const big = sweep > Math.PI ? 1 : 0;
    out.push(sweep >= Math.PI * 2 - 1e-6 ? `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0` : `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${big},1 ${x2},${y2} Z`);
  }
  return out;
}

/** A pleasant top for an axis: the smallest "round" number at or above `max`. */
function niceMax(max: number): number {
  if (max <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * power >= max) return step * power;
  return 10 * power;
}

/**
 * A chart drawn from a block of the sheet, the way Excel draws one beside a table: a
 * title, the labels, and the numbers as columns, bars, a line or a pie. It redraws as
 * the cells change, which is one of the things a chart is for.
 */
export function ChartView({ chart, sheet, height = 168 }: Props) {
  const c = useTheme();
  const [width, setWidth] = useState(0);
  const data = chartData(chart, sheet);
  const colours = c.refs;
  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  // Bars carry their labels on the left, so the gutter grows to fit the longest one.
  const longest = Math.max(1, ...data.labels.map((l) => Math.min(l.length, 12)));
  const left = chart.type === 'bar' ? Math.max(PAD.left, Math.min(Math.round(width * 0.32), 12 + longest * 6)) : PAD.left;
  const plotW = Math.max(0, width - left - PAD.right);
  const plotH = Math.max(0, height - 26 - PAD.top - PAD.bottom);
  const max = niceMax(Math.max(0, ...data.series.flatMap((s) => s.values)));
  const n = data.labels.length;
  const yOf = (v: number) => PAD.top + plotH - (Math.max(0, v) / max) * plotH;
  const ticks = [0, 0.5, 1].map((f) => f * max);
  const ink = c.inkSoft;
  const fontSize = 10;
  // SVG text falls back to a serif face in a browser; on a phone the system face is used.
  const face = Platform.OS === 'web' ? { fontFamily: 'system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif' } : {};

  let marks: React.ReactNode = null;
  if (width > 0 && n > 0 && chart.type !== 'pie') {
    const axis = (
      <>
        {ticks.map((t) => (
          <Line key={t} x1={left} x2={left + plotW} y1={yOf(t)} y2={yOf(t)} stroke={c.line} strokeWidth={1} />
        ))}
        {ticks.map((t) => (
          <SvgText key={`t${t}`} x={left - 4} y={yOf(t) + 3.5} fontSize={fontSize} fill={ink} textAnchor="end" {...face}>
            {formatGeneral(t)}
          </SvgText>
        ))}
      </>
    );
    if (chart.type === 'column') {
      const slot = plotW / n;
      const groupW = slot * 0.7;
      const barW = groupW / data.series.length;
      marks = (
        <>
          {axis}
          {data.labels.map((label, i) => (
            <SvgText key={`l${i}`} x={left + slot * (i + 0.5)} y={PAD.top + plotH + 14} fontSize={fontSize} fill={ink} textAnchor="middle" {...face}>
              {label.length > 8 ? `${label.slice(0, 7)}…` : label}
            </SvgText>
          ))}
          {data.series.map((s, k) =>
            s.values.map((v, i) => {
              const x = left + slot * i + (slot - groupW) / 2 + barW * k;
              return <Rect key={`${k}-${i}`} x={x} y={yOf(v)} width={Math.max(1, barW - 2)} height={Math.max(0, PAD.top + plotH - yOf(v))} fill={colours[k % colours.length]} rx={2} />;
            }),
          )}
        </>
      );
    } else if (chart.type === 'bar') {
      const slot = plotH / n;
      const groupH = slot * 0.7;
      const barH = groupH / data.series.length;
      const xOf = (v: number) => left + (Math.max(0, v) / max) * plotW;
      marks = (
        <>
          {ticks.map((t) => (
            <Line key={t} y1={PAD.top} y2={PAD.top + plotH} x1={xOf(t)} x2={xOf(t)} stroke={c.line} strokeWidth={1} />
          ))}
          {ticks.map((t) => (
            <SvgText key={`t${t}`} x={t === max ? xOf(t) + 4 : xOf(t)} y={PAD.top + plotH + 14} fontSize={fontSize} fill={ink} textAnchor={t === max ? 'end' : 'middle'} {...face}>
              {formatGeneral(t)}
            </SvgText>
          ))}
          {data.labels.map((label, i) => (
            <SvgText key={`l${i}`} x={left - 4} y={PAD.top + slot * (i + 0.5) + 3.5} fontSize={fontSize} fill={ink} textAnchor="end" {...face}>
              {label.length > 12 ? `${label.slice(0, 11)}…` : label}
            </SvgText>
          ))}
          {data.series.map((s, k) =>
            s.values.map((v, i) => {
              const y = PAD.top + slot * i + (slot - groupH) / 2 + barH * k;
              return <Rect key={`${k}-${i}`} x={left} y={y} width={Math.max(0, xOf(v) - left)} height={Math.max(1, barH - 2)} fill={colours[k % colours.length]} rx={2} />;
            }),
          )}
        </>
      );
    } else {
      // The first and last points sit in from the edges, so their labels are not cut off.
      const inset = n > 1 ? Math.min(plotW / 4, Math.max(14, longest * 3)) : 0;
      const step = n > 1 ? (plotW - 2 * inset) / (n - 1) : 0;
      const xOf = (i: number) => (n > 1 ? left + inset + step * i : left + plotW / 2);
      marks = (
        <>
          {axis}
          {data.labels.map((label, i) => (
            <SvgText key={`l${i}`} x={xOf(i)} y={PAD.top + plotH + 14} fontSize={fontSize} fill={ink} textAnchor="middle" {...face}>
              {label.length > 8 ? `${label.slice(0, 7)}…` : label}
            </SvgText>
          ))}
          {data.series.map((s, k) => (
            <Polyline key={k} points={s.values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ')} fill="none" stroke={colours[k % colours.length]} strokeWidth={2.5} strokeLinejoin="round" />
          ))}
          {data.series.map((s, k) => s.values.map((v, i) => <Circle key={`${k}-${i}`} cx={xOf(i)} cy={yOf(v)} r={3.5} fill={colours[k % colours.length]} />))}
        </>
      );
    }
  } else if (width > 0 && n > 0) {
    // A pie takes the first series only, as Excel does.
    const values = data.series[0]?.values ?? [];
    const total = values.reduce((a, b) => a + Math.max(0, b), 0) || 1;
    const r = Math.min(plotH, plotW) / 2;
    const cx = left + r + 4;
    const cy = PAD.top + plotH / 2;
    const wedges = wedgePaths(values, total, cx, cy, r).map((d, i) => <Path key={i} d={d} fill={colours[i % colours.length]} stroke={c.surface} strokeWidth={1.5} />);
    const legendX = cx + r + 14;
    marks = (
      <>
        {wedges}
        {data.labels.map((label, i) => (
          <Fragment key={label + i}>
            <Rect x={legendX} y={PAD.top + i * 15} width={9} height={9} fill={colours[i % colours.length]} rx={2} />
            <SvgText x={legendX + 13} y={PAD.top + i * 15 + 8} fontSize={fontSize} fill={ink} {...face}>
              {label}
            </SvgText>
          </Fragment>
        ))}
      </>
    );
  }

  return (
    <View testID={`chart-${chart.type}`} accessibilityLabel={`${chart.type} chart: ${data.title}`} onLayout={onLayout} style={[styles.panel, { height, backgroundColor: c.surface, borderColor: c.line }]}>
      {data.series.length > 1 ? (
        // Two or more series: the legend takes the title's place, as the names say what is drawn.
        <View style={styles.legend} accessibilityLabel={data.series.map((s) => s.name).join(', ')}>
          {data.series.map((s, k) => (
            <View key={`${s.name}-${k}`} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: colours[k % colours.length] }]} />
              <Text numberOfLines={1} style={[styles.legendText, { color: c.ink }]}>
                {s.name}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text numberOfLines={1} style={[styles.title, { color: c.ink }]}>
          {data.title}
        </Text>
      )}
      {width > 0 ? (
        <Svg width={width} height={height - 26}>
          {marks}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderTopWidth: 1, borderRadius: radius.sm, paddingHorizontal: 6 },
  title: { fontSize: 13, fontWeight: '700', textAlign: 'center', lineHeight: 26 },
  legend: { height: 26, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  swatch: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontSize: 12, fontWeight: '700' },
});
