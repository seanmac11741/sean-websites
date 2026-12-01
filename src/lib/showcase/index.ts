/**
 * The Showcase module: the one place that knows what the homepage shows.
 * Each part (the Presentations catalogue, and later the Tools catalogue and the
 * preview playback rule) lives in its own file here and is re-exported below.
 */
export { PRESENTATIONS, showcasePresentations } from './presentations';
export type { Presentation, ShowcasedPresentations } from './presentations';
