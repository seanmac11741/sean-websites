# Visual overhaul: running notes (#62)

Notes for the write-up in #63's PR. Each change: Before / After / Why, with the skill and principle.

## Skills brought in

Copied as Markdown only into the project skills directory (`.claude/skills`, which links to `.agents/skills`).
Nothing was installed, no script, launcher, plugin or hook was run, and no settings file changed.

- **Emil Kowalski, `emilkowalski/skills` (MIT, © 2026 Emil Kowalski).** Copied: `emil-design-eng`, `animate`,
  `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`,
  `choreograph`, `animation-vocabulary`, `animation-performance`, `break-ui`, `apple-design`, `learn-taste`,
  `gestures`, `pick-ui-library`, `ask-emil`. Left out: `write-swift`, `animate-expo`, `mobile-native`
  (native / React Native, not this site), `ask-sonner` (a React toast library we don't use) and `prototype`
  (its name collides with the project's own `prototype` skill).
- **Impeccable, `pbakaus/impeccable` (Apache 2.0).** Copied `SKILL.md` and `reference/` (including
  `reference/degraded/`). Left out `live.md`, `live-setup.md`, `generate.md` (live mode), `hooks.md` and
  `doctor.md` (they install or repair the detector hook). The `scripts/` launcher and its binary were not
  copied, so every `impeccable <verb>` command in the playbooks will fail; `SKILL.md`'s own "Launcher
  unavailable" path applies, and the playbooks here were applied by hand.
- **Taste, `Leonxlnx/taste-skill`.** Not installed (it ships a Stop hook, Node scripts, an asset kit and
  random palettes). Its house rules were read and applied by hand: 1 (no caption under any image),
  3 (one section per screen), 4 (equal left and right content edges), 5 (a hero entrance plus one or two
  moments; the motion half belongs to #63).

## Screenshots

`scripts/screenshot-homepage.ts <out-dir> <label> [url]` (Playwright, headless Chromium) captures the homepage
full-page at 1440 and 390 wide against `bun run preview`. Not part of `bun run test` or CI.

- Before: `screenshots/before-desktop.png`, `screenshots/before-mobile.png`
- After: `screenshots/after-desktop.png`, `screenshots/after-mobile.png`

The "Latest from the Blog" section hides itself when the blog API can't be reached, as on a local preview,
so it is absent from both sets.

## Critique of the "before" (Impeccable critique + audit, Experience mode, run by hand)

Degraded run: single context, no detector (the launcher was not copied).

- **Generic type.** Inter at 900 for every heading: the default Impeccable's craft floor calls out
  ("unexamined defaults"). No display face, no role scale: h2s are all `text-4xl sm:text-5xl font-black`.
- **Default accent.** `#818CF8` is Tailwind's indigo-400, the colour Impeccable's "AI slop" checks flag.
  It is also used for nearly everything (tagline, links, stat numbers, buttons, glows), so it carries no
  hierarchy.
- **Glow as decoration.** A blurred accent halo behind the portrait and a coloured box-shadow ring: the
  "zero-offset coloured halo" the craft floor calls decoration.
- **Hero buttons and socials never appear.** In headless Chromium the GSAP hero timeline leaves `#hero-btns`
  and `#hero-socials` at `opacity: 0` (inline style), so the first screen shows only the name, tagline and
  photo. Visible in both "before" shots.
- **Uneven edges.** The Footer is centred in a narrower `max-w-3xl` column while every other section is
  left-aligned in `max-w-6xl` (Taste rule 4).
- **Several ideas per screen.** About holds a bio, two contact buttons, a photo and a three-stat row; the
  Footer holds an email CTA, socials, a "build you a site" pitch and a coffee link (Taste rule 3).
- **Hero-metric template.** About's `11+ / Wisconsin / AI & Cloud` row is the big-number-small-label
  pattern the craft floor refuses.
- **Same-size cards as structure.** Presentations' featured card sits alone in a two-column grid, leaving
  half the row empty.
- **Muted text too dim.** `text-slate-500` (#64748b) descriptions on `#111118` are about 3.9:1, below 4.5:1
  for body text.
- **Browser surfaces untouched.** Default text selection, scrollbar and focus rings.

## Changes

