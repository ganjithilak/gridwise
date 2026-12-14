import type { ComponentType } from 'react';

import { FarmBackdrop, FarmForeground } from './env/Farm';
import { LOOKS, PAINTED_LOOKS, type PaintedLookId } from './looks';
import { usePrefs, type WorldThemeId } from './prefs';
import { RefinedFarmBackdrop } from './refined/Farmland';
import { RefinedFarmForeground } from './refined/Foreground';
import { applyScene } from './refined/paint';
import { RefinedCloudShape, RefinedSkyBackdrop } from './refined/Sky';
import { CloudShape, SkyBackdrop } from './Scenery';
import { BooksBackdrop, BooksFigureBody, BooksFigureHat, BooksForeground } from './scenes/books';
import { BrandBackdrop, BrandFigureBody, BrandFigureHat, BrandForeground } from './scenes/brand';
import { DataBackdrop, DataFigureBody, DataFigureHat, DataForeground } from './scenes/data';
import { BuildBackdrop, BuildFigureBody, BuildFigureHat, BuildForeground } from './scenes/build';
import type { WorldId } from '@/worlds/ids';

/**
 * A world theme: the art that differs between looks. Everything else (the camera, the roots,
 * the lessons, the ambient event clock, the gold interface, the app's logic) is shared, so a
 * new theme is a new set of drawings, never a copy of the app.
 *
 * Components that only change a little between themes (Cell, the plant, the scarecrow, the
 * birds) take a `refined` flag instead of being duplicated.
 */
export interface WorldArt {
  id: WorldThemeId;
  name: string;
  about: string;
  /** Painted shading without outlines, for characters that share one component. */
  refined: boolean;
  SkyBackdrop: ComponentType<{ width: number; height: number; skyPanel: number; horizon: number }>;
  CloudShape: ComponentType<{ w: number }>;
  FarmBackdrop: ComponentType<{ width: number; ground: number }>;
  FarmForeground: ComponentType<{ width: number; ground: number; lip: number }>;
  /** Who stands behind the fence, where the farm has its scarecrow. Left out, it is the scarecrow. */
  Figure?: { Body: ComponentType; Hat: ComponentType };
  /** Changes whenever the drawings do, for keying what has to be redrawn. */
  key: string;
}

/** The parts of the painting that belong to a world, not to a theme. The farm's are the theme's own. */
export interface Scene {
  Backdrop: WorldArt['FarmBackdrop'];
  Foreground: WorldArt['FarmForeground'];
  Figure: NonNullable<WorldArt['Figure']>;
}

export const SCENES: Record<Exclude<WorldId, 'farm'>, Scene> = {
  build: { Backdrop: BuildBackdrop, Foreground: BuildForeground, Figure: { Body: BuildFigureBody, Hat: BuildFigureHat } },
  books: { Backdrop: BooksBackdrop, Foreground: BooksForeground, Figure: { Body: BooksFigureBody, Hat: BooksFigureHat } },
  brand: { Backdrop: BrandBackdrop, Foreground: BrandForeground, Figure: { Body: BrandFigureBody, Hat: BrandFigureHat } },
  data: { Backdrop: DataBackdrop, Foreground: DataForeground, Figure: { Body: DataFigureBody, Hat: DataFigureHat } },
};

/** Every painted theme draws with the Refined art and its own paint box. */
const painted = (id: PaintedLookId): WorldArt => ({
  id,
  name: LOOKS[id].name,
  about: LOOKS[id].about,
  refined: true,
  SkyBackdrop: RefinedSkyBackdrop,
  CloudShape: RefinedCloudShape,
  FarmBackdrop: RefinedFarmBackdrop,
  FarmForeground: RefinedFarmForeground,
  key: id,
});

export const WORLD_ART: Record<WorldThemeId, WorldArt> = {
  ...(Object.fromEntries(PAINTED_LOOKS.map((id) => [id, painted(id)])) as Record<PaintedLookId, WorldArt>),
  classic: {
    id: 'classic',
    name: 'Classic Farm',
    about: 'The first prototype: bright, outlined, cartoon cel style.',
    refined: false,
    SkyBackdrop,
    CloudShape,
    FarmBackdrop,
    FarmForeground,
    key: 'classic',
  },
};

/** The art for a theme in a world: the theme's sky and light, the world's own place. */
export function artFor(theme: WorldThemeId, world: WorldId): WorldArt {
  if (world === 'farm') return WORLD_ART[theme];
  // Classic Farm is a drawing of the farm alone, so another world is always painted.
  const base = WORLD_ART[theme === 'classic' ? 'refined' : theme];
  const scene = SCENES[world];
  return { ...base, FarmBackdrop: scene.Backdrop, FarmForeground: scene.Foreground, Figure: scene.Figure, key: `${base.id}-${world}` };
}

/** Fills the painted themes' paint box for a theme. Classic Farm has its own colours and leaves it alone. */
export function paintFor(id: WorldThemeId) {
  if (id !== 'classic') applyScene(id, { ...LOOKS[id].scene, weather: LOOKS[id].weather === 'none' ? '' : LOOKS[id].weather });
}

/**
 * The art for the chosen theme. The paint box is filled here, before anything is drawn, so
 * the drawings (keyed by the theme where they are placed) come out in the theme's colours.
 */
export function useWorldArt(): WorldArt {
  const theme = usePrefs((s) => s.theme);
  const world = usePrefs((s) => s.world);
  const art = artFor(theme, world);
  paintFor(art.id);
  return art;
}
