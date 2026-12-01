/**
 * Sky ambiance for the flowstate timer.
 *
 * The star field has two moods: night while focusing, dawn while on a break.
 * "What night looks like" and "what dawn looks like" are each stated once here,
 * so the two transitions are mirror images of one another.
 *
 * The controller is pure: every side effect (painting the canvas, running the
 * auto-rotation loop, tweening a number over time, handing pointer events to the
 * canvas) is injected, so the page owns canvas/gsap and this module owns the rules.
 */

/** Fully dark sky — focus mode. */
export const NIGHT = 0;
/** Fully lit sky — break mode. */
export const DAWN = 1;

const NIGHT_RGB = [10, 10, 15] as const;
const DAWN_RGB = [35, 30, 50] as const;
const DAWN_STAR_FADE = 0.4;

/** Background colour of the sky at a given dawn amount (0 = night, 1 = dawn). */
export function skyColor(dawnAmount: number): string {
  const [r, g, b] = NIGHT_RGB.map((from, i) =>
    Math.round(from + dawnAmount * (DAWN_RGB[i] - from)),
  );
  return `rgb(${r}, ${g}, ${b})`;
}

/** Opacity stars and constellation lines are drawn at, at a given dawn amount. */
export function starAlpha(dawnAmount: number): number {
  return 1 - dawnAmount * DAWN_STAR_FADE;
}

export interface AmbianceEffects {
  /** Repaint the star field using the controller's current amount. */
  render(): void;
  /** Begin the slow automatic sky rotation. Idempotent. */
  startRotation(): void;
  /** Halt the automatic sky rotation. */
  stopRotation(): void;
  /** true = the canvas takes pointer events (drag the sky); false = the page does. */
  setSkyInteractive(interactive: boolean): void;
  /**
   * Tween a value from `from` to `to`, calling `onUpdate` on every frame.
   * Must cancel any tween it already has in flight, so a fast break↔focus
   * toggle cannot leave two of them fighting over the sky.
   */
  animate(from: number, to: number, onUpdate: (value: number) => void): void;
}

export interface AmbianceOptions {
  /** false applies the mode in one step, with no tween. Defaults to true. */
  animated?: boolean;
}

export interface Ambiance {
  /** How lit the sky currently is, between NIGHT and DAWN. */
  readonly dawnAmount: number;
  /** Move the sky to night and give the page back its pointer events. */
  toFocus(options?: AmbianceOptions): void;
  /** Move the sky to dawn and let the viewer drag it. */
  toBreak(options?: AmbianceOptions): void;
}

export function createAmbiance(effects: AmbianceEffects): Ambiance {
  let dawnAmount: number = NIGHT;

  function transition(target: number, { animated = true }: AmbianceOptions) {
    if (!animated) {
      dawnAmount = target;
      effects.render();
      return;
    }
    effects.animate(dawnAmount, target, (value) => {
      dawnAmount = value;
      effects.render();
    });
  }

  return {
    get dawnAmount() {
      return dawnAmount;
    },

    // Both modes settle the same way: pointer events, then rotation, then the
    // sky itself. Rotation is resumed before the focus transition rather than
    // after it, so the sky keeps drifting while it darkens.
    toFocus(options = {}) {
      effects.setSkyInteractive(false);
      effects.startRotation();
      transition(NIGHT, options);
    },

    toBreak(options = {}) {
      effects.setSkyInteractive(true);
      effects.stopRotation();
      transition(DAWN, options);
    },
  };
}

// === The star field ===
// What the sky looks like (its stars and how they project onto the screen) is
// stated once here, so the timer page and its Tool Card preview draw the same sky.

/** Declination of Polaris, the pole the sky turns around (radians, ~89.26°). */
export const POLARIS_DEC = 1.558;

/** A constellation star: position (radians) and apparent magnitude (smaller is brighter). */
export interface Star {
  ra: number;
  dec: number;
  mag: number;
}

export interface Constellation {
  name: string;
  stars: Star[];
  /** Pairs of indices into `stars` joined by a line. */
  lines: number[][];
}

// Helper: hours → radians, degrees → radians
const h2r = (h: number) => (h / 24) * Math.PI * 2;
const d2r = (d: number) => (d / 180) * Math.PI;

