import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
  Circle,
} from "react-native-svg";

import { useTheme } from "@/theme";

import { SkyDome } from "../env/SkyDome";
import { seeded } from "../geometry";
import { LOOKS } from "../looks";
import { usePrefs } from "../prefs";

interface Props {
  /**
   * `open`: the dome fills the upper screen (welcome, results, Games, Profile).
   * `quiet`: a faint band of grid at the very top only, so working screens stay clean.
   */
  variant?: "open" | "quiet";
}

/**
 * Gridwise's signature: every screen sits under the same spreadsheet-shaped sky as the
 * world. A dusk sky (the app palette's own colours) with the dome grid curving overhead,
 * adapted per screen. Purely decorative and drawn once; it never takes touches.
 *
 * Only on the Refined theme: Classic Farm keeps its plain screens.
 */
export function ScreenSky({ variant = "open" }: Props) {
  const c = useTheme();
  const theme = usePrefs((s) => s.theme);
  const [size, setSize] = useState({ w: 0, h: 0 });
  if (theme === "classic") return null;
  const look = LOOKS[theme];
  const light = c.bg.toUpperCase() === "#F6F4EF";
  // Each painted theme tints the sky with its own light: dusk blue, ember, moonlit indigo, frost...
  const top = light ? look.screenSky.light : look.screenSky.dark;
  const glow = look.screenSky.glow;
  const quiet = variant === "quiet";
  const { w, h } = size;
  // The horizon sits lower for open screens; quiet ones only show the top of the dome.
  const horizon = quiet ? h * 0.22 : h * 0.62;
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e) =>
        setSize({
          w: e.nativeEvent.layout.width,
          h: e.nativeEvent.layout.height,
        })
      }
    >
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id={`ss-${variant}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={top} />
              <Stop offset={quiet ? "0.3" : "0.7"} stopColor={c.bg} />
              <Stop offset="1" stopColor={c.bg} />
            </LinearGradient>
            <RadialGradient id={`ss-glow-${variant}`} cx="50%" cy="50%" r="50%">
              <Stop
                offset="0"
                stopColor={glow}
                stopOpacity={light ? 0.18 : 0.12}
              />
              <Stop offset="1" stopColor={glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill={`url(#ss-${variant})`} />
          {!quiet ? (
            <Circle
              cx={w * 0.5}
              cy={horizon}
              r={Math.max(w, h) * 0.5}
              fill={`url(#ss-glow-${variant})`}
            />
          ) : null}
          {look.weather !== "none" && !light ? (
            <Specks kind={look.weather} w={w} h={quiet ? h * 0.22 : h * 0.6} />
          ) : null}
          <SkyDome
            id={`ss-dome-${variant}`}
            width={w}
            horizon={horizon}
            zenith={quiet ? -h * 0.35 : -h * 0.2}
            labelsAt={quiet ? h * 0.06 : h * 0.16}
            strength={light ? 0.4 : quiet ? 0.4 : 0.5}
            tint={light ? "#5B7FA6" : "#FFFFFF"}
            labels={false}
          />
        </Svg>
      ) : null}
    </View>
  );
}

/**
 * A few of the theme's own specks in the sky behind a screen: stars, snow, petals or leaves.
 * Kept sparse and faint, so text over them stays easy to read.
 */
function Specks({ kind, w, h }: { kind: string; w: number; h: number }) {
  const rand = seeded(11);
  const n = Math.round((w * h) / (kind === "stars" ? 2400 : 7000));
  const colour = kind === "petals" ? "#FFC2D6" : kind === "leaves" ? "#E9A04A" : "#FFFFFF";
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const y = Math.pow(rand(), 1.4) * h;
        const x = rand() * w;
        const r = kind === "stars" ? (rand() > 0.9 ? 1.3 : 0.6 + rand() * 0.5) : 1 + rand() * 1.4;
        const o = (kind === "stars" ? 0.3 + rand() * 0.6 : 0.18 + rand() * 0.25) * (1 - y / h);
        return <Circle key={i} cx={x} cy={y} r={r} fill={colour} opacity={o} />;
      })}
    </>
  );
}
