import { describe, expect, it } from 'vitest';
import { PRESENTATIONS, showcasePresentations, type Presentation } from '../../src/lib/showcase/presentations';

const talk = (title: string, date: string, extra: Partial<Presentation> = {}): Presentation => ({
  title,
  event: `${title} event`,
  date,
  description: `${title} description`,
  link: `https://example.com/${title}`,
  image: `/images/presentations/${title}.jpg`,
  ...extra,
});

describe('which talks the Presentations section shows', () => {
  it('features the newest talk by date and lists the rest newest first', () => {
    const { featured, previous } = showcasePresentations([
      talk('march', '2026-03-09'),
      talk('december', '2026-12-07'),
      talk('may', '2026-05-29'),
      talk('january', '2025-01-15'),
    ]);

    expect(featured?.title).toBe('december');
    expect(previous.map((p) => p.title)).toEqual(['may', 'march', 'january']);
  });

  it('gives no featured talk and no previous talks for an empty catalogue', () => {
    expect(showcasePresentations([])).toEqual({ featured: undefined, previous: [] });
  });

  it('carries an event link through, and leaves it absent on talks without one', () => {
    const { featured, previous } = showcasePresentations([
      talk('older', '2026-01-01'),
      talk('newer', '2026-02-01', { eventLink: 'https://conference.example.com/' }),
    ]);

    expect(featured?.eventLink).toBe('https://conference.example.com/');
    expect(previous[0]).not.toHaveProperty('eventLink');
  });

  it('does not reorder the catalogue it is given', () => {
    const catalogue = [talk('a', '2026-01-01'), talk('b', '2026-02-01')];
    showcasePresentations(catalogue);
    expect(catalogue.map((p) => p.title)).toEqual(['a', 'b']);
  });
});

describe("Sean's talks as they stand", () => {
  const { featured, previous } = showcasePresentations(PRESENTATIONS);

  it('features the I&TLC "Technical Communication" talk, linked to the conference site', () => {
    expect(featured).toEqual({
      title: 'Technical Communication',
      event: 'I&TLC 2026 · UW–Madison',
      eventLink: 'https://itlc.it.wisc.edu/',
      date: '2026-12-07',
      description: 'Communicating complex technical ideas in a way that makes sense to decision-makers.',
      link: 'https://docs.google.com/presentation/d/12a5Ze6Yr4eb2A_NkeJZTaOK03bEEJt4_mpW7Css_-rE/edit?usp=sharing',
      image: '/images/presentations/ITLC-2026-Technical-Communication-Title-Slide.jpg',
    });
  });

  it('lists the IT Professionals Conference talk, with its video, then the Alliance talk', () => {
    expect(previous.map((p) => p.event)).toEqual(['2026 IT Professionals Conference', 'Alliance 2026']);
    expect(previous[0].videoLink).toBe('https://www.youtube.com/watch?v=Jz_nzVF0PRY');
    expect(previous[1].title).toBe('Adding Guardrails to AI with GitHub Copilot');
  });

  it('stores every deck link in its ?usp=sharing form', () => {
    for (const p of PRESENTATIONS) expect(p.link).toMatch(/\/edit\?usp=sharing$/);
  });
});