/** The named constellations the sky is drawn with (RA/Dec in radians, northern sky). */
export const CONSTELLATIONS: readonly Constellation[] = [
  {
    name: 'Ursa Major',
    stars: [
      { ra: h2r(11.06), dec: d2r(61.75), mag: 1.8 },  // Dubhe
      { ra: h2r(11.03), dec: d2r(56.38), mag: 2.4 },  // Merak
      { ra: h2r(11.90), dec: d2r(53.69), mag: 2.4 },  // Phecda
      { ra: h2r(12.26), dec: d2r(57.03), mag: 3.3 },  // Megrez
      { ra: h2r(12.90), dec: d2r(55.96), mag: 1.8 },  // Alioth
      { ra: h2r(13.40), dec: d2r(54.93), mag: 2.1 },  // Mizar
      { ra: h2r(13.79), dec: d2r(49.31), mag: 1.9 },  // Alkaid
    ],
    lines: [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]],
  },
  {
    name: 'Orion',
    stars: [
      { ra: h2r(5.92), dec: d2r(7.41), mag: 0.5 },   // Betelgeuse
      { ra: h2r(5.24), dec: d2r(-8.20), mag: 0.2 },   // Rigel
      { ra: h2r(5.42), dec: d2r(6.35), mag: 1.6 },    // Bellatrix
      { ra: h2r(5.53), dec: d2r(-0.30), mag: 2.1 },   // Mintaka
      { ra: h2r(5.60), dec: d2r(-1.20), mag: 1.7 },   // Alnilam
      { ra: h2r(5.68), dec: d2r(-1.94), mag: 2.2 },   // Alnitak
      { ra: h2r(5.80), dec: d2r(-9.67), mag: 2.1 },   // Saiph
    ],
    lines: [[0,2],[2,3],[3,4],[4,5],[5,6],[6,1],[1,5],[0,4]],
  },
  {
    name: 'Cassiopeia',
    stars: [
      { ra: h2r(0.68), dec: d2r(56.54), mag: 2.2 },   // Schedar
      { ra: h2r(0.15), dec: d2r(59.15), mag: 2.3 },   // Caph
      { ra: h2r(0.95), dec: d2r(60.72), mag: 2.5 },   // Gamma Cas
      { ra: h2r(1.43), dec: d2r(60.24), mag: 2.7 },   // Ruchbah
      { ra: h2r(1.91), dec: d2r(63.67), mag: 3.4 },   // Segin
    ],
    lines: [[1,0],[0,2],[2,3],[3,4]],
  },
  {
    name: 'Cygnus',
    stars: [
      { ra: h2r(20.69), dec: d2r(45.28), mag: 1.3 },  // Deneb
      { ra: h2r(20.37), dec: d2r(40.26), mag: 2.5 },  // Sadr
      { ra: h2r(19.51), dec: d2r(27.96), mag: 3.1 },  // Albireo
      { ra: h2r(20.77), dec: d2r(33.97), mag: 2.9 },  // Gienah
      { ra: h2r(19.75), dec: d2r(45.13), mag: 2.5 },  // Delta Cyg
    ],
    lines: [[0,1],[1,2],[3,1],[1,4]],
  },
  {
    name: 'Leo',
    stars: [
      { ra: h2r(10.14), dec: d2r(11.97), mag: 1.4 },  // Regulus
      { ra: h2r(10.33), dec: d2r(19.84), mag: 2.1 },  // Algieba
      { ra: h2r(11.24), dec: d2r(20.52), mag: 2.6 },  // Zosma
      { ra: h2r(11.82), dec: d2r(14.57), mag: 2.1 },  // Denebola
      { ra: h2r(9.76), dec: d2r(23.77), mag: 3.0 },   // Ras Elased
      { ra: h2r(10.17), dec: d2r(23.42), mag: 3.5 },  // Adhafera
    ],
    lines: [[0,1],[1,2],[2,3],[1,5],[5,4]],
  },
  {
    name: 'Lyra',
    stars: [
      { ra: h2r(18.62), dec: d2r(38.78), mag: 0.0 },  // Vega
      { ra: h2r(18.98), dec: d2r(32.69), mag: 3.3 },  // Sheliak
      { ra: h2r(18.83), dec: d2r(33.36), mag: 3.5 },  // Sulafat
      { ra: h2r(18.75), dec: d2r(37.60), mag: 4.2 },  // Delta2 Lyr
      { ra: h2r(18.91), dec: d2r(36.90), mag: 4.3 },  // Zeta1 Lyr
    ],
    lines: [[0,3],[3,4],[4,1],[1,2],[2,3]],
  },
  {
    name: 'Gemini',
    stars: [
      { ra: h2r(7.76), dec: d2r(28.03), mag: 1.6 },   // Pollux
      { ra: h2r(7.58), dec: d2r(31.89), mag: 1.9 },   // Castor
      { ra: h2r(6.63), dec: d2r(16.40), mag: 3.1 },   // Tejat
      { ra: h2r(7.07), dec: d2r(20.57), mag: 2.9 },   // Mebsuta
      { ra: h2r(6.38), dec: d2r(22.51), mag: 3.6 },   // Propus
      { ra: h2r(6.73), dec: d2r(25.13), mag: 3.2 },   // Wasat precursor
    ],
    lines: [[0,3],[3,2],[1,5],[5,4],[0,1]],
  },
  {
    name: 'Bootes',
    stars: [
      { ra: h2r(14.26), dec: d2r(19.18), mag: -0.1 }, // Arcturus
      { ra: h2r(14.53), dec: d2r(38.31), mag: 3.5 },  // Nekkar
      { ra: h2r(15.03), dec: d2r(40.39), mag: 3.0 },  // Seginus
      { ra: h2r(14.75), dec: d2r(27.07), mag: 2.7 },  // Izar
      { ra: h2r(15.26), dec: d2r(33.31), mag: 3.8 },  // Muphrid area
    ],
    lines: [[0,3],[3,4],[4,2],[2,1],[1,0]],
  },
  {
    name: 'Draco',
    stars: [
      { ra: h2r(17.94), dec: d2r(51.49), mag: 2.2 },  // Eltanin
      { ra: h2r(17.51), dec: d2r(52.30), mag: 2.7 },  // Rastaban
      { ra: h2r(16.40), dec: d2r(61.51), mag: 3.1 },  // Altais area
      { ra: h2r(15.42), dec: d2r(58.97), mag: 2.2 },  // Thuban area
      { ra: h2r(14.07), dec: d2r(64.38), mag: 3.8 },
      { ra: h2r(12.56), dec: d2r(69.79), mag: 3.3 },
      { ra: h2r(11.52), dec: d2r(69.33), mag: 3.1 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],
  },
  {
    name: 'Auriga',
    stars: [
      { ra: h2r(5.28), dec: d2r(46.00), mag: 0.1 },   // Capella
      { ra: h2r(5.99), dec: d2r(44.95), mag: 2.7 },   // Menkalinan
      { ra: h2r(5.99), dec: d2r(37.21), mag: 2.6 },   // Mahasim
      { ra: h2r(5.47), dec: d2r(41.23), mag: 3.2 },   // Theta Aur
      { ra: h2r(5.03), dec: d2r(43.82), mag: 2.9 },   // Iota Aur
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,0]],
  },
  {
    name: 'Perseus',
    stars: [
      { ra: h2r(3.41), dec: d2r(49.86), mag: 1.8 },   // Mirfak
      { ra: h2r(3.14), dec: d2r(40.96), mag: 2.1 },   // Algol
      { ra: h2r(3.08), dec: d2r(53.51), mag: 2.9 },   // Delta Per
      { ra: h2r(3.72), dec: d2r(47.79), mag: 3.0 },   // Gamma Per
      { ra: h2r(3.98), dec: d2r(40.01), mag: 3.8 },   // Eps Per
    ],
    lines: [[0,2],[0,3],[3,4],[0,1]],
  },
  {
    name: 'Corona Borealis',
    stars: [
      { ra: h2r(15.58), dec: d2r(26.71), mag: 2.2 },  // Alphecca
      { ra: h2r(15.71), dec: d2r(29.11), mag: 3.7 },
      { ra: h2r(15.46), dec: d2r(29.15), mag: 3.8 },
      { ra: h2r(15.83), dec: d2r(26.30), mag: 4.0 },
      { ra: h2r(15.36), dec: d2r(31.36), mag: 4.1 },
    ],
    lines: [[4,2],[2,0],[0,1],[1,3]],
  },
  {
    name: 'Ursa Minor',
    stars: [
      { ra: h2r(2.53), dec: d2r(89.26), mag: 2.0 },   // Polaris
      { ra: h2r(17.10), dec: d2r(86.59), mag: 4.3 },   // Yildun
      { ra: h2r(16.77), dec: d2r(82.04), mag: 4.2 },   // Epsilon UMi
      { ra: h2r(15.73), dec: d2r(77.79), mag: 3.0 },   // Zeta UMi
      { ra: h2r(14.85), dec: d2r(74.16), mag: 2.1 },   // Kochab
      { ra: h2r(14.18), dec: d2r(75.70), mag: 3.0 },   // Pherkad
      { ra: h2r(16.29), dec: d2r(75.76), mag: 4.2 },   // Eta UMi
    ],
    lines: [[0,1],[1,2],[2,3],[3,6],[6,4],[4,5],[5,3]],
  },
];

