> **Prototype: not for merging.** This draft exists so Vercel builds a preview of the homepage
> redesign. Review it, decide what to keep, and anything kept gets re-specced as real work.

# Homepage visual overhaul (prototype)

A restyle of the real homepage using three outside design skills: Emil Kowalski's skills for motion
and easing, Impeccable for layout, type and spacing, and the Taste skill's house rules for art
direction. Every visible change is listed below with the skill and principle behind it, so you can
see what each skill is good for and keep only what you like.

Vercel preview: <PREVIEW_URL>

## Screenshots

Full page, desktop at 1440 wide and mobile at 390 wide. Both sets were captured with the same
script (`scripts/screenshot-homepage.ts`) and normal motion, as a visitor sees the page: Playwright
walks down the page so every scroll entrance fires, returns to the top and waits for the entrances
to settle before shooting. "Before" is `main` at ea2dd6d (a temporary worktree, built and served
with `bun run preview`); "after" is this branch, served the same way. The "Latest from the Blog"
section hides itself when the blog API can't be reached, so it's missing from both sets.

| | Before | After |
|---|---|---|
| Desktop | [before-desktop.png](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/before-desktop.png?raw=true) | [after-desktop.png](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/after-desktop.png?raw=true) |
| Mobile | [before-mobile.png](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/before-mobile.png?raw=true) | [after-mobile.png](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/after-mobile.png?raw=true) |

<details>
<summary>Desktop, before and after</summary>

![Before, desktop](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/before-desktop.png?raw=true)
![After, desktop](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/after-desktop.png?raw=true)

</details>

<details>
<summary>Mobile, before and after</summary>

![Before, mobile](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/before-mobile.png?raw=true)
![After, mobile](https://github.com/seanmac11741/sean-websites/blob/proto/visual-overhaul/docs/prototype/visual-overhaul/screenshots/after-mobile.png?raw=true)

</details>

Motion can't be seen in a still. On the preview, watch the hero load, scroll to Presentations (the
title slide wipes open) and Tools (the cards arrive as a wave), and press any button or card. Turn
on "reduce motion" in your OS to see the fallback.

## What changed and why

