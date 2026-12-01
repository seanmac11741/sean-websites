/** A CSS `cubic-bezier(x1, y1, x2, y2)` curve's four control-point numbers. */
export type Curve = readonly [number, number, number, number];

/**
 * The easing function a CSS `cubic-bezier(...)` describes: progress through time (0..1)
 * in, progress of the value out. GSAP takes it as `ease`, so GSAP tweens move on exactly
 * the curve the CSS transitions use.
 */
export function cubicBezier([x1, y1, x2, y2]: Curve): (t: number) => number {
  // Each axis is B(s) = a s³ + b s² + c s, with s the curve parameter.
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const x = (s: number) => ((ax * s + bx) * s + cx) * s;
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  const y = (s: number) => ((ay * s + by) * s + cy) * s;

  // The parameter s whose x is the given time: Newton's method, then bisection if it stalls.
  function solve(time: number): number {
    let s = time;
    for (let i = 0; i < 8; i++) {
      const error = x(s) - time;
      if (Math.abs(error) < 1e-7) return s;
      const slope = dx(s);
      if (Math.abs(slope) < 1e-6) break;
      s -= error / slope;
    }
    let lo = 0;
    let hi = 1;
    s = time;
    while (hi - lo > 1e-7) {
      if (x(s) < time) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return s;
  }

  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return y(solve(t));
  };
}
