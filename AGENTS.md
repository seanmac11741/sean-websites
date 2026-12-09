# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Critical Rules

- **Never push anything to main directly** — Sean reviews before merging to main
- **At session start, check the branch** — if on `main`, pull it; if not, ask Sean before doing any work
- **Never use npm** — always use Bun (`bun install`, `bun add`, etc.) for all package management
- **Never read, cat, or access credential/secret files** — this includes `~/.claude/.credentials.json`, `.env`, API keys, tokens, or any file that may contain secrets. If credentials are needed, ask Sean to provide or configure them manually.
- Keep `CLAUDE.md` current — update the tests list, architecture, and key implementation details whenever a phase completes or significant changes are made
- **Tests assert behaviour, not source text** — never write `readFileSync` + `toContain` over `src/**` or `api/**`. Put the logic in a pure module under `src/lib/<domain>/` and test its interface. `readFileSync` is only for files whose content *is* the artifact (rules, `vercel.json`, workflows, `package.json`). See `docs/adr/0001-tests-assert-behaviour-not-source-text.md`

## Project

Personal portfolio site for Sean McConnell. Live at `sean-mcconnell.com`, hosted on Vercel.

**Completed build plan:** `plan.md`
**Deferred work (blog, projects, bugs):** `todo.md`

**Admin Gate:** `src/lib/admin/` is the one place that knows the admin rule (the signed-in user's email
is Sean's; nowhere else compares emails). `gate.ts` is pure: `createAdminGate({ loadAuth, whenIdle,
navigate })` over an **auth adapter** (`onUser(listener)` → unsubscribe, `signIn()`, `signOut()`), giving
`whenAdmin(cb)` (Nav: told `true`/`false` once `whenIdle` fires, then on every sign-in change; nothing
loads before), `requireAdmin()` (`/admin/editor`, `/admin/preview`: resolves with the admin, else
`navigate('/admin')`), `watchAdmin(cb)` (`/admin`: `signed-out` | `not-admin` | `admin` with the user) and
`signIn` / `signOut`. `index.ts` wires the production gate: the adapter is `firebase-auth.ts` (Firebase
Auth + Google popup, default export) loaded by dynamic `import()`, `whenIdle` is `afterLoadThenIdle`
(window `load`, then `requestIdleCallback`, falling back to a timeout). The Nav's Admin links stay
`hidden` until `whenAdmin` says true. **Firebase browser module split:** `src/lib/firebase/app.ts` is the
app alone; `src/lib/firebase/data.ts` adds Firestore (`db`) and Storage (`storage`) and is imported only
by the admin pages. No Firebase Analytics. Public pages (`/`, `/tools`, Tool pages, `/blog`, the post
page) load no Firebase or Google tag code at page load: `tests/built-pages.test.ts` reads `dist/` (built
output, allowed under ADR 0001), follows each public page's scripts through their static imports
(dynamic imports are ignored, since they load on demand) and fails on `firebase` / `googletagmanager`;
it fails with "run `bun run build` first" when `dist/` is missing. Gate tests (in-memory adapter,
manual idle trigger): `tests/lib/admin-gate.test.ts`.

**Showcase:** the pure Showcase module `src/lib/showcase/` is the one place that knows what the
homepage shows; `index.ts` re-exports each part. `presentations.ts` holds `PRESENTATIONS` (title,
event, optional `eventLink`, ISO `date`, description, deck `link` in its `?usp=sharing` form, optional
`videoLink`, title-slide `image` under `public/images/presentations/`) and `showcasePresentations`,
which returns `{ featured, previous }`: the newest talk by date, then the rest newest first (no
featured talk for an empty list). Add a talk by adding one entry. `src/components/Presentations.astro`
only renders what it returns, with each talk's event and date from `src/components/PresentationEvent.astro`
(the event name is a link only when `eventLink` is set). Tests:
`tests/lib/showcase.test.ts`; `tests/presentation-update.test.ts` checks the title-slide JPEGs.

**Tools section:** the homepage's Tools section (`src/components/Tools.astro`, anchor `#tools`, between
Presentations and the Footer, with "See all tools →") and `/tools` (`src/pages/tools/index.astro`) both render one shared Tool Card (`src/components/ToolCard.astro`) per entry of
`TOOLS` in `src/lib/showcase/tools.ts` (name, `href` under `/tools/`, one-line description, `preview` kind
`cube` | `royale` | `stars`, listed in `PREVIEW_KINDS`). **Nav links** come from `NAV_LINKS` in
`src/lib/showcase/nav.ts` (desktop and mobile alike): the homepage sections rooted at `/` (`/#about`,
`/#presentations`, `/#tools`, `/#contact`) then `/blog`, because the Nav is shared by `/blog`, posts and the
tool pages, where a bare `#tools` points nowhere (tests: `tests/lib/showcase-nav.test.ts`). The hero's
"View my work ↓" (homepage only) points to `#tools`. The whole card is the link (accessible name = tool name,
description via `aria-describedby` on `tool-desc-<slug>`, the last segment of `href`), with a `:focus-visible` ring; on hover it tilts toward the cursor (CSS vars
`--tilt-x`/`--tilt-y`, none with reduced motion) and glows in the accent colour; transitions name
`transform`, `box-shadow` and `border-color` with an ease-out `cubic-bezier(0.16, 1, 0.3, 1)`. **Preview
mount contract:** the card's preview area is `[data-tool-preview="<kind>"]` (`aria-hidden`); it holds a
still frame (`[data-tool-still]`), hidden once the area has `data-live`. The still frames are built at
build time from the same modules as the live previews: the cube is a fixed mix of the Cube module drawn as
an isometric SVG of `faces(...)` U, F and R, and the RPS Royale fighters are cells of the production sheet
placed with the Sheet module's `cssSprite(rect, size)` (background size and position that show one cell in
a `size`-px box). Colours are the tokens `--color-accent` / `--color-dark`. Tests:
`tests/lib/showcase-tools.test.ts`.