/** A faint filler star: position (radians), radius (px) and opacity. */
export interface BackgroundStar {
  ra: number;
  dec: number;
  r: number;
  a: number;
}

/** The faint filler stars scattered over the northern sky, drawn from `random` (0 ≤ x < 1). */
export function backgroundStars(random: () => number): BackgroundStar[] {
  return Array.from({ length: 400 }, () => ({
    ra: random() * Math.PI * 2,
    dec: random() * (Math.PI / 2),
    r: random() * 1.2 + 0.3,
    a: random() * 0.6 + 0.2,
  }));
}

/** How the sky is looked at: canvas size (px), pixels per sky unit, and how far it has turned (radians). */
export interface SkyView {
  width: number;
  height: number;
  scale: number;
  rotation: number;
}

/** Where a star at (ra, dec) lands on the canvas, or null when it's too far from the pole to project. */
export function projectStar(ra: number, dec: number, view: SkyView): { px: number; py: number } | null {
  const raOff = ra - view.rotation;
  const cosDec = Math.cos(dec);
  const sinDec = Math.sin(dec);
  const cosCDec = Math.cos(POLARIS_DEC);
  const sinCDec = Math.sin(POLARIS_DEC);
  const cosRa = Math.cos(raOff);

  const denom = sinCDec * sinDec + cosCDec * cosDec * cosRa;
  if (denom < 0.05) return null; // behind the projection

  const k = 1 / denom;
  const sx = k * cosDec * Math.sin(raOff);
  const sy = k * (cosCDec * sinDec - sinCDec * cosDec * cosRa);
  return { px: view.width / 2 + sx * view.scale, py: view.height / 2 - sy * view.scale };
}

