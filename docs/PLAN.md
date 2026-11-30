# Portfolio v2: Structural Plan

Status: approved 2026-11-30. Every decision in section 1 is settled. Phases 0 to 4 are done; Phase 5 (content and pages) is next. This file replaces the vanilla-era roadmap, which is now archived at `docs/archive/ROADMAP-vanilla.md`.

How the docs fit together:
- `CLAUDE.md` holds the rules. It is short and loaded in every session.
- This file holds the plan, the reasoning behind the rules, the decision log and the moodboard log.
- `README.md` is the public description of the repo.

## 0. At a glance

- **Main goal: the look.** The site must look like your Subject 25 and Tactical Ink work. That means white hairline frames on black, dossier layouts, wide tech type, dense micro-data, and red used sparingly as a glowing signal. The game structure is how the visitor moves through that world. Whenever look and mechanics conflict, the look wins.
- **What it is.** Muhammad Abdullah's professional portfolio. Visitors open a *dossier* through a futuristic, game-like interface, which includes:
  - a boot sequence
  - a persistent HUD
  - an archive of project files
  - cinematic scene transitions

  Its signature is a system of custom HUD frames.
- **Who it's for.** Recruiters, studios and clients. Immersion is the main goal of the visual layer, and clarity is the main goal of the content.
- **Stack.** Next.js (App Router) with React and TypeScript, Tailwind CSS v4 and Motion, deployed on Vercel. React Three Fiber comes later.
- **Strategy.** The rebuild happens on the `next` branch. The tag `vanilla-v0` preserves the vanilla site, and production stays on `main` until the new site is better in every respect. That switch is tagged `v1.0`.
- **Build order.**
  1. Tokens
  2. Frames
  3. App shell
  4. Content
  5. Motion
  6. Transitions
  7. Contact
  8. Launch
  9. 3D

  The look comes first, motion second, and 3D last.

## 1. Decision log

