# Visual overhaul: running notes (#62, #63)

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

Screenshots: before `screenshots/before-*.png`, after `screenshots/after-*.png` (desktop 1440, mobile 390).

| # | Change | Before | After | Why (skill · principle) |
|---|---|---|---|---|
| 1 | Display face | Inter 900 on every heading | Bricolage Grotesque 600–800 (`font-display`) for the hero name, section h2s and card titles | Impeccable `typeset` · "Persuade + Experience: display type may carry the voice"; craft floor · refuse unexamined defaults. Bricolage has an optical-size axis, so it tightens at 96px and stays open at 24px. |
| 2 | Body face | Inter 400–900 | Instrument Sans 400–700 (`--font-sans`, the default) | Impeccable `typeset` · fewest families that make the hierarchy unmistakable: a quiet sans that doesn't compete with the display face. Only the weights used are loaded (variable ranges, `display=swap`). |
| 3 | Type scale | Every h2 `text-4xl sm:text-5xl font-black` | `text-title` token (fluid 2.5→4.25rem, line-height 1, -0.035em) and `text-lead` (1.25rem/1.6) for opening paragraphs | Impeccable `typeset` · "a deliberate role scale, not arbitrary values"; role tokens named for purpose. Hero name kept at max 6rem with -0.04em tracking (craft floor: display max 6rem, tracking floor -0.04em). |
| 4 | Line breaks | Default wrap | `text-wrap: balance` on h1–h3, `pretty` on paragraphs | Impeccable `typeset` · Line breaks. |
| 5 | Accent | `#818CF8` (Tailwind indigo-400) | `#D0F25C` chartreuse | Impeccable `colorize` · choose hue from the product, never a category default; its slop checks flag indigo specifically. A signal-green reads "builder" on a near-black ground and has 15:1 contrast. |
| 6 | Accent dosage | Accent on tagline, stat numbers, links, buttons, glows | Accent only on primary actions, links, focus, the tool previews and the typewriter cursor; headings and stats in ink | Impeccable `colorize` · "rarity gives an accent force"; "keep the primary action easy to find; don't spend its colour on decoration". |
| 7 | Neutrals | Cool slate (`#0A0A0F` ground, `slate-300/400/500` text) | Warm near-black `#0B0B0A`, surface `#151513`, line `#2A2A26`, ink `#EEEDE6` / ink-soft `#B4B3AA` / muted `#8C8B83` tokens | Impeccable `colorize` · build roles, not a bag of swatches; tint neutrals toward the brand hue for cohesion. Muted is 5.3:1 on surface where `slate-500` was ~3.9:1 (Impeccable `audit` · contrast). |
| 8 | Glow removed | Blurred accent halo behind the portrait, accent ring shadow; Tool Card hover glows accent | No halo; Tool Card hover keeps the accent border and lifts on a soft, offset dark shadow | Impeccable craft floor · "a zero-offset coloured halo is decoration; shadows carry an offset and a soft blur". |
| 9 | Portrait | 320px circle with glow | 4:5 rounded rectangle on a 7/5 grid, right edge on the page edge | Taste rule 4 (equal edges) and Impeccable `layout` · structure matches content: the photo is an image, not an avatar. |
| 10 | Equal edges | Nav content 72rem wide with its own padding; sections 69rem; Footer centred in `max-w-3xl` | Nav, every section and the Footer share `max-w-6xl mx-auto px-6 sm:px-gutter`; Footer is left-aligned | Taste house rule 4 · equal left and right content edges. |
| 11 | One idea per screen | Sections sized by content, so the next heading peeks in | Hero `min-h-svh`; About, Presentations, Tools and Contact at least one screen tall from `md` up, content centred | Taste house rule 3 · one section per screen, no second heading peeking in. Phones keep natural height so nothing is padded with empty screens. |
| 12 | Heading rhythm | `mb-16` under some headings, `mb-4` + `mb-12` under others | `mb-heading` (3.5rem) token under every section heading; more space above a heading than below | Impeccable `layout` · documented spacing scale; craft floor · more space above a heading than below. |
| 13 | Featured talk | A half-width card alone in a two-column grid | A full-width feature: title slide on 7 columns, text on 5, display-face title | Impeccable `layout` · "are repeated cards genuinely equivalent, or a framework default?"; craft floor · refuse same-size cards as page structure. |
| 14 | About facts row | `11+ / Wisconsin / AI & Cloud` in 3xl accent black, centred on phones | 2xl display ink, left-aligned, quieter | Impeccable craft floor · refuse the hero-metric template (big number, small label, accent). Kept, because the hover details (live timer, weather, AWS) are content. |
| 15 | Contact section | Centred stack: CTA, socials, pitch, two buttons, copyright | Left-aligned: heading, lead, email CTA, socials; then one footer row with the site pitch, its two buttons and the copyright | Taste rule 3 (one idea: get in touch) and rule 4 (edges); Impeccable `layout` · group by meaning. |
| 16 | Emoji icon | "☕ Buy me a coffee" | "Buy me a coffee" | Impeccable craft floor · no emoji standing in for an icon system. |
| 17 | Buttons | `rounded-lg`, `transition-all`, hover `opacity-90` / `scale-110` on socials | Pill buttons, transitions name their properties, hover swaps colour, socials change colour only | Emil `emil-design-eng` / spec motion rules · name properties, never `all`. Side effect: `transition-all` was fighting GSAP's hero timeline and left the hero buttons and socials invisible; naming the properties fixed it (compare the before/after hero). Press states and easing are left for #63. |
| 18 | Browser surfaces | Browser defaults | `::selection` in accent, `:focus-visible` accent ring, `accent-color`, `scrollbar-color`, `color-scheme: dark` | Impeccable craft floor · "Browser surfaces: the parts you did not draw still carry the design". |
| 19 | Flowstate preview digits | Drawn in Inter | Drawn in Bricolage Grotesque, read from `--font-display` and drawn only once the face has loaded | Follows change 1 so the canvas matches the page. |