/** How fast the sky drifts on its own, in radians per millisecond (very slow). */
export const ROTATION_SPEED = 0.00003;

/** The part of a 2D canvas context the sky is painted with. */
export type SkyCanvas = Pick<
  CanvasRenderingContext2D,
  'fillStyle' | 'strokeStyle' | 'lineWidth' | 'fillRect' | 'beginPath' | 'arc' | 'fill' | 'moveTo' | 'lineTo' | 'stroke'
>;

const magnitudeToRadius = (mag: number) => Math.max(1, 4 - mag * 0.8);

/**
 * Paints the whole sky: the sky colour, the background stars, the constellation
 * stars and their lines, all as lit as `dawnAmount` says.
 */
export function paintSky(
  canvas: SkyCanvas,
  view: SkyView,
  dawnAmount: number,
  background: readonly BackgroundStar[],
): void {
  canvas.fillStyle = skyColor(dawnAmount);
  canvas.fillRect(0, 0, view.width, view.height);

  const alpha = starAlpha(dawnAmount);
  const dot = (ra: number, dec: number, radius: number, opacity: number) => {
    const p = projectStar(ra, dec, view);
    if (!p) return;
    canvas.beginPath();
    canvas.arc(p.px, p.py, radius, 0, Math.PI * 2);
    canvas.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    canvas.fill();
  };

  for (const s of background) dot(s.ra, s.dec, s.r, s.a * alpha);
  for (const c of CONSTELLATIONS) for (const s of c.stars) dot(s.ra, s.dec, magnitudeToRadius(s.mag), alpha);

  canvas.strokeStyle = `rgba(255, 255, 255, ${0.15 * alpha})`;
  canvas.lineWidth = 0.8;
  for (const c of CONSTELLATIONS) {
    for (const [from, to] of c.lines) {
      const a = projectStar(c.stars[from].ra, c.stars[from].dec, view);
      const b = projectStar(c.stars[to].ra, c.stars[to].dec, view);
      if (!a || !b) continue;
      canvas.beginPath();
      canvas.moveTo(a.px, a.py);
      canvas.lineTo(b.px, b.py);
      canvas.stroke();
    }
  }
}
