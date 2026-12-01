/**
 * The Showcase module: the one place that knows what the homepage shows.
 * Each part (the Presentations catalogue, the Tools catalogue, the preview
 * playback rule and the nav links to the homepage's sections) lives in its own
 * file here and is re-exported below.
 */
export { NAV_LINKS } from './nav';
export type { NavLink } from './nav';
export { PRESENTATIONS, showcasePresentations } from './presentations';
export type { Presentation, ShowcasedPresentations } from './presentations';
export { PREVIEW_KINDS, TOOLS } from './tools';
export type { PreviewKind, Tool } from './tools';
export { HOVER_RATE, NORMAL_RATE, previewPlayback } from './playback';
export type { PreviewConditions, PreviewPlayback } from './playback';