Rows 1–19 are the type, colour and layout pass (#62). Rows 20–31 are the motion pass (#63).

| # | Change | Before | After | Why (skill · principle) |
|---|---|---|---|---|
| 1 | Display font | Inter at weight 900 on every heading | Bricolage Grotesque 600–800 for the hero name, section headings and card titles | Impeccable `typeset` · display type may carry the voice on a portfolio; refuse unexamined defaults. It has an optical-size axis, so it's tight at 96px and open at 24px. |
| 2 | Body font | Inter | Instrument Sans, only the weights used | Impeccable `typeset` · the fewest families that make the hierarchy clear; a quiet sans that doesn't compete with the display face. |
| 3 | Type scale | Every heading the same Tailwind size | `text-title` (fluid 2.5–4.25rem) for section headings and `text-lead` for opening paragraphs | Impeccable `typeset` · a deliberate role scale, not arbitrary sizes. |
| 4 | Line breaks | Default wrapping | Balanced headings, no orphan words in paragraphs | Impeccable `typeset` · line breaks. |
| 5 | Accent colour | `#818CF8`, Tailwind's indigo-400 | `#D0F25C` chartreuse | Impeccable `colorize` · pick a hue from the person, not a category default; its "AI slop" checks flag indigo by name. |
| 6 | Where the accent goes | Tagline, stats, links, buttons, glows | Only primary actions, links, focus, tool previews and the typewriter cursor | Impeccable `colorize` · rarity gives an accent its force. |
| 7 | Neutrals | Cool slate greys; muted text about 3.9:1 contrast | Warm near-black ground and warm off-white ink, named by role; muted text 5.3:1 | Impeccable `colorize` · roles, not swatches; `audit` · body text needs 4.5:1. |
| 8 | Glow | Blurred accent halo behind the portrait; cards glow accent on hover | No halo; cards lift on a soft, offset dark shadow | Impeccable craft floor · a zero-offset coloured halo is decoration. |
| 9 | Portrait | 320px circle | 4:5 rounded rectangle sitting on the right page edge | Taste rule 4 (equal edges); Impeccable `layout` · a photo is an image, not an avatar. |
| 10 | Page edges | Nav, sections and footer each had their own width and padding; footer centred | One shared container, so every left and right edge lines up | Taste rule 4 · equal left and right content edges. |
| 11 | One idea per screen | The next heading peeked in under each section | Each section fills at least a screen from tablet width up; phones keep natural height | Taste rule 3 · one section per screen. |
| 12 | Heading spacing | Mixed gaps under headings | One gap token under every section heading, more space above than below | Impeccable `layout` · a documented spacing scale. |
| 13 | Featured talk | Half-width card alone in a two-column grid | Full-width feature: title slide on the left, text on the right | Impeccable `layout` · don't use same-size cards as page structure. |
| 14 | About facts row | Big accent numbers with small labels | Smaller, ink-coloured, left-aligned | Impeccable craft floor · refuse the "hero metric" template. The hover details stay. |
| 15 | Contact section | Centred stack of CTA, socials, pitch, two buttons | Left-aligned: heading, line, email button, socials; then one footer row for the site pitch | Taste rules 3 and 4; Impeccable `layout` · group by meaning. |
| 16 | Coffee emoji | "☕ Buy me a coffee" | "Buy me a coffee" | Impeccable craft floor · no emoji standing in for icons. |
| 17 | Buttons | Square-ish, `transition-all`, opacity hover | Pill buttons, named transition properties, colour-swap hover | Emil `emil-design-eng` · never transition `all`. This also fixed a bug: `transition-all` fought the hero animation and left the hero buttons and social icons invisible (see the before shots). |
| 18 | Browser surfaces | Browser defaults | Themed text selection, focus ring, scrollbar and form accents | Impeccable craft floor · the parts you didn't draw still carry the design. |
| 19 | Flowstate preview digits | Inter | Bricolage Grotesque, read from the `--font-display` token and drawn only once the face has loaded | Follows row 1. |
| 20 | Easing curves | GSAP's `power2.out` / `power3.out` and Tailwind's default curve | Two named tokens: a strong ease-out and a strong ease-in-out, shared by CSS and GSAP | Emil `emil-design-eng` · the built-in easings are too weak, use strong custom curves; `animate` · one set of tokens, not two. |
| 21 | Durations | Reveals 0.7–0.9s, hovers up to 300ms | Press 160ms, hover 200ms, entrances 0.5–0.6s including the featured slide's wipe (hero name 0.8s); the Tool Card tilt trails the pointer by 300ms | Emil `review-animations` · UI under 300ms, press 100–160ms; `choreograph` · a first-visit hero can run 0.5–0.6s. |
| 22 | Hover feel | Tailwind's default curve at 150ms | `ease` at 200ms for every colour and border hover | Emil · hover and colour changes use `ease`. |
| 23 | No `transition: all` | Menu icon and blog card used `transition-all`; the Nav's CSS transition fought GSAP | Every homepage transition names its properties; the Nav background is one CSS transition (its colour derived from `--color-dark`) and GSAP alone animates the menu icon | Emil · name properties, never `all`; `animation-performance` · one owner per property. |
| 24 | Press states | Pressing just undid the hover lift | Buttons, social icons and the blog card scale to 0.97 on press; Tool Cards to 0.98 | Emil `emil-design-eng` · buttons must feel responsive, 0.95–0.98 on press. |
| 25 | Entrances | Fade and 20–30px slide; the About photo slid in sideways | Things start slightly smaller (0.97–0.98), a little lower and transparent, then settle; headings and the hero name rise out of a mask while fading in from a 0.98 scale; never from nothing | Emil · nothing appears from `scale(0)`; `choreograph` · the lead moves furthest, support less. |
| 26 | Staggers | Same gap between every item | Gaps shrink (120ms, then each shorter), capped at six items | `choreograph` · uniform stagger reads as a metronome. |
| 27 | One entrance per container | The featured card slid in as a block | The card stays put and its contents animate | `choreograph` · never animate a container and its children. |
| 28 | Hero entrance | Five tweens one after another | Name rises out of a mask with the photo alongside; tagline, buttons and socials follow as one short wave | Taste rule 5 (a hero entrance); `choreograph` · cut moving parts, overlap rather than queue. |
| 29 | Moment: featured talk | Fade-up | The title slide wipes open left to right, like a slide advancing, and the text follows | Taste rule 5 (one or two moments); Emil · clip-path image reveals, ease-in-out for on-screen movement. |
| 30 | Moment: Tool Cards | No entrance | The three cards arrive as a wave | Taste rule 5; `choreograph` · order follows reading order. |
| 31 | Reduced motion | Scroll reveals and the hero ignored it | Everything becomes a quick fade with no delays; press, hover lift, smooth scroll, the cursor blink and the chevron's turn are off. Switching it on mid-visit applies to every entrance that hasn't played yet | Emil · reduced motion means fewer and gentler, not zero; `choreograph` · collapse the choreography. |

## How it's built

- **Design tokens** stay in `@theme` in `src/styles/global.css`: fonts, type roles, colour roles,
  spacing, and the two easing curves.
- **Motion module** `src/lib/motion/` (pure, tested in `tests/lib/motion.test.ts` and
  `tests/lib/motion-choreography.test.ts`): the curves, durations, where each kind of element starts
  its entrance, the stagger delays, and the choreography of groups, masked headings, the hero and the
  slide wipe, each with a reduced-motion answer. `src/components/motion/reveal.ts` only wires them to
  GSAP, inside `gsap.matchMedia()` so a mid-visit reduced-motion switch is honoured.
- **Token guard:** the curves and the UI duration live both in `global.css` (for CSS) and in the
  Motion module (for GSAP); `tests/lib/motion-tokens.test.ts` reads the stylesheet's tokens and fails
  if the two drift apart.
- **Playwright** is a dev dependency on this branch only, used by
  `scripts/screenshot-homepage.ts` (run `bunx playwright install chromium` once first). It isn't part
  of `bun run test` or CI.
- Three old source-text assertions in `tests/phase31.test.ts` were removed, since ADR 0001 rules that
  kind of test out: two that `LatestPost.astro` contains `gsap.from(...)` (the motion now lives in the
  tested module) and one on its container classes, which only passed by prefix match.
- `bun run test` and `bun run build` pass.

## Skill audit

All 67 copied Markdown files were read in full before they were committed.

- **Emil Kowalski's skills** (MIT): pure guidance, copied as Markdown. The native, React Native and
  toast-library skills were left out, and so was his `prototype` skill, whose name clashes with
  yours. Examples use React's Motion library; they were translated to CSS and GSAP.
- **Impeccable** (Apache 2.0): only `SKILL.md` and its `reference/` playbooks. The Markdown is clean,
  but it drives a launcher that downloads a program, nudges you to log in, uploads reports to an
  Impeccable account and sends a telemetry ping. The launcher wasn't copied, and a guard note at the
  top of `SKILL.md` forbids running it. The playbooks were applied by hand.
- **Taste skill**: not installed. It ships a Stop hook, Node scripts, an asset kit and random
  palettes. Four of its house rules were applied by hand (no image captions, one section per screen,
  equal edges, a hero entrance plus one or two moments).
- No hooks, plugins or settings changes. Licence files sit next to the copies. Everything is
  confined to this branch, so dropping the branch drops the skills too.

## Not changed

The tool pages, blog and admin weren't redesigned, though they pick up the shared tokens (accent,
background, fonts). The mobile menu still opens without animation. The "Previous presentations"
chevron is still a text glyph. The RPS Royale and Flowstate pages, and the /blog list's post cards,
still use `transition-all`, which is outside this prototype.

Closes #56
Closes #62
Closes #63

🤖 Generated with [Claude Code](https://claude.com/claude-code)
