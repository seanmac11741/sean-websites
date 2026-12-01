/**
 * The Showcase module: the one place that knows what the homepage shows.
 * Each part (the Presentations catalogue, the Tools catalogue, and later the
 * preview playback rule) lives in its own file here and is re-exported below.
 */
export { PRESENTATIONS, showcasePresentations } from './presentations';
export type { Presentation, ShowcasedPresentations } from './presentations';
export { PREVIEW_KINDS, TOOLS } from './tools';
export type { PreviewKind, Tool } from './tools';
