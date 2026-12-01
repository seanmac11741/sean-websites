/**
 * The preview driver: the wiring every Tool Card preview shares.
 *
 * A preview only knows how to draw itself. The driver mounts one per preview
 * area of its kind, then tells it what to do as conditions change, using the
 * Showcase module's playback rule fed by an IntersectionObserver per card, the
 * page's `visibilitychange` and the `prefers-reduced-motion` query, and hover
 * on the card. It marks the area `data-live` (hiding the placeholder still
 * frame) once the preview has been told to draw.
 */
import { previewPlayback, type PreviewKind, type PreviewPlayback } from '../../lib/showcase';

export interface Preview {
  /**
   * Animate at `rate` times normal speed, picking up where it left off. Called
   * again with a new rate when hover changes, while already running.
   */
  start(rate: number): void;
  /** Stop animating and hold the current frame. */
  pause(): void;
  /** Draw a single still frame and never animate (reduced motion). */
  still(): void;
}

/** Builds a preview inside its preview area: append an element, draw nothing yet. */
export type MountPreview = (area: HTMLElement) => Preview;

const same = (a: PreviewPlayback | undefined, b: PreviewPlayback) =>
  a?.state === b.state && (a.state !== 'running' || b.state !== 'running' || a.rate === b.rate);

export function drivePreviews(kind: PreviewKind, mount: MountPreview): void {
  const areas = document.querySelectorAll<HTMLElement>(`[data-tool-preview="${kind}"]`);
  if (areas.length === 0) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const updates: (() => void)[] = [];

  areas.forEach((area) => {
    const card = area.closest<HTMLElement>('[data-tool-card]') ?? area;
    const preview = mount(area);
    let onScreen = false;
    let hovered = false;
    let current: PreviewPlayback | undefined;

    const update = () => {
      const next = previewPlayback({
        onScreen,
        tabVisible: document.visibilityState === 'visible',
        reducedMotion: reducedMotion.matches,
        hovered,
      });
      if (same(current, next)) return;
      // A still frame is drawn once; `paused` before anything ran stays the placeholder.
      if (next.state === 'still') preview.still();
      else if (next.state === 'running') preview.start(next.rate);
      else if (current) preview.pause();
      if (next.state !== 'paused') area.dataset.live = '';
      current = next.state === 'paused' && !current ? undefined : next;
    };
    updates.push(update);

    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(area);
    card.addEventListener('pointerenter', () => {
      hovered = true;
      update();
    });
    card.addEventListener('pointerleave', () => {
      hovered = false;
      update();
    });
    update();
  });

  const updateAll = () => updates.forEach((update) => update());
  document.addEventListener('visibilitychange', updateAll);
  reducedMotion.addEventListener('change', updateAll);
}
