/**
 * The Presentations catalogue: Sean's talks, and which one the homepage features.
 * Add a future talk by adding one entry to PRESENTATIONS; `showcasePresentations`
 * sorts out the featured talk and the earlier ones.
 */
export type Presentation = {
  title: string;
  event: string;
  /** The event's public page. The event name is a link only when this is set. */
  eventLink?: string;
  /** ISO day, e.g. '2026-12-07'. */
  date: string;
  description: string;
  /** The deck, stored in its `/edit?usp=sharing` form. */
  link: string;
  videoLink?: string;
  /** Title slide under /images/presentations/. */
  image: string;
};

export type ShowcasedPresentations = {
  /** The newest talk by date; undefined for an empty catalogue. */
  featured: Presentation | undefined;
  /** Every other talk, newest first. */
  previous: Presentation[];
};

export const PRESENTATIONS: readonly Presentation[] = [
  {
    title: 'Technical Communication',
    event: 'I&TLC 2026 · UW–Madison',
    eventLink: 'https://itlc.it.wisc.edu/',
    date: '2026-12-07',
    description: 'Communicating complex technical ideas in a way that makes sense to decision-makers.',
    link: 'https://docs.google.com/presentation/d/12a5Ze6Yr4eb2A_NkeJZTaOK03bEEJt4_mpW7Css_-rE/edit?usp=sharing',
    image: '/images/presentations/ITLC-2026-Technical-Communication-Title-Slide.jpg',
  },
  {
    title: 'Building an AI Tutor With Google Tools',
    event: '2026 IT Professionals Conference',
    date: '2026-05-29',
    description: 'A repeatable, model-agnostic approach to using AI tools effectively.',
    link: 'https://docs.google.com/presentation/d/1wJ2-CoKFZ-7xTK5UpJ3VC8nd03pE_bhu1Pps9IyScvc/edit?usp=sharing',
    videoLink: 'https://www.youtube.com/watch?v=Jz_nzVF0PRY',
    image: '/images/presentations/2026-IT-Professionals-Conference-Title-Slide.jpg',
  },
  {
    title: 'Adding Guardrails to AI with GitHub Copilot',
    event: 'Alliance 2026',
    date: '2026-03-09',
    description: 'Using AI effectively and safely in the Filesystem',
    link: 'https://docs.google.com/presentation/d/1L3efRCwZOOlnf-U4ySECNgPCVpKw4jQ6TgGtBLooF0g/edit?usp=sharing',
    image: '/images/presentations/AllianceTitleSlide2026.jpg',
  },
];

/** The newest talk as `featured`, then the rest newest first. ISO days sort as strings. */
export function showcasePresentations(catalogue: readonly Presentation[]): ShowcasedPresentations {
  const [featured, ...previous] = [...catalogue].sort((a, b) => b.date.localeCompare(a.date));
  return { featured, previous };
}