**Reveal:** sections mark what reveals in markup and one module decides how and when. Markup
contract: `data-reveal="heading"` (slides up from `translateY(110%)`; give it an `overflow-hidden`
parent), `data-reveal="items"` (its children fade and rise in, staggered), `data-reveal="intro"` with
`data-reveal-step="0…4"` (the page intro; steps play in order; `INTRO.delays` in `intro.ts` has one
delay per step, sized to the Hero's five, and `tests/built-pages.test.ts` fails if a page uses a step
beyond it). The pure **reveal rule** `reveal({ kind, alreadyShown, reducedMotion })`
(`src/lib/reveal/rule.ts`) returns `{ action: 'leave' }` with reduced motion (always) or when the element
is already on screen, else `on-enter` (heading / items: a `from` pose held until it enters view) or
`intro`; every result's `end` is `VISIBLE`. An `on-enter` result also says, per kind, what to `animate`
(`self` | `children`), what to `watch` (`self` | `parent`: a heading's clipping parent) and whether to
`holdArrivals` (children added while it waits) — the rule's switch is the one place a kind is defined.
`hasEntered({ top, viewportHeight, atPageBottom })` decides when a held element plays: its watched
element's top has passed `REVEAL_TIMING.enterAt`, or the page is scrolled to the bottom (so nothing near
the bottom stays hidden). The rule owns the timing in `REVEAL_TIMING` and `EASE` — retune the site's feel
there. `revealStyles()` (`src/lib/reveal/intro.ts`) is the module's head CSS, inlined by the Layout in
`<head>`: `EASE` as the custom properties `--ease-heading` / `--ease-soft` (the Nav's backdrop transition
uses `--ease-soft`), and the intro, built from `INTRO`, so it runs before first paint and fills
`backwards` (afterwards the element is as authored); it does not run with reduced motion. The driver
`src/components/reveal/driver.ts`, included once from `src/layouts/Layout.astro`, handles `heading` /
`items`: it asks the rule per element (on screen when it starts = already shown), holds the `on-enter`
targets at `from`, checks `hasEntered` on scroll and resize, `play`s each with CSS transitions, then
removes its inline styles; children added to an `items` group while it waits are held with it (later
ones are left alone), and turning reduced motion on `showNow`s anything still held. Content is visible by default: nothing needs a script
to appear. A new section gets its reveal from the attributes alone. The Hero uses the intro (name 0,
tagline and photo 1, buttons 2 and 3, socials 4) and has no animation code; its typewriter starts at
once and shows a static title under reduced motion. Every other homepage section is markup only:
About (heading; text + photo as `items`; the three highlights as `items`), LatestPost (heading;
`#latest-post-content` as `items`, so the fetched card reveals with it), Presentations (heading; cards),
Tools (heading; Tool Cards) and the Footer (heading; the rest as `items`). Their scripts keep only what
isn't a reveal (About's timer, weather and hover cards; LatestPost's fetch). The Nav has no GSAP: it sets
`data-scrolled` past 60 px (CSS gives the backdrop, `--color-dark` at 92%) and `setMenuOpen(open)` opens and closes the mobile
menu, the hamburger's cross following `aria-expanded` in CSS. The homepage loads no GSAP or ScrollTrigger
(`tests/built-pages.test.ts` checks the build). Tests: `tests/lib/reveal.test.ts`.

