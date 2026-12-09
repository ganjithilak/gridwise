import type { ProfileColour } from '@/progress/saved';

/**
 * The colours Cell can be. Blue is the app's own accent, which changes with light and
 * dark mode; the others are fixed, and dark enough for a white face in both.
 */
export const CELL_COLOURS: Record<ProfileColour, { body: string; edge: string; name: string } | null> = {
  blue: null,
  green: { body: '#1F9D6B', edge: '#147A51', name: 'Green' },
  orange: { body: '#E8590C', edge: '#B8440A', name: 'Orange' },
  pink: { body: '#D6336C', edge: '#A61E4D', name: 'Pink' },
  purple: { body: '#7C3AED', edge: '#5B21B6', name: 'Purple' },
};

/** Cell's original blue and rim (`assets/icon.png`). */
export const CELL_BLUE = { body: '#2F5BEA', edge: '#1E3FB8', name: 'Blue' };
