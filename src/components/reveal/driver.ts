/**
 * The Reveal driver: included once, from the Layout. Finds every element
 * marked `data-reveal="heading"` or `data-reveal="items"`, asks the reveal
 * rule what to do with it, and applies the answer with CSS transitions.
 *
 * - `leave`: nothing is touched.
 * - `on-enter`: the element (or, for `items`, each child) is held at the rule's
 *   `from` pose until an IntersectionObserver sees it (a heading: its clipping parent) enter view, then moves to
 *   `end`; once there its inline styles are removed, so it is as authored.
 *   Items inserted later (LatestPost's card arrives after a fetch) are held too
 *   while their group is still waiting; once it has revealed they are already
 *   shown and left alone.
 *
 * Turning reduced motion on mid-page shows everything still waiting at once.
 * `data-reveal="intro"` is pure CSS (`introStyles`) and never reaches here.
 */
import { reveal, REVEAL_TIMING, type Pose, type RevealKind } from '../../lib/reveal';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Waiting {
  reveal: () => void;
  /** Show everything at once, no movement. */
  release: () => void;
}
/** What each observed element releases when it enters view. */
const waiting = new Map<Element, Waiting[]>();

function targetsOf(el: HTMLElement, kind: RevealKind): HTMLElement[] {
  return kind === 'items' ? [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement) : [el];
}

function setPose(el: HTMLElement, { opacity, transform }: Pose) {
  el.style.opacity = String(opacity);
  el.style.transform = transform;
}

function clear(el: HTMLElement) {
  el.style.removeProperty('opacity');
  el.style.removeProperty('transform');
  el.style.removeProperty('transition');
}

function isOnScreen(el: Element): boolean {
  const { top, bottom } = el.getBoundingClientRect();
  return top < window.innerHeight && bottom > 0;
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      waiting.get(entry.target)?.forEach((w) => w.reveal());
      waiting.delete(entry.target);
    }
  },
  { rootMargin: `0px 0px -${REVEAL_TIMING.enterAt * 100}% 0px` },
);

for (const el of document.querySelectorAll<HTMLElement>('[data-reveal="heading"], [data-reveal="items"]')) {
  const kind = el.dataset.reveal as RevealKind;
  const result = reveal({ kind, alreadyShown: isOnScreen(el), reducedMotion: reducedMotion.matches });
  if (result.action !== 'on-enter') continue;

  targetsOf(el, kind).forEach((t) => setPose(t, result.from));
  // A heading held below its clipping parent is never seen to intersect, so watch the parent.
  const trigger = kind === 'heading' ? (el.parentElement ?? el) : el;

  // Items that arrive while the group waits start where their siblings do.
  const arrivals = new MutationObserver((records) => {
    for (const { addedNodes } of records)
      for (const node of addedNodes) if (node instanceof HTMLElement && node.parentElement === el) setPose(node, result.from);
  });
  if (kind === 'items') arrivals.observe(el, { childList: true });

  const entry: Waiting = {
    reveal: () => {
      arrivals.disconnect();
      targetsOf(el, kind).forEach((t, i) => {
        const delay = i * result.stagger;
        t.style.transition = ['opacity', 'transform']
          .map((p) => `${p} ${result.duration}s ${result.ease} ${delay}s`)
          .join(', ');
        setPose(t, result.end);
        window.setTimeout(() => clear(t), (result.duration + delay) * 1000 + 50);
      });
    },
    release: () => {
      arrivals.disconnect();
      targetsOf(el, kind).forEach(clear);
    },
  };
  waiting.set(trigger, [...(waiting.get(trigger) ?? []), entry]);
  observer.observe(trigger);
}

reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  for (const [trigger, entries] of waiting) {
    observer.unobserve(trigger);
    entries.forEach((w) => w.release());
  }
  waiting.clear();
});
