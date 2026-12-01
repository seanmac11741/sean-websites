import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRESENTATIONS } from '../src/lib/showcase';

// Which talks the homepage shows, and in what order, is covered by
// tests/lib/showcase.test.ts. This file only checks the title-slide images,
// whose content *is* the artifact (ADR 0001).

const root = process.cwd();
const itProfessionalsSlidesLink = 'https://docs.google.com/presentation/d/1wJ2-CoKFZ-7xTK5UpJ3VC8nd03pE_bhu1Pps9IyScvc/edit?usp=sharing';

function getJpegDimensions(path: string) {
  const buffer = readFileSync(path);
  expect(buffer[0]).toBe(0xff);
  expect(buffer[1]).toBe(0xd8);

  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xc3;

    if (isStartOfFrame) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
      };
    }

    offset += 2 + length;
  }

  throw new Error('Could not read JPEG dimensions');
}

const publicPath = (image: string) => join(root, 'public', image);

describe('presentation title slides', () => {
  it.each(PRESENTATIONS.map((p) => [p.title, p.image]))(
    '"%s" has a readable JPEG title slide at %s',
    (_title, image) => {
      expect(image).toMatch(/^\/images\/presentations\/.+\.jpg$/);
      expect(existsSync(publicPath(image))).toBe(true);

      const { width, height } = getJpegDimensions(publicPath(image));
      expect(width).toBeGreaterThanOrEqual(960);
      expect(height).toBeGreaterThanOrEqual(540);
    },
  );

  it('exports the I&TLC "Technical Communication" title slide as a JPEG', () => {
    const path = publicPath('/images/presentations/ITLC-2026-Technical-Communication-Title-Slide.jpg');
    expect(existsSync(path)).toBe(true);
    expect(getJpegDimensions(path)).toEqual({ width: 960, height: 720 });
  });

  it('keeps the 16:9 IT Professionals Conference title slide', () => {
    const { width, height } = getJpegDimensions(
      publicPath('/images/presentations/2026-IT-Professionals-Conference-Title-Slide.jpg'),
    );
    expect(Math.abs(width / height - 16 / 9)).toBeLessThan(0.01);
  });
});

describe('2026 IT Professionals Conference deck', () => {
  it('is publicly reachable', async () => {
    const response = await fetch(itProfessionalsSlidesLink, { redirect: 'follow' });
    const html = await response.text();

    expect(response.ok).toBe(true);
    expect(response.url).not.toContain('/ServiceLogin');
    expect(html).toContain('Gemini-CLI-Tutor');
  });
});