| # | Decision | Outcome | Why |
|---|---|---|---|
| D1 | Identity | The brand is **Muhammad Abdullah**. The experience is **the Dossier**: the site is the file on you that a visitor is cleared to open. Your Talos pieces are the visual source of truth and appear as project content. | A professional portfolio is searched for and remembered by its owner's name. A dossier is a curated file about a person, which is what a portfolio is. It also extends the dossier style of your own Subject 25 piece. The name lives in one file (`content/site.ts`), so changing it later is cheap. |
| D2 | Accent color | Signal red is the default. Hazard yellow is only for warnings and system alerts. Each project can set its own accent. | Every reference keeps to one accent at a time, which is why they feel controlled. Accents per project make each file feel like its own level. |
| D3 | Typefaces | **Archivo** (variable width and weight) for display and body text, and **Martian Mono** for micro labels and decoding text. Both are free under the SIL Open Font License and load through `next/font`. | Archivo alone covers expanded AKIRA-style headlines and readable body text. A mono font keeps HUD data aligned and lets decoding text animate without shifting the layout. Two families keep the font download small. |
| D4 | Motion rules | Replaced by an immersion-first set of rules. The rules are in `CLAUDE.md` under Motion, and the reasoning is in section 6.1. | You set immersion as the main focus. |
| D5 | Contact delivery | A Server Action with Resend, Zod validation shared by client and server, and a honeypot field plus a minimum fill time against spam. | It gives full control over the in-world states, has no third-party branding, works without JavaScript, and teaches real server code. Resend's free tier is far above what a portfolio receives. |
| D6 | Repo strategy | Same repo. The tag `vanilla-v0` and the branch `next` were created on 2026-11-30, both local until you push them. Production stays on `main` until v1.0. | The live link keeps working and the learning history is preserved. |
| D7 | Nexus URL | `/work/nexus`, with a redirect from the old URL. | It matches the project's name, and old shared links keep working. |
| D8 | MoodBoard in git | Git-ignored and kept local, never in `public/`. Your Talos pieces enter the site as optimized copies inside their project folders. | The folder holds 15 MB of references, mostly third-party work under copyright. |
| D9 | URLs and in-world names | URLs stay plain (`/work`, `/about`, `/contact`). The in-world names appear only in on-screen labels. | Recruiters and search engines read URLs. The in-world names do their job on screen. |
| D10 | Role line | "Design Engineer" for now. You confirm it. | It matches the direction you are building toward. |
| D11 | Personal mark | A typographic "MA" placeholder until you design the real mark. | You are a brand designer. Your own mark is the most-seen brand piece on the site, and it would make a strong seventh project. |
| D12 | Visual priority | The Subject 25 and Tactical Ink style is the primary goal. The game structure serves it. The yellow references (cyberpunk.net and the phone frame) are secondary, so yellow stays rare. | Owner direction, 2026-11-30. |
| D13 | Frame vectors | I design the frames in code. When you have a specific frame in mind, you send it as an SVG, and I turn it into a frame component (section 5.5). | Frames drawn in code scale to any content size and can animate. Your vectors cover the shapes that are faster to draw than to describe. |
| D14 | Design skills | Installed 10 of Emil Kowalski's 21 skills (MIT) into `.claude/skills/` on 2026-11-30: emil-design-eng, animate, choreograph, animation-performance, review-animations, improve-animations, find-animation-opportunities, animation-vocabulary, break-ui, mobile-native. Motion is split into a control layer that follows these skills and a cinematic layer that follows the immersion-first rules (`CLAUDE.md`, Motion). | The skills set a high bar for how controls should feel. The others were left out for three reasons. Some are for other platforms (React Native, Expo, Swift). Some push libraries this project doesn't use (pick-ui-library, ask-sonner, gestures). The rest conflict with the look or the immersion goal (apple-design, remove-animations). |
| D16 | Next.js 16.4 specifics | Scaffolded with Next.js 16.4.6, React 19.3 and Tailwind 4.3 (via the Turbopack plugin). `cacheComponents` and `partialPrefetching` are kept on. `ensureStatic = "navigation"` is set on the root layout. Unknown project slugs call `notFound()`, because `dynamicParams` breaks the build with Cache Components. The bundled docs in `node_modules/next/dist/docs/` outrank memory (`AGENTS.md`). | Both features become the default in the next major version, and this site is fully static. `ensureStatic` makes the build enforce "every page is static". Without it, an unknown slug streamed a 200 status with an empty shell, which is a soft 404. With it, the response is a real 404 marked `noindex`. **Known issue:** that 404's not-found UI renders in the browser rather than in the plain HTML; revisit in Phase 5. **Phase 7 impact:** Next.js keeps recently visited routes mounted but hidden (React `<Activity>`), so transitions must not rely on pages unmounting. |
| D17 | Design system (Phase 2) | Tailwind's default colors, font sizes and font families are switched off, so only tokens exist. Nine type roles named by purpose (`type-display` … `type-micro`). Browser surfaces are themed: selection, caret, scrollbars, underlines. The display size keeps "MUHAMMAD" at about 92% of the line from 320 px up, and the large roles wrap long words instead of overflowing. Bracket labels stay, even though Impeccable bans eyebrows above headings, but they must carry real metadata (category, file ID, status), never repeat the heading. | Measured contrast on void: bone 17.09, steel 6.00, line-strong 3.84, signal 4.68, signal-bright 6.63, hazard 15.62. Signal red turned out higher than estimated, so it is safe for normal text too. Small red text still prefers `accent-bright`. Workflow note: on Windows the dev server's file watcher can miss CSS edits, so visual checks run on a production build (`next start`). |
| D18 | Frame system (Phase 3) | `geometry.ts` holds pure functions (28 Vitest tests, values worked out by hand). Tier 1 `ChamferSurface` clips only a background layer, never content or focus. Its outlined variant shrinks the inner cut by `0.586px` so 45-degree edges match straight ones. Tier 2 `Frame` measures its box and draws SVG. `useElementSize` measures when React attaches the element, so frames are present on the first paint, then a ResizeObserver tracks changes. `TitleBar` uses a clip-path one line tall (`1lh`) plus container queries. Bars are 6 px. `@types/node` is on 24 (Vercel's runtime line). Vitest 5 config is `.mts`. | **Bugs caught in the lab:** frames only appeared one frame after the first paint, a `var()` inside an SVG `fill` attribute, and the title bar's skewed background clipping letters when the title wrapped. **Content fix:** the Nexus image shows the Notes Board REST demo, not the GitHub repo the old alt text described. Alt text corrected and the file renamed `rest-demo.png`. Visual checks use headless Edge screenshots at 320, 360 and 1440 px, kept outside the repo. |
| D19 | App shell and HUD (Phase 4) | Sticky header: an MA mark with the name stacked like an ID plate, a sector readout, and inline navigation from 768 px. Below 768 px, a full-screen pause menu: a native `<dialog>` opened with `showModal()`, which gives focus management, Esc and an inert background. Footer with its own navigation. `HudChrome` is one fixed, decorative layer: a viewport frame (phone and wide variants), a tick ridge, vertical readouts in the side gutters, film grain and scanlines (14%). The textures are hidden with `prefers-contrast: more` and forced colors, and the layer is never printed. `scroll-pt-header` keeps focus and anchors clear of the sticky header. `aria-current` is `page` on the exact page and `true` inside a section. | **Bug found by testing:** after Esc, Chromium sometimes closed the dialog without firing `close` (in about 1 of 3 automated runs, with or without the fade), so `aria-expanded` stayed `true`. The page was never left blocked. The fix derives the state from the dialog `open` attribute through a MutationObserver instead of the event. Verified with a DevTools Protocol harness on headless Edge (scratchpad, not in the repo) using real phone viewports and key presses: no sideways scroll at 320 and 360 px on 8 routes, correct landmarks, one `h1` per page, the full keyboard flow, and 28 Esc rounds without a stale state. |
| D15 | Impeccable and Taste Skill | **Impeccable** (Paul Bakaus, Apache 2.0, v4.12.1) installed into `.claude/skills/impeccable` with its hooks off. Its detector program downloads from GitHub releases, checked against bundled checksums, only when it is run. **Taste Skill** (Leonxlnx, MIT, 2.5.1) not installed. | Impeccable's director workflow (shape, critique, audit, polish, typeset) fits a site with a strong point of view. Two of its detector rules (glow shadows, monospace used for a technical feel) are overridden by our design rules. Taste Skill is built for company sites and its house rules override everything: no captions under images, one section per screen, real photographs, full-colour icons. It would fight the dossier look on every UI task. |

## 2. Creative direction

### 2.1 Moodboard log

Reviewed on 2026-11-30. When you add images, I add rows here, so this table also records what has been reviewed.

| File | What it is | What we take from it |
|---|---|---|
| `Redbubble Cover-01.png` | Project Talos banner (your work) | The system voice ("TALOS PROTOCOL: ENGAGED", "> STATUS: DEPLOYMENT CONFIRMED"), a title bar with slanted stripes, a shattered mark |
| `1-05.png` | "Subject 25" dossier (your work) | The dossier format itself: chamfered panels joined by connector lines, dated log entries, image frames with corner dots, warning glyphs |
| `123231-01.png` | "AKIRA" poster (your work) | Huge extended display type, thin grid lines with chamfered bends, a red bar with a slanted end, vertical side text, an inverted light layout |
| `af7490…jpg` | HUD asset sheet (Moovor Lab) | A catalog of frame shapes, segmented bars, and radar and globe glyphs. It is the checklist for the frame component variants |
| `a5d676…jpg` | Phone HUD ("Win Youth") | Nested chassis panels with bevels, a glowing logotype over outlined kanji, barcodes and serials. A reference for mobile composition |
| `05709a…jpg` | Yellow and black phone frame | Notched frame edges, `//` hazard stripes, tiny vertical labels, a chromatic edge offset. Also a mobile reference |
| `b45eb9…jpg` | "OPRD" type poster | Reticle brackets locked onto a title, rows of coordinates, hatched stat bars |
| `ba7cfb…webp` | SurveilTrack dashboard | A working product UI: panels with bracket corners, tabs, status chips, a loading meter |
| `4f4884…jpg` | RX-0 Gundam poster | Spec-sheet typography, crosshair marks on a grid, schematic line overlays, film grain |
| `2cc32e…jpg` | Luffy Gear 5 poster | An image inside giant letterforms, a vertical title, one neon accent |
| `Screenshot 2026-11-30 120122.png` | cyberpunk.net | Chamfered buttons with a side tab, labelled modules (`/// .NEWS.MODULE_HIGHLIGHT`), condensed uppercase navigation |
| `Web Inspirations (Read it).txt` → [Ferro](https://smirnov-artur.github.io/webgl/work/ferro/) (added 2026-11-30) | A WebGL studio concept, light and rounded | Depth: a giant display word layered behind the subject, which breaks over it. One cursor-reactive WebGL moment (a glowing ferrofluid-like blob), translated into a black nano-gel ferrofluid for Phase 10, matching the Subject 25 lore. A live local-time readout in the header (pending the owner's decision). Not taken: the light palette and rounded glass UI, which conflict with D12. |

Optional: add a `MoodBoard/NOTES.md` with one line per image saying what you like about it, for example "the connector lines" or "only the typography". Then I work from your intent instead of guessing.

### 2.2 Design rules from the board

- **Color.**
  - Near-black base rather than pure `#000`, so layers can separate.
  - Bone white for text, steel greys for hairlines.
  - One accent on screen at a time (see D2).
  - Glow only on focal elements.
- **Shape.**
  - 45-degree chamfers everywhere instead of rounded corners.
  - 1px hairlines, corner brackets, notches and tabs on edges.
  - Groups of `//` stripes, crosshair marks, and connector lines that end in dots.
- **Type.** There are three roles:
  - *Display*: extended, uppercase and huge.
  - *Body*: readable, for text people actually read.
  - *Micro*: mono and uppercase with wide tracking, using `//` separators, `UNDER_SCORES`, serials and coordinates.

  Vertical text is an accent.
- **Composition.**
  - A visible grid with hairlines and crosshairs.
  - Plenty of empty black, with dense clusters of micro-data at the edges.
  - One large focal element per screen.
  - Occasional inverted (light) panels, as in AKIRA, for dramatic contrast.
- **Texture.** Film grain and faint scanlines. A subtle chromatic offset appears only during glitch moments.
- **Voice.** There are two voices, and they never mix.
  - The *system voice* is in-world micro-copy. It is decoration and is hidden from screen readers.
  - The *operator voice* is you, in clear first-person English. It carries everything a recruiter needs to read.

### 2.3 In-world vocabulary

| Real thing | In-world name | Example on screen |
|---|---|---|
| The site | The Dossier | `DOSSIER // M.ABDULLAH` |
| You | The Operator | `OPERATOR: MUHAMMAD ABDULLAH` |
| The visitor | Guest with clearance | `ACCESS GRANTED // CLEARANCE: GUEST` |
| Work page | The Archive | `ARCHIVE // 07 FILES` |
| A project | A File, with an ID from `MA-001` up | `FILE MA-007 // NEXUS` |
| About page | Operator Profile | `[ OPERATOR // PROFILE ]` |
| Contact page | Comms | `CHANNEL OPEN` |
| 404 | File not found | `FILE NOT FOUND // ACCESS PATH INVALID` |
| Runtime error | System fault | `SYSTEM FAULT // RETRY` |
| Scene transition | Uplink | `UPLINK // ARCHIVE` |

### 2.4 The game structure

| Route | In-world role | Content | Signature moments |
|---|---|---|---|
| first visit | Boot sequence | "Establishing secure link", then "access granted" | Shards assemble into the MA mark, a segmented progress bar runs, the shutter opens. Under 2 s, can be skipped, once per session |
| `/` | Title screen (the dossier's cover) | Name, role, one-line pitch, featured files, menu | A giant wordmark, menu items with target lock, ambient HUD readouts. A 3D object comes later |
| `/work` | Archive | Seven files in a grid, with category filters | Frames draw in, filter tabs have a sliding indicator, hovering shows a glitch preview |
| `/work/[slug]` | File | Header with file ID, status and specs, then brief, process, result and gallery | Each file has its own accent color, chapters respond to scroll, a link leads to the next file |
| `/about` | Operator profile | Bio, capabilities, loadout (tools), log (timeline) | A portrait inside a scanning frame, hatched stat bars |
| `/contact` | Comms | A form plus direct channels | Transmission states: transmitting, received, failed |
| 404 and errors | File not found, system fault | A way back to the archive | Static and glitch effects |

## 3. Stack

| Layer | Tool | Role | Added in |
|---|---|---|---|
| Runtime | Node.js LTS | Runs the dev server and builds | Phase 0 |
| Framework | Next.js (App Router), React | Routing, layouts, server rendering, static generation, image and font optimization | Phase 1 |
| Language | TypeScript (strict) | Types for props, content and geometry | Phase 1 |
| Styling | Tailwind CSS v4 | Utility classes, with design tokens defined in CSS through `@theme` | Phase 1 |
| Quality | ESLint, Prettier with the Tailwind class-sorting plugin | Consistent, linted code | Phase 1 |
| Tests | Vitest | Unit tests for pure logic such as frame geometry | Phase 3 |
| Motion | Motion (`motion/react`) | Animations, scroll effects, shared-layout transitions | Phase 6 |
| Forms | Server Actions, Zod, Resend | A validated contact form that delivers email | Phase 8 |
| 3D | three, @react-three/fiber, @react-three/drei | 3D scenes | Phase 10 |
| Hosting | Vercel | A preview deployment for every branch push. Production deploys from `main` | Phase 1 |

Use the latest stable version of each tool at scaffold time. These tools change quickly, so check their docs for API changes.

These are deliberately left out:

- **GSAP.** Motion covers what we need. Two animation libraries would mean two mental models and a bigger bundle.
- **Lenis or other smooth-scroll libraries.** They take over native scrolling, which hurts accessibility and feels wrong on many devices.
- **UI kits.** Their look works against the custom frame language.
- **State libraries.** React context is enough for transition, menu and FX state.
- **A CMS or Storybook.** Typed content files and the `/lab` page cover both needs.

## 4. Architecture

### 4.1 Folder structure

```
src/
  app/
    layout.tsx          root: <html>, fonts, providers, HUD chrome, boot script
    template.tsx        re-mounts on every navigation, so each page gets an enter animation
    globals.css         Tailwind import, @theme tokens, frame utilities
    page.tsx            /              title screen
    not-found.tsx       404            FILE NOT FOUND
    error.tsx           runtime errors SYSTEM FAULT
    work/
      page.tsx          /work          archive
      [slug]/page.tsx   /work/:slug    file, statically generated from content
    about/page.tsx      /about         operator profile
    contact/
      page.tsx          /contact       comms
      actions.ts        server action (Phase 8)
    lab/page.tsx        component lab: visible locally and on previews, 404 in production
    sitemap.ts          (Phase 9)
    robots.ts           (Phase 9)
  components/
    frames/             Frame, Chamfer, CornerBrackets, TitleBar, ImageFrame, geometry.ts and tests
    hud/                HudChrome, Header, PauseMenu, BootSequence, StatusReadout, FxToggle
    motion/             MotionProvider, Reveal, DecodeText, FrameDraw, TargetLock,
                        TransitionProvider, TransitionLink, Shutter
    ui/                 Button, Label, Tag, StatBar, Field
    project/            ProjectCard, FileHeader, one renderer per section kind
    three/              R3F scenes, loaded on demand (Phase 10)
  content/
    site.ts             name, role line, navigation, socials, SEO defaults
    projects/
      index.ts          ordered list and lookup helpers
      nexus/            index.ts plus its images
      project-01/ ...   placeholders until real content arrives (your Talos work goes here)
  lib/
    types.ts            Project, Section, ImageAsset
    motion.ts           easing curves, durations, shared variants
    cn.ts               className helper
    hooks/              useElementSize and similar hooks
public/                 favicon and other static files only
docs/
  PLAN.md               this file
  archive/              the vanilla-era roadmap
MoodBoard/              local references, git-ignored, never deployed
```

- **Why `src/`.** Config files stay at the root and all app code lives in one place.
- **Why images live next to their content in `content/projects/<slug>/`.** Importing an image file gives Next.js its width, height and a blur placeholder automatically. A missing image then fails the build instead of producing a broken page.

### 4.2 Rendering model

The most important new concept in this stack is the split between **Server Components** and **Client Components**.

- **Server Components** are the default for pages and layouts. They render to HTML at build time, send no JavaScript, and read content directly.
- **Client Components** are marked with `"use client"`. Anything that animates, listens for events or uses browser APIs must be one.
- Keep Client Components small and as low in the tree as possible. For example, a client `<Reveal>` can wrap children rendered on the server. The text still arrives as HTML, and only the animation logic ships as JavaScript.
- All project pages are **statically generated** with `generateStaticParams`, and Vercel's CDN serves them as plain files. There is no database. The contact action is the only server code that runs per request.

### 4.3 Content model

Project content is typed data. This continues the old `projects.js` pattern, with TypeScript now enforcing the shape.

Each case study is a list of section blocks. The type for one block is a **discriminated union**: a set of object types told apart by a `kind` field. Each project can then have its own layout without custom page code.

```ts
type ImageAsset = { src: StaticImageData; alt: string };

type Section =
  | { kind: 'text'; label: string; heading: string; body: string[] }
  | { kind: 'image'; image: ImageAsset; layout: 'full' | 'inset' | 'split'; caption?: string }
  | { kind: 'gallery'; images: ImageAsset[] }
  | { kind: 'specs'; items: { label: string; value: string }[] }
  | { kind: 'palette'; colors: { name: string; hex: string }[] }
  | { kind: 'code'; language: string; code: string; caption?: string };

type Project = {
  slug: string;              // 'nexus'
  fileId: string;            // 'MA-007', the in-world ID shown in the HUD
  title: string;
  category: 'branding' | 'software';
  label: string;             // '[ BRANDING // GAMING ]'
  year: number;
  role: string;
  tools: string[];
  accent?: string;           // overrides the accent color on this file's pages
  summary: string;
  cover: ImageAsset;
  sections: Section[];
  links?: { label: string; href: string }[];
};
```

These block kinds are a starting set. A new `kind` is added only when a real project needs it. The problem, process and result copy that Nexus already has becomes three `text` sections.

### 4.4 Routes and old URLs

The vanilla site is public, so people may already have its URLs. Redirects in `next.config.ts` map them permanently:

| Old | New |
|---|---|
| `/index.html` | `/` |
| `/work.html` | `/work` |
| `/project.html?id=multithreaded-http-server` | `/work/nexus` |
| `/about.html`, `/contact.html` | `/about`, `/contact` |

Work filters move into the URL (`/work?type=branding`). A filtered view can then be shared, and the back button undoes a filter change. The filter is read in the browser, so the page stays static.

## 5. The frame system

The frame system is the visual signature. It gets its own phase, and each part is built and tested on its own on the `/lab` page before any real page uses it.

### 5.1 Anatomy

Based on the HUD sheet and the dossier references, a frame has these parts:

- **Outline.** A polygon with chamfered corners. Any combination of corners can be cut, each to its own size. Edges can have notches and tabs.
- **Decorations.** Corner brackets, tick marks, dots and nodes, groups of `//` stripes, micro-labels pinned to edges, and connector lines to other frames.
- **Fill.** Transparent, solid, or bevelled.
- **States.** Idle, hover or focus ("target lock"), pressed, and disabled.
- **Entrance.** The stroke draws in first, then the decorations appear one by one, then the content.

### 5.2 Two implementation tiers

| | Tier 1: CSS chamfers | Tier 2: SVG frames |
|---|---|---|
| How | `clip-path: polygon()` with cut sizes in `px` and `calc()`, exposed as Tailwind utilities | An absolutely positioned `<svg>` overlay. Its path is computed from the element's measured size (ResizeObserver) |
| JavaScript | None | A little: one size hook and pure geometry functions |
| Good for | Solid shapes: buttons, chips, image masks, filled panels | Stroke-only outlines, notches, tabs, ticks, connectors, draw-in animation |
| Limits | Clips everything inside, including focus outlines and shadows. Cannot draw a transparent outline | Needs one render after mount to measure. The frames are decorative, so the short delay fits the "boot up" feel and causes no layout shift |

The geometry lives in `frames/geometry.ts` as pure functions. They take a size and a config, return points, and turn those points into an SVG path or a CSS polygon. Pure functions are easy to unit-test, so the tests can check the geometry code without anyone inspecting every case by eye.

### 5.3 Focus and accessibility rules

- **Focus outlines.** `clip-path` clips the browser's focus outline. An interactive chamfered element therefore clips an inner layer instead of itself, and draws its focus state outside the clip.
- **Target lock.** One set of corner brackets snaps to whatever is hovered or focused with the keyboard, using Motion `layoutId`. The required visible focus becomes a signature effect.
- **Decoration is hidden.** Every decorative SVG and HUD readout is `aria-hidden`. Bracket labels such as `[ BRANDING // GAMING ]` render their brackets and slashes as hidden decoration, so screen readers say "Branding, Gaming".
- **Connectors.** Connector lines appear only on large screens. On phones the layout stacks.

### 5.4 Components

| Component | What it is |
|---|---|
| `Chamfer` | The Tier 1 wrapper |
| `Frame` | The Tier 2 frame, with panel, card, title-bar and window variants |
| `CornerBrackets` | Bracket corners around an element |
| `TitleBar` | A header with slanted stripes, from your Talos and Subject 25 pieces |
| `ImageFrame` | `next/image` inside a chamfered mask |
| `Button` | A chamfered button with a side tab, as on cyberpunk.net |
| `Tag` | Tag and status chip |
| `StatBar` | A hatched bar, from the OPRD poster |
| `Connector` | Lines between frames, desktop only |

### 5.5 Frame vectors you supply

You only need to send these when there is a specific shape you want. Most frames are drawn in code.

1. **Drop the SVG in `MoodBoard/frames/`.** Export it from Illustrator or Figma with the strokes kept as strokes, not expanded into shapes.
2. **I clean it up.** I strip editor metadata and switch the colors to `currentColor`, so the token colors apply. I also mark which parts must keep their exact size (corners, notches, tabs) and which parts can stretch (straight edges).
3. **I make it a component in `src/components/frames/vectors/`.**
   - A fixed-size ornament stays a plain SVG.
   - A frame that has to wrap content is rebuilt from its parts. The corners stay sharp at any size, the edges stretch, and the stroke can still draw itself in.
4. **It goes on `/lab` at 360, 768 and 1440 px** before any page uses it.

## 6. Motion system

### 6.1 The motion rules and the reasoning behind them

The rules are in `CLAUDE.md` under Motion. This section explains why they're shaped the way they are.

- **Immersion first.** The experience is the point, so there's no time limit on scene transitions. The boot sequence is the one exception. It stands between a first-time visitor and everything else, so it stays under 2 s and can be skipped.
- **No dead time.**
  - A long sequence feels cinematic when it carries information and responds to input. When it does neither, it feels like a loading screen.
  - Games keep long transitions from feeling slow by letting any input fast-forward them, switching straight to a newly chosen destination, and doing the loading behind the animation.
- **Full the first time, shorter after.** Games play a cinematic once and shorten it on repeats. The first impression stays big, and a recruiter browsing seven files isn't slowed down.
- **Which properties to animate.**
  - `transform` and `opacity` run on the GPU compositor without recalculating layout or repainting.
  - Paint-only properties cost more but are fine on small areas.
  - Layout properties force the browser to recompute the page on every frame. They are the usual cause of janky animation.
- **FX toggle.** Heavy motion is part of the site's identity, so the site has its own settings switch, as games do. It works alongside the operating system's reduced-motion setting.
- **Flash safety.** Glitch styles come close to flashing. More than three flashes per second can trigger seizures (WCAG 2.3.1), so this limit is never broken.
- **Bundle size.** Motion's `LazyMotion` loads only the features we use, and the lightweight `m` component keeps the initial JavaScript small.

### 6.2 Effects

| Effect | What the visitor sees | Technique | Reduced motion |
|---|---|---|---|
| Reveal | Sections slide and fade in on scroll | `whileInView`, transform and opacity | Fade only |
| FrameDraw | Frame outlines draw themselves | SVG `pathLength` | The frame appears already drawn |
| DecodeText | Labels decrypt from random glyphs | Text swaps in fixed-width mono, with space reserved | The final text appears immediately |
| TargetLock | Brackets snap onto the hovered or focused item | Motion `layoutId` | The brackets jump without moving across |
| Glitch | RGB split and slicing on hover and during transitions | Layered copies, transform, stepped `clip-path` | Off |
| Scroll HUD | A "SYNC 64%" readout and parallax layers in files | `useScroll` and `useTransform` | The readout only, with no parallax |
| StatFill | Stat bars and counters fill up | transform `scaleX` | The final state appears immediately |
| Shutter | The scene transition between routes | Panels translate in and out | A short crossfade |
| Boot | The first-visit boot sequence | A sequenced timeline | One quick fade |
| Ambient | Grain and scanlines | A static texture, or an oversized tile shifted in steps | Static |

DecodeText gives screen readers the final text and hides the scrambling glyphs with `aria-hidden`.

### 6.3 Page transitions in the App Router

The App Router replaces the old page immediately, so exit animations (`AnimatePresence` on a route change) don't work reliably. The plan uses the "curtain" pattern instead, which also fits the game metaphor:

1. `TransitionLink` wraps `next/link`. On a plain left-click it prevents the default navigation, asks `TransitionProvider` to close the shutter, and then calls `router.push()`. Ctrl-click, Cmd-click and middle-click are left alone, so opening a link in a new tab still works.
2. The shutter shows the destination (`UPLINK // ARCHIVE`) while the page swaps behind it. Prefetching makes the swap almost instant.
3. The provider detects the new pathname and opens the shutter. `template.tsx` plays the new page's enter animation.
4. If the visitor clicks another link while the shutter is moving, the transition switches to the new destination instead of queuing a second one. Any key or click during a long sequence fast-forwards it.
5. The browser's back and forward buttons skip the shutter and play only the enter animation.
6. After each navigation, focus and scroll are checked so keyboard and screen-reader users start at the top of the new page.

The native View Transitions API is the long-term alternative. We'll check its React and Next.js support when we reach Phase 7.

### 6.4 Showing the boot sequence without a flash

The server can't know whether this browser has already seen the boot sequence, because that is stored in `sessionStorage`. A tiny inline script in `<head>` runs before the first paint and adds `data-booted` to `<html>`. CSS hides the boot overlay when that attribute is present.

This prevents two flashes:
- returning visitors briefly seeing the boot screen
- first-time visitors briefly seeing the page before it

Dark-mode sites use the same technique to avoid a flash of the light theme.

## 7. Production standards

The rules are in `CLAUDE.md`. This section covers how they are checked.

- **Accessibility.**
  - Run Lighthouse and the axe browser extension.
  - Do one run using only the keyboard.
  - Test with NVDA, a free screen reader for Windows.
  - Toggle reduced motion in the operating system and with the site's FX toggle.
- **Performance.** Measure LCP, CLS and INP on the Vercel preview with the mobile profile, and use the DevTools Performance panel for each signature effect. LCP is when the main content becomes visible, CLS is layout shift, and INP is response to input.
- **SEO and sharing.**
  - Metadata for every page, with each project's metadata generated from its data.
  - Open Graph images.
  - `sitemap.ts` and `robots.ts`.
  - A set of favicons.
- **Quality gates.** The scripts in `package.json` are `dev`, `build`, `lint`, `typecheck`, `format` and `test`. `lint`, `typecheck`, `test` and `build` must pass before every review point.
- **Devices.** Test in Chrome, Edge and Firefox on desktop, and on a real Android or iOS phone. Every frame and layout is designed at 360 px wide from the start. The two phone-format moodboard references guide this.

## 8. Roadmap

Each phase ends with a review point. I explain what was built, you test it locally and on the preview URL, and you decide whether to commit.

### Phase 0: Prepare (in progress)

- [x] Decisions D1 to D11 settled (section 1).
- [x] Tag `vanilla-v0` created on the last vanilla commit, and branch `next` created. Both are local until you push them.
- [x] `CLAUDE.md` rewritten with the new rules. `README.md` rewritten as the public description of the repo.
- [x] Old roadmap archived. `MoodBoard/` git-ignored.
- [x] Node.js installed (v26.13.1).
- [x] Phase 0 changes committed on `next` (28a4890, f18986d, 26837f9).
- Optional: start `MoodBoard/NOTES.md`.

**Done when:**
- Node runs.
- The tag and the branch exist.
- The Phase 0 changes are committed on `next`.

### Phase 1: Scaffold and toolchain

Status: done on 2026-11-30. The Vercel preview for `next` builds successfully. Preview links require a Vercel login (Deployment Protection).

- Scaffold the app:
  - Run `create-next-app@latest` with TypeScript, ESLint, Tailwind, the App Router, a `src/` directory and the `@/*` import alias.
  - `create-next-app` refuses to run in a folder that already contains files, so it scaffolds into a temporary folder and the generated files are moved in.
- Remove the vanilla files on `next`. The tag keeps them.
- Add Prettier with the Tailwind plugin and the scripts from section 7.
- Create the empty folder skeleton and route files.
- Push the branch to get a Vercel preview. If Vercel still treats the site as static, set the framework to Next.js in the project settings or with `"framework": "nextjs"` in `vercel.json`.

**Done when:**
- `npm run build` passes.
- The branch has a working preview URL.
- Production still shows the vanilla site.

**You'll learn:** how a Next.js project is laid out, the App Router's file conventions, npm scripts, and the difference between preview and production deployments.

### Phase 2: Design tokens and the lab

Status: done on 2026-11-30 (D17). Checked visually at 320, 360 and 1440 px.

- Add `@theme` tokens for colors (including the lighter red tint for small text), the type scale, spacing, chamfer sizes and easing curves.
- Load Archivo and Martian Mono through `next/font`, and set up base typography.
- Build a `Label` component that renders bracket notation accessibly.
- Create the `/lab` page. It is visible locally and on previews, and returns 404 in production using a `VERCEL_ENV` check.

**Done when:**
- The lab shows the palette, the type roles and the labels.
- Contrast is checked.

**You'll learn:** Tailwind v4 `@theme`, CSS custom properties as design tokens, and `next/font`.

### Phase 3: Frame system

Status: done on 2026-11-30 (D18). Every variant is on `/lab` at 360, 768 and full width, and the 28 unit tests pass.

- Build `geometry.ts` with Vitest tests.
- Build `Chamfer`, `Frame`, `CornerBrackets`, `TitleBar`, `ImageFrame`, `Button`, `Tag` and `StatBar`.
- Add focus states and a static version of target lock. The motion comes in Phase 6.

**Done when:**
- The lab shows every variant at 360, 768 and 1440 px.
- Every interactive variant has a visible keyboard focus state.
- The geometry tests pass.

**You'll learn:** SVG coordinates and paths, `clip-path`, ResizeObserver, custom hooks, typed component variants, and unit tests for pure functions.

### Phase 4: App shell and HUD

Status: done on 2026-11-30 (D19). Every check in the done-when list passes in automated runs at 320, 360 and 1440 px.

- Build the root layout:
  - a skip link
  - a header with the wordmark
  - HUD chrome, decorative and `aria-hidden`
  - a footer
  - static grain and scanlines
- Build the mobile "pause menu" as an accessible dialog.
- Create every route with placeholder content and metadata, plus the `not-found` and `error` pages.

**Done when:**
- Every route can be reached with the keyboard.
- The landmarks are correct.
- Nothing scrolls horizontally at 360 px.

**You'll learn:** nested layouts, the Metadata API, accessible dialogs, and `inert`.

### Phase 5: Content and pages

- Add `types.ts` and `content/projects/`:
  - Migrate Nexus with its copy and image.
  - Add six placeholders, which your Talos work and other projects replace as you supply them.
  - Carry over the Home and About copy from the old site, but not its design.
- Build the Archive grid with filters driven by the URL.
- Build the File page with:
  - `generateStaticParams` and metadata generated from each project
  - a renderer for each section kind
  - the per-file accent
  - a link to the next file
- Add the old-URL redirects.

**Done when:**
- All seven files render from data.
- An unknown slug shows FILE NOT FOUND.
- Old URLs redirect.
- The build output lists every page as static.

**You'll learn:** discriminated unions, static generation, dynamic route parameters, using the URL as state, and redirects.

### Phase 6: Motion foundations

- Add `MotionProvider` (`LazyMotion` and `MotionConfig`) and the motion tokens.
- Add the FX toggle to the HUD. It is saved per visitor and combined with the operating system's setting.
- Build the effects from section 6.2 and apply them to the pages.

**Done when:**
- Each effect is in the lab.
- Each effect works with reduced motion on and off, both from the operating system and from the FX toggle.
- CLS stays near 0.
- Animations stay smooth on your laptop and on a phone.

**You'll learn:** Motion variants, `whileInView`, `layoutId`, `useScroll`, client boundaries, and performance profiling.

### Phase 7: Scene transitions and boot sequence

- Build `TransitionProvider`, `TransitionLink`, `Shutter`, and the enter animations in `template.tsx`.
- Build the boot sequence with the no-flash script.
- Add the full-first, shorter-after behavior.

**Done when:**
- Every internal link plays the transition.
- Ctrl-click and Cmd-click still open a new tab.
- Back and forward work.
- Any input fast-forwards a long sequence, and a second click mid-transition goes to the new destination.
- The boot sequence shows once per session, and any input skips it.
- Repeat visits to a section play the shorter version.
- Reduced mode gives instant transitions or crossfades.

**You'll learn:** navigation in the App Router, modelling UI as a small state machine, and avoiding flashes during hydration.

### Phase 8: Comms (contact)

- Build the form:
  - fields with labels and inline errors
  - an `aria-live` status message
  - one Zod schema shared by client and server
  - the Server Action, with delivery through Resend
  - a honeypot field and a minimum fill time
  - states: idle, transmitting, received and failed
- Keep secrets in `.env.local` locally and in Vercel's environment variables. They are never committed.

**Done when:**
- A test message from the preview deployment reaches your inbox.
- Both the client and the server reject invalid input.
- The form still submits with JavaScript disabled.

**You'll learn:** Server Actions, validation on both sides, environment variables and secrets, and progressive enhancement.

### Phase 9: Production pass and v1.0 launch

- **Content and metadata.**
  - A real content pass: final copy and optimized images.
  - Open Graph images, the sitemap, robots and favicons.
  - Optional: Vercel Web Analytics, Speed Insights and a custom domain.
- **Audits.**
  - Run the audits from section 7.
  - Search for `PLACEHOLDER` on every page you show, and fix anything it finds.
- **Release.** Merge `next` into `main`, which switches production to the new site, and tag `v1.0`.

**Done when:**
- Lighthouse scores at least 95 for accessibility, best practices and SEO.
- Lighthouse performance is at least 90 on desktop and at least 80 on mobile.
- The search finds no placeholders.
- Production serves the new site.
- Old URLs redirect.

### Phase 10: 3D layer

- Add three, React Three Fiber and drei.
- Build a hero scene: either the MA mark as 3D shards in the shattered style of your Talos mark, or a wireframe globe.
- Keep it cheap:
  - Load it with a dynamic import and server-side rendering off.
  - Render only when something changes, pause when it's off-screen, and cap the device pixel ratio.
  - Show a poster image in reduced mode, without WebGL, and on small screens.

**Done when:**
- The scene runs smoothly on your laptop.
- Mobile LCP doesn't get worse.
- The fallback works.

**You'll learn:** the Three.js scene graph, declarative 3D with React Three Fiber, the render loop, and GPU performance.

### Later, only if wanted

Each of these would be a separate decision and is not part of v1:
- Opt-in sound design, off by default.
- A custom reticle cursor on desktop.
- A "files accessed 3/7" progress counter.
- Arrow-key menu navigation.
- Easter eggs.

## 9. Guardrails

- **The fiction wraps the content and never replaces it.** Project and About copy stays plain and specific, and URLs, titles and headings stay in plain English. Otherwise the site looks impressive and says nothing.
- **Stat bars show honest facts.** Percentage skill bars such as "React 80%" are a known portfolio anti-pattern, because the numbers mean nothing. Use the visual for real facts instead: years, projects shipped, or levels such as ACTIVE and TRAINING.
- **3D comes last.** It is the most expensive part and the least essential. Frames, type and motion carry most of the impression. 3D adds to a site that already works.

## 10. Working agreement

- I make the architecture and implementation decisions, explain them, and record them in section 1. You step in whenever you have an opinion.
- I ask you about identity, personal content and taste.
- I build each phase in chunks you can review, and explain the important concepts and decisions rather than every line.
- You review in the browser and on the preview URL. Nothing is committed or pushed without your explicit approval.
- I check `MoodBoard/` again at the start of each design-heavy phase (2, 3, 6, 7 and 10), and whenever you say it has changed.
- This plan is a living document. Settled decisions go into section 1, and finished phases get checked off.
