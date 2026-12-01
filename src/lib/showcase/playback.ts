/**
 * The preview playback rule: what a Tool Card's live preview should be doing,
 * given what the page knows about the card and the viewer.
 *
 * Pure. The preview driver feeds it from an IntersectionObserver per card,
 * `visibilitychange` and the `prefers-reduced-motion` query, and hands the
 * result to the preview.
 */

export interface PreviewConditions {
  /** The card is (at least partly) in the viewport. */
  onScreen: boolean;
  /** The tab is visible (`document.visibilityState === 'visible'`). */
  tabVisible: boolean;
  /** The viewer prefers reduced motion. */
  reducedMotion: boolean;
  /** The pointer is over the card. */
  hovered: boolean;
}

/**
 * `still`: one still frame, never animated. `paused`: hold the current frame
 * until it runs again. `running`: animate at `rate` times normal speed.
 */
export type PreviewPlayback =
  | { state: 'still' }
  | { state: 'paused' }
  | { state: 'running'; rate: number };

export const NORMAL_RATE = 1;
export const HOVER_RATE = 3;

export function previewPlayback({ onScreen, tabVisible, reducedMotion, hovered }: PreviewConditions): PreviewPlayback {
  if (reducedMotion) return { state: 'still' };
  if (!onScreen || !tabVisible) return { state: 'paused' };
  return { state: 'running', rate: hovered ? HOVER_RATE : NORMAL_RATE };
}
