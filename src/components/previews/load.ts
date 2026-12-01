/**
 * Loads the live previews after the page content: once the page has loaded,
 * each preview kind on the page is fetched as its own chunk and handed to the
 * driver. A preview module default-exports its `MountPreview`.
 */
import type { PreviewKind } from '../../lib/showcase';
import { drivePreviews, type MountPreview } from './driver';

const PREVIEWS: Partial<Record<PreviewKind, () => Promise<{ default: MountPreview }>>> = {
  cube: () => import('./cube'),
  royale: () => import('./royale'),
  stars: () => import('./stars'),
};

function loadPreviews() {
  for (const [kind, load] of Object.entries(PREVIEWS) as [PreviewKind, () => Promise<{ default: MountPreview }>][]) {
    if (!document.querySelector(`[data-tool-preview="${kind}"]`)) continue;
    load().then(({ default: mount }) => drivePreviews(kind, mount));
  }
}

export function loadPreviewsAfterContent() {
  if (document.readyState === 'complete') loadPreviews();
  else window.addEventListener('load', loadPreviews, { once: true });
}
