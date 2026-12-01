/**
 * How each Colour is painted, as a CSS hex colour. The Cube module only says
 * which Colour is where; every renderer of it (the Speed Cubing page's three.js
 * cube, the Tool Card's CSS cube and its still frame) paints from here.
 */
import type { Colour } from './cube';

export const PAINT: Readonly<Record<Colour, string>> = {
  yellow: '#ffd500',
  white: '#f4f4f4',
  green: '#009e60',
  blue: '#0051ba',
  orange: '#ff5800',
  red: '#c41e3a',
};