## Motion pass (#63)

Skills read and applied: Emil Kowalski's `emil-design-eng`, `animate`, `choreograph`, `review-animations`
(`STANDARDS.md`) and `animation-performance`, translated from Motion/React to CSS and GSAP. Impeccable's
`reference/animate.md` and `polish.md` applied by hand (no launcher).

The numbers live in one pure module, `src/lib/motion/` (tests: `tests/lib/motion.test.ts`):
`EASE` (curves), `DURATION`, `cubicBezier(curve)` (the CSS curve as an easing function, so GSAP tweens
run on the same curves as the CSS transitions), `entrance(role, { reducedMotion })` and
`staggerDelays(count, { reducedMotion })`. `src/components/motion/reveal.ts` is the GSAP wiring every
section uses.

| # | Change | Before | After | Why (skill · principle) |
|---|---|---|---|---|
| 20 | Easing tokens | GSAP `power2.out` / `power3.out` and Tailwind's default curve, one hand-written `cubic-bezier(0.16,1,0.3,1)` | `--ease-out-strong` `cubic-bezier(0.23,1,0.32,1)` and `--ease-in-out-strong` `cubic-bezier(0.77,0,0.175,1)` in `@theme`; the same numbers as `EASE` in `src/lib/motion`, fed to GSAP through `cubicBezier` | Emil `emil-design-eng` · "built-in easings are too weak, use strong custom curves"; `animate` · extend the codebase's tokens, don't fork them. |
| 21 | Durations | Reveals 0.7–0.9 s, hovers 200–300 ms, Nav 300 ms | Press 160 ms, hover and UI 200 ms (`--duration-press`, `--duration-ui`); entrances 0.5–0.6 s, the hero name 0.8 s; reduced-motion fades 0.2 s | Emil `review-animations` STANDARDS · UI under 300 ms, press 100–160 ms; `choreograph` · a first-visit hero may run 0.5–0.6 s entrances. |
| 22 | Hover curve | Tailwind default `cubic-bezier(0.4,0,0.2,1)` 150 ms | `--default-transition-timing-function: ease`, 200 ms, so every colour and border hover shares one feel | Emil easing decision tree · hover or colour change → `ease`. |
| 23 | No `transition: all` | Hamburger lines `transition-all`, the homepage blog card `transition-all`, Nav `transition-colors` fighting GSAP's own background tween | Every homepage transition names its properties; the Nav background is one named CSS transition (a class toggled on scroll, colour `color-mix` of `--color-dark`) and the hamburger is animated by GSAP alone | Emil · name properties, never `all`; `animation-performance` · one owner per property. (`.transition-all` still exists in the shared CSS for the RPS Royale and Flowstate pages, which are out of scope; nothing on the homepage uses it.) |
| 24 | Press states | `active:translate-y-0` only (undoes the hover lift) | A `press` utility: `scale: 0.97` on `:active` over 160 ms on the strong ease-out, on the hero, About and Footer buttons, social icons and the latest-post card; Tool Cards scale to 0.98 | Emil `emil-design-eng` · "buttons must feel responsive": 0.95–0.98 on press. Uses the `scale` property so it composes with the hover lift (`translate`) and the card tilt (`transform`). |
| 25 | Entrances | Fade + 20–30 px slide, or a sideways slide for the About photo | `entrance(role)`: the lead comes from `y 24, scale 0.97`, support from `y 12, scale 0.98`; masked headings rise from below their mask with opacity and a 0.98 scale; never `scale(0)` | Emil · "nothing appears from nothing": start from 0.9+ scale plus opacity; `choreograph` · lead travels furthest, support less. |
| 26 | Staggers | Uniform `0.1` / `0.15` s | `staggerDelays`: 120 ms, then each gap 0.78× the last, first six items only | `choreograph` · uniform stagger is forbidden; never let item 20 wait 20× the delay. |
| 27 | One entrance per container | Featured card slid in as a block | The card stays put; its title slide and its text animate | `choreograph` hard rule 1 · never animate a parent's entrance and its children. |
| 28 | Hero entrance | Name masked rise, then tagline, each button, each icon, photo, as five queued tweens | Name rises out of its mask (lead, 0.8 s) with the photo arriving alongside; tagline, buttons and socials follow as a three-beat wave from 0.35 s | Taste rule 5 (a hero entrance) and `choreograph` · cut moving parts, group by meaning, overlap rather than queue. |
| 29 | Moment: featured talk | Fade-up | The title slide wipes open left to right like a slide advancing (`clip-path`, 0.6 s strong ease-in-out, a slight 1.04 settle), its text following as a wave | Taste rule 5 (one or two moments); Emil `emil-design-eng` · clip-path image reveals; ease-in-out for on-screen movement. |
| 30 | Moment: Tool Cards | No entrance | The three cards arrive as one wave from a slight scale; a wrapper moves so the entrance never fights the card's tilt `transform` | Taste rule 5; `choreograph` · overlap, order follows reading order. Found while testing: animating the card itself left it stuck at `scale(0.97)` because its CSS `transform` transition retargeted every GSAP frame. |
| 31 | Reduced motion | Scroll reveals and the hero ignored it; smooth scroll and the blinking cursor stayed | Every entrance becomes a 0.2 s fade with no delay, the hero collapses to one fade, the Nav snaps, press and hover lift are off, smooth scrolling and the cursor blink stop | Emil · "fewer and gentler, not zero": keep opacity and colour, drop movement; `choreograph` · collapse the choreography, don't just shorten it. |

Screenshots were re-captured after the motion pass (reduced motion on, every reveal walked and settled) and
replace #62's `after-*.png`. Not changed: the tool pages, blog and admin; the mobile menu still opens
without animation; the "Previous presentations" chevron is still a Unicode glyph.

## Skill audit (before merging to the integration branch)

All 67 copied Markdown files were read in full by three reviewers. None contain prompt injection, secret reads, hooks or settings edits. Emil Kowalski's skills are pure guidance. Impeccable's Markdown is clean as text but drives its own launcher (not copied), which downloads a binary on first run, nudges `npx impeccable login`, and saves critique/audit reports to an Impeccable account (opt-out) and emits a telemetry ping from `concept-seed`. A guard note at the top of `.agents/skills/impeccable/SKILL.md` forbids all of that and says to apply the playbooks by hand. The MIT and Apache 2.0 `LICENSE` files now sit beside the copies.