**Tool previews:** the pure **preview playback rule** `previewPlayback({ onScreen, tabVisible,
reducedMotion, hovered })` (`src/lib/showcase/playback.ts`) returns `{ state: 'still' }` with reduced motion
(always), `{ state: 'paused' }` off screen or in a hidden tab, else `{ state: 'running', rate }` with
`NORMAL_RATE` (1), or `HOVER_RATE` (3) when hovered. Tests: `tests/lib/showcase-playback.test.ts`. The
**preview driver** `src/components/previews/driver.ts` does all the wiring: `drivePreviews(kind, mount)`
calls `mount(area)` once per `[data-tool-preview="<kind>"]` area, which appends its element and returns a
`Preview` — `start(rate)` (animate at that rate, resuming; called again when the rate changes), `pause()`
(hold the frame), `still()` (draw one frame, never animate) — then feeds the rule from an
IntersectionObserver per area, `visibilitychange`, the `prefers-reduced-motion` query and pointer
enter/leave on the card, calls the Preview only when the state changes, and sets `data-live` on the area
the first time it is told to run or draw still (an area that starts off screen keeps the placeholder until
it runs). `src/components/previews/load.ts` maps each kind to a dynamic `import()` of its preview module
(which default-exports its mount) and loads the kinds on the page after `window` `load`; ToolCard's
script calls it, so previews run on the homepage and `/tools`. Add a preview by writing its module and one
line in that map. `src/components/previews/frame.ts` holds what every preview shares: `rafLoop(tick)` (one
requestAnimationFrame loop, `tick(ms, rate)` each frame; `start(rate)` while running only changes the
rate), `fitCanvas(canvas, area)` (backing store at `devicePixelRatio`) and `ACCENT` / `DARK`, read from the
CSS tokens `--color-accent` / `--color-dark`. **Cube preview** (`previews/cube.ts`): CSS 3D, no three.js (three.js is only in the
Speed Cubing page's chunk). Each of the Cube module's Stickers is a div placed from its position and
normal (CSS y is down, so model turns about x and z are negated); it starts 20 random turns in, then
painted with `PAINT` from `src/lib/speed-cubing/paint.ts` (the one place each Colour's hex lives; the
Speed Cubing page paints from it too), every ~2 s takes the next move from `scramble(Math.random)`, rotates that layer on a pivot (with
`easeTurn`, dark caps where the layer meets the rest), then applies the move to the Cube model and redraws
from it, so it never drifts. The frame loop is `requestAnimationFrame` scaled by the rate, so hover speeds
it up and pausing holds mid-turn. **RPS Royale preview** (`previews/royale.ts`): a canvas running the real
Arena module (`createArena` on a 320 × 240 board, a five-a-side `Lineup`, Fighters capped at 52 px),
drawn from the production sheet at the rectangle `fighterFrame` picks, with Upset Shockwaves as accent
rings. Each frame plays `dt × rate` of round time in Arena-sized steps; once a Champion has celebrated
2.5 s it seeds a new round. `still()` draws a fresh round 6 s in; a resize redraws only once something
has been drawn. No game logic lives in the preview.

**Flowstate preview** (`previews/stars.ts`): a canvas of the Flowstate Timer's night sky with a decorative
ring timer. The sky is the **Ambiance module**'s (`src/lib/flowstate/ambiance.ts`), which owns both the
night/dawn moods and the sky itself: `CONSTELLATIONS`, `backgroundStars(random)`, `projectStar(ra, dec,
view)` (projection centred on Polaris, `view` = canvas size, pixel `scale`, `rotation`), `ROTATION_SPEED`
and `paintSky(canvas, view, dawnAmount, background)`. The timer page and the preview both paint with
`paintSky`, so they can't drift apart; the preview only picks a smaller scale and drifts 5× faster. The ring
(accent arc over a faint track, digits from the Session module's `formatTime`) counts a 25-minute focus
down in 20 s and loops; it has no timer logic. Still frame: a fixed rotation with the ring 30% done.

**RPS Royale artwork:** `public/images/rps-royale/sheet.png` is the production
128 px-cell atlas. When replacing or validating it, see
`docs/art/rps-royale/README.md` for the source art, animation preview, and
`python3 scripts/assemble-rps-sprites.py` artifact checks.

**RPS Royale logic:** every rule lives in pure modules under `src/lib/rps-royale/` —
`arena.ts` (the game: seeding, Fighter size, Duels, Shockwaves, `playOut`), `lineup.ts` (the
viewer's Lineup, device caps, and what is saved), `sprites.ts` (the sheet's grid), `fighter-frame.ts`
(`fighterFrame(fighter, duel?)`: the sheet rectangle a Fighter shows, joining Arena state to the grid;
shared by the page and the Tools-card preview). The page
`src/pages/tools/rps-royale.astro` only draws and wires the DOM. Tests: `tests/lib/rps-*.test.ts`.

**Speed Cubing:** `/tools/speed-cubing`. The cube's state and every move in standard notation live
in the pure Cube module `src/lib/speed-cubing/cube.ts` (Stickers with a position and an outward
normal; a move rotates the Stickers in some layers about one axis). The page
`src/pages/tools/speed-cubing.astro` renders it with three.js from geometry and materials only, no
image or texture assets, and owns the idle spin, drag-with-momentum and ease back to the standard
view. `parseMove` gives the Turn a move makes (axis, layers, signed quarter turns), which the page
animates on a pivot group before handing the move to the model and redrawing from it, so the drawing
never drifts. The Scramble (`src/lib/speed-cubing/scramble.ts`, injected random source) and the
turn easing (`src/lib/speed-cubing/ease.ts`) are pure too. The Solve (`src/lib/speed-cubing/solve.ts`)
returns labelled Stages — the Cross, then four F2L pairs — each the shortest face-turn sequence for that
Stage alone that keeps earlier Stages solved, by IDA* over sticker slots whose move tables are read off
the Cube module, bounded by BFS distance tables (built once, ~150 ms; the page builds them while idle via
`prepareSolve`). The last layer (`src/lib/speed-cubing/last-layer.ts`) is 2-look OLL then 2-look PLL using only the
sixteen algorithms from Sean's CFOP notes: each Look recognises its case by finding the algorithm that,
after at most one U-turn, reaches its goal; algorithms starting with `x` end with `x'` so white is on the
bottom between Stages. `solve(cube)` is the whole thing; the page celebrates (spin + glow) when it ends
solved. `src/lib/speed-cubing/playback.ts` flattens Stages into the Steps the page animates, so
the stage list's highlighting comes from the same Step as the turn, and owns the Playhead behind the step
controls (⏮ / ⏭ one move, Play / Pause, speed slider, click a stage to fast-play to its start): `forward`,
`back` (turning `inverseMove`), `playNext` and `seekStage` each return the Beats to animate and where the
Playhead lands; the page only queues them and waits its turn for anything asked mid-beat. A **Play / Learn**
toggle switches modes (`setMode`; `#learn` in the URL opens Learn): elements marked `data-mode="play|learn"`
show only in their mode, and Learn's panels are `<section data-learn-panel="…">` inside `#learn`, one shown
at a time by `showLearnPanel(name)` — add further Learn panels there. The first panel enters the viewer's
real cube: the pure Entry module `src/lib/speed-cubing/entry.ts` holds the sides painted so far
(`paint`, centres fixed; `fromFaces` in the Cube module turns them, blanks included, into Stickers the
renderer draws grey), `check(sides)` returns the Problems no real cube could have — too many of a colour
(whole sides red), a piece that doesn't exist or appears twice, and once all 54 are in a twisted corner,
flipped edge or single swapped pair (those stickers red) — and `workOutWhite(sides)` finds every white side
that makes a solvable cube: one to confirm (`confirmWhite`), several (only the differing stickers to tap
in), or none (and why). `assess(entry)` is what the page shows of it — the Problems, the white side to show
(blank where unknown) and whether the white side is open yet — `canTap` says which Stickers can be tapped
(never a `CENTRE`), and `tap` paints with the brush or clears a Sticker already that colour; the page only
wires these to the DOM. `readEntry` / `writeEntry` save it under `speed-cubing:entry`, guarded so the page
works without storage. "Teach me this scramble" loads the Play cube with `entryFromCube`; a cube confirmed
in Learn carries over into Play. Buttons above the panels (`data-learn-nav`, "Your cube / Notation /
Algorithms") switch between them. The two reference panels come from the pure module
`src/lib/speed-cubing/reference.ts`: `NOTATION` (each move the method uses — `R`, primes, `U2`, `f`, `M`,
`x` — with an explanation; tapping one turns it on a solved cube) and `GALLERY` (the sixteen Algorithms from
`last-layer.ts`, each with its step, hold instructions and Moves; `caseStart(c)` is a solved cube with the
algorithm undone by `undoMoves`, which picking a case puts on screen before its algorithm plays, with a
Replay button). Once the cube is confirmed, "Teach me to solve it" opens the walkthrough
panel: the pure Walkthrough module `src/lib/speed-cubing/walkthrough.ts` turns `solve(cube)` into one
Lesson per Stage (`walkthrough(cube)`) — exactly the solver's moves, the cube as the Lesson finds it
(`start`, which Next / Back / Replay slowly redraw from before playing it, so the cube never drifts), a
plain-English goal chosen for that cube (which Cross edges to bring down; which F2L corner and edge go in
which slot), and for OLL and PLL the case `recognise` found, with its name, the `hold` from
the gallery's `GALLERY` (prefixed with the U-turn that lines the case up, when there is one, so the hold
describes the case after it) and the notation. `lessonSteps` gives
the move Steps to animate at the Solve's pace or slowly; the walkthrough's ⏮ / ⏭ one-turn buttons stop the Lesson
playing itself and step a Playhead through those Steps with `playback.ts`'s `forward` / `back`. Tests: `tests/lib/speed-cubing-*.test.ts`.

## Stack

- **Framework:** Astro 5 (static output, no SSR)
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/vite` plugin — no `tailwind.config.ts`, config lives in `src/styles/global.css` using `@theme`)
- **Animations:** the Reveal module (CSS transitions, homepage); GSAP 3 only on the Flowstate Timer and RPS Royale pages
- **3D:** three.js (Speed Cubing)
- **Runtime / PM:** Bun
- **Testing:** Vitest
- **Hosting:** Vercel (`dist/` auto-deployed from GitHub on push to `main`)
- **Backend:** Vercel Serverless Functions (TypeScript, in `api/` at repo root), Firestore, Firebase Storage
- **Auth:** Firebase Auth (Google sign-in only)
- **Editor:** Tiptap (WYSIWYG, ProseMirror-based)
- **Domain:** `sean-mcconnell.com` (registered on Squarespace, DNS on Cloudflare → Vercel)

## Commands

```bash
bun run dev        # dev server at localhost:4321
bun run build      # builds to dist/
bun run preview    # preview the dist/ build locally
bun run test       # run vitest tests (vitest.config.ts skips .claude/** worktrees); build first: tests/built-pages.test.ts reads dist/
```

## CI/CD

Deploys are owned by Vercel's GitHub integration: push to `main` triggers a production deploy at `sean-mcconnell.com`; push to any other branch triggers a preview deploy at `<project>-<hash>.vercel.app`. The `FIREBASE_SERVICE_ACCOUNT_JSON` env var is set in Vercel project settings (not GitHub secrets) and used by the `api/` routes at runtime.

One workflow in `.github/workflows/`:

### `deploy.yml` — Build Validity (tests-only)

```
PR / push to main
  └─→ GitHub Actions: bun install → bun run build → bun run test   (build first: tests read dist/)
```

## Design Tokens

All defined in `src/styles/global.css` via Tailwind 4 `@theme`:

- **Accent color:** `#818CF8` (electric indigo) — `--color-accent`
- **Background:** `#0A0A0F` (near-black) — `--color-dark`
- **Font:** Inter (Google Fonts)
- **Dark theme only** (no light/dark toggle)

## Agent skills

### Issue tracker

Issues live as GitHub issues in `seanmac11741/sean-websites`, managed via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical triage roles, each label string equal to its name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context — `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
