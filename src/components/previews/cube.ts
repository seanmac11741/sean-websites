/**
 * The Speed Cubing preview: a CSS 3D cube doing a random face turn every couple
 * of seconds. No three.js — each Sticker of the Cube module is a positioned div.
 *
 * Turns come from the Scramble module. A turn is animated by rotating a pivot
 * holding that layer's Stickers; when it ends the move is applied to the Cube
 * model and the cube redrawn from it, so the drawing never drifts.
 */
import { applyMoves, parseMove, solvedCube, type Axis, type Colour, type Cube, type Turn, type Vec } from '../../lib/speed-cubing/cube';
import { easeTurn } from '../../lib/speed-cubing/ease';
import { scramble } from '../../lib/speed-cubing/scramble';
import type { MountPreview } from './driver';

/** How each Colour is drawn, matching the Speed Cubing page. */
const PAINT: Record<Colour, string> = {
  yellow: '#ffd500',
  white: '#f4f4f4',
  green: '#009e60',
  blue: '#0051ba',
  orange: '#ff5800',
  red: '#c41e3a',
};

const BODY = '#0A0A0F';
/** Milliseconds at normal rate: a pause, then a turn — one turn every couple of seconds. */
const WAIT = 1500;
const TURN = 450;
/** Random turns already made when the preview first draws, so it starts mixed. */
const MIXED = 20;

/** A length in Sticker widths (`--s`, set from the preview area's height). */
const len = (n: number) => `calc(var(--s) * ${n})`;

/**
 * The CSS transform for a model rotation of `degrees` about `axis` (right-hand
 * rule). CSS has y pointing down, which reverses the sense of turns about x and z.
 */
const rotate = (axis: Axis, degrees: number) =>
  axis === 0 ? `rotateX(${-degrees}deg)` : axis === 1 ? `rotateY(${degrees}deg)` : `rotateZ(${-degrees}deg)`;

/** Turns a square facing the viewer to face along `normal`. */
function facing([x, y, z]: Vec): string {
  if (x) return `rotateY(${x * 90}deg)`;
  if (y) return `rotateX(${y * 90}deg)`;
  return z < 0 ? 'rotateY(180deg)' : '';
}

/** Places a square centred at `centre` (model units, y up) facing along `normal`. */
const place = ([x, y, z]: Vec, normal: Vec) => `translate3d(${len(x)}, ${len(-y)}, ${len(z)}) ${facing(normal)}`;

function square(size: number, transform: string, background: string): HTMLElement {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;left:0;top:0;width:${len(size)};height:${len(size)};margin:${len(-size / 2)};
    box-sizing:border-box;transform:${transform};background:${background};`;
  return el;
}

const group = (transform = '') => {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;left:0;top:0;transform-style:preserve-3d;transform:${transform};`;
  return el;
};

/** The random face turns to come, drawn from the Scramble module a batch at a time. */
function randomTurns(): () => string {
  let queue: string[] = [];
  return () => {
    if (queue.length === 0) queue = scramble(Math.random);
    return queue.shift()!;
  };
}

const mountCube: MountPreview = (area) => {
  const scene = document.createElement('div');
  scene.style.cssText =
    'position:absolute;inset:0;container-type:size;perspective:700px;display:flex;align-items:center;justify-content:center;';
  const root = group('rotateX(-28deg) rotateY(-38deg)');
  root.style.position = 'relative';
  root.style.setProperty('--s', '14cqh');
  scene.append(root);
  area.append(scene);

  const nextMove = randomTurns();
  let cube: Cube = applyMoves(solvedCube(), Array.from({ length: MIXED }, nextMove).join(' '));

  /** Redraws the cube from the model, with `turn`'s layer on a pivot (returned) when one is under way. */
  function draw(turn?: Turn): HTMLElement | undefined {
    const pivot = turn && group();
    const still = group();
    for (const { position, normal, colour } of cube.stickers) {
      const centre: Vec = [position[0] + normal[0] / 2, position[1] + normal[1] / 2, position[2] + normal[2] / 2];
      const sticker = square(1, place(centre, normal), PAINT[colour]);
      sticker.style.border = `${len(0.07)} solid ${BODY}`;
      sticker.style.borderRadius = len(0.12);
      (pivot && turn.layers.includes(position[turn.axis]) ? pivot : still).append(sticker);
    }
    if (pivot && turn) {
      // Dark caps where the turning layer meets the rest, so the cube never looks hollow.
      const boundary = [0, 0, 0] as [number, number, number];
      boundary[turn.axis] = turn.layers[0] / 2;
      const normal = [0, 0, 0] as [number, number, number];
      normal[turn.axis] = 1;
      pivot.append(square(3, place(boundary, normal), BODY));
      still.append(square(3, place(boundary, normal), BODY));
    }
    root.replaceChildren(still, ...(pivot ? [pivot] : []));
    return pivot;
  }

  let rate = 1;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let turning: { move: string; turn: Turn; pivot: HTMLElement } | undefined;
  let drawn = false;

  function tick(now: number) {
    elapsed += (now - last) * rate;
    last = now;
    if (!turning && elapsed >= WAIT) {
      const move = nextMove();
      const turn = parseMove(move);
      turning = { move, turn, pivot: draw(turn)! };
      elapsed = 0;
    }
    if (turning) {
      const progress = Math.min(elapsed / TURN, 1);
      turning.pivot.style.transform = rotate(turning.turn.axis, easeTurn(progress) * turning.turn.quarters * 90);
      if (progress >= 1) {
        cube = applyMoves(cube, turning.move);
        turning = undefined;
        elapsed = 0;
        draw();
      }
    }
    frame = requestAnimationFrame(tick);
  }

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  return {
    start(next) {
      rate = next;
      if (!drawn) {
        draw();
        drawn = true;
      }
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    pause: stop,
    still() {
      stop();
      // A turn under way is dropped: the model hasn't taken it yet.
      turning = undefined;
      elapsed = 0;
      draw();
      drawn = true;
    },
  };
};

export default mountCube;
