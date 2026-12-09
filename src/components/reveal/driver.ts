/**
 * The Reveal driver: included once, from the Layout. Finds every element
 * marked `data-reveal="heading"` or `data-reveal="items"`, asks the reveal
 * rule what to do with it, and applies the answer with CSS transitions.
 *
 * - `leave`: nothing is touched.
 * - `on-enter`: what the rule says to `animate` (the element or its children)
 *   is held at `from` until what it says to `watch` (the element or its
 *   clipping parent) has entered view (`hasEntered`, checked on scroll and
 *   resize), then moves to `end`; once there its inline styles are removed, so
 *   it is as authored. With `holdArrivals`, children inserted while it waits
 *   (LatestPost's card arrives after a fetch) are held too; once it has played
 *   they are already shown and left alone.
 *
 * Turning reduced motion on mid-page shows everything still waiting at once.
 * `data-reveal="intro"` is pure CSS (`revealStyles`) and never reaches here.
 */
import { hasEntered, reveal, type Pose, type RevealKind } from '../../lib/reveal';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Held {
  /** The element whose entering view plays it. */
  watched: Element;
  /** Move to the end pose. */
  play: () => void;
  /** Show at once, no movement. */
  showNow: () => void;
}
let held: Held[] = [];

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

for (const el of document.querySelectorAll<HTMLElement>('[data-reveal="heading"], [data-reveal="items"]')) {
  const result = reveal({
    kind: el.dataset.reveal as RevealKind,
    alreadyShown: isOnScreen(el),
    reducedMotion: reducedMotion.matches,
  });
  if (result.action !== 'on-enter') continue;

  const targets = () =>
    result.animate === 'children' ? [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement) : [el];
  targets().forEach((t) => setPose(t, result.from));

  const arrivals = new MutationObserver((records) => {
    for (const { addedNodes } of records)
      for (const node of addedNodes) if (node instanceof HTMLElement && node.parentElement === el) setPose(node, result.from);
  });
  if (result.holdArrivals) arrivals.observe(el, { childList: true });

  held.push({
    watched: result.watch === 'parent' ? (el.parentElement ?? el) : el,
    play: () => {
      arrivals.disconnect();
      targets().forEach((t, i) => {
        const delay = i * result.stagger;
        t.style.transition = ['opacity', 'transform']
          .map((p) => `${p} ${result.duration}s ${result.ease} ${delay}s`)
          .join(', ');
        setPose(t, result.end);
        window.setTimeout(() => clear(t), (result.duration + delay) * 1000 + 50);
      });
    },
    showNow: () => {
      arrivals.disconnect();
      targets().forEach(clear);
    },
  });
}

/** Plays everything held whose watched element has entered view. */
function check() {
  if (held.length === 0) return;
  const viewportHeight = window.innerHeight;
  const atPageBottom = window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 1;
  held = held.filter((h) => {
    if (!hasEntered({ top: h.watched.getBoundingClientRect().top, viewportHeight, atPageBottom })) return true;
    h.play();
    return false;
  });
  if (held.length === 0) stop();
}

let queued = false;
function onScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    check();
  });
}

function stop() {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
}

if (held.length > 0) {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
}

reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  held.forEach((h) => h.showNow());
  held = [];
  stop();
});
