# Portfolio: Project Rules

These rules replace all instructions from the vanilla HTML/CSS/JS phase, as of 2026-11-30. When they conflict, follow this order: the owner's direct instruction, then this file, then `docs/PLAN.md`.

- `docs/PLAN.md` holds the build plan, the decision log, the in-world glossary, the moodboard log and the reasoning behind these rules.
- `README.md` is the public description of the repo.
- The HTML, CSS and JS files at the root are the old vanilla site, preserved in the git tag `vanilla-v0`. Phase 1 removes them. Do not build on them or take design cues from them.

## Project

- This is the professional portfolio of **Muhammad Abdullah**. It shows three projects: **Project Talos**, a cyberpunk brand identity; **Nexus**, a multithreaded HTTP server written in C++; and **The Dossier**, this site. More join when their real content is ready.
- Purpose: get the owner hired. Audience: recruiters, studios and clients.
- Experience: a dossier with the *feel* of a game. Motion and pacing create that feel: an intro, cinematic scene cuts and a page boot. At rest the pages read as a dossier; the cinematic layer is openly game-inspired, after the game UI showreel in `MoodBoard/` and the "Three FUIs" reference (D29, D31 in `docs/PLAN.md`).
- Goals:
  - The main goal is the look: the owner's Subject 25 and Tactical Ink work, cyberpunk in subject and minimal in execution.
    - Crisp white hairlines on black, big thin type and lots of empty space.
    - A few meaningful labels, and red used rarely as a signal.
    - When look and game mechanics conflict, the look wins.
  - Immersion is the goal of the motion layer.
  - Clarity is the goal of the content.
- Visual source of truth: the owner's own Talos work in `MoodBoard/` (`1-05.png`, `123231-01.png`, `Redbubble Cover-01.png`). The other images there are supporting references.
- At the start of design work, check `MoodBoard/` for new images and log them in `docs/PLAN.md`.

## Identity and content

- The brand is the owner's name. The experience is "the Dossier". Name strings live only in `src/content/site.ts`.
- There are two voices, and they never mix:
  - The **system voice** is in-world HUD micro-copy. It is decoration and is hidden from screen readers.
  - The **operator voice** is clear first-person English and carries all real content.
- Real information never appears only in the system voice.
- Use the in-world vocabulary from the glossary in `docs/PLAN.md` (Archive, File, Operator, Comms).
- URLs, page titles and headings stay in plain English: `/work`, `/about`, `/contact`.
- Section labels use bracket notation such as `[ BRANDING // GAMING ]`. Screen readers skip the brackets and slashes as decoration.
- No emojis anywhere in the site.
- Use placeholder text and images until the owner supplies real content. Mark every placeholder with `PLACEHOLDER` in the content files so none ships by accident.

## Stack

- Next.js (App Router), React, TypeScript (strict), Tailwind CSS v4, Motion (`motion/react`), Vitest, Zod (`zod/mini`), Vercel, Node.js LTS.
- Email goes through Resend's REST API with `fetch`, with no SDK (D25).
- 3D: raw WebGL2 on a worker thread (D37, `src/components/space/`). three is only on `/lab/3d` (D35). React Three Fiber and drei were removed in D36, because they doubled the 3D download.
- Any other dependency needs a clear reason. Record the reason in the decision log and tell the owner.
- Not used: GSAP, smooth-scroll libraries, UI kits, global state libraries, CSS-in-JS.

## Architecture

- This is Next.js 16.4, which is newer than training data. Before using a Next.js API, read its guide in `node_modules/next/dist/docs/` (see `AGENTS.md`).
- Cache Components is on, and the root layout sets `ensureStatic = "navigation"`, so the build fails if any route would render per request.
  - Don't use `dynamicParams`.
  - Unknown slugs call `notFound()`.
  - `generateStaticParams` returns at least one entry.
  - A new project's slug also goes in `src/content/projects/slugs.ts`, which routes unknown slugs to the static 404. The build fails if the two lists differ.
- Follow the folder structure in `docs/PLAN.md` section 4.1.
- Components are Server Components by default. Use `"use client"` only for components that animate, handle events or use browser APIs.
- Keep Client Components small and low in the tree. Pass server-rendered children into them.
- Content is typed data in `src/content/`. Pages never hard-code project content.
- Every `page.tsx` renders its content inside `<PageShell>` (`src/components/page/`), the one page template: backdrop, first screen, sections, call to action. An inner page's first screen is a `Stage` (D42). It renders `<Scene>`, so navigating to the page plays the scene cut (D24, D26 in `docs/PLAN.md`).
- Scene cuts (D31): `SceneDirector` holds a link's own navigation and starts the cut at the click; `src/lib/cut-store.ts` runs it (cover, then the push, when nothing on screen moves, then the reveal) and navigates itself with the transition type "cut"; `SceneHud` renders the overlay; `src/app/boot.css` animates it and the page assembly. What the overlay says comes from content (`src/lib/cut-targets.ts`) and must be real data.
- Every page's first screen is built from planes (`data-form-plane`: left, right, top, bottom), and its headings use `SliceText`, so the page assembly reaches every page.
- Project images sit next to their content and are imported statically.
- Every page is statically generated. The contact Server Action is the only server code that runs at request time.
  - It never throws: every outcome becomes a form state (D25).
  - It re-checks every input with the shared schema, because anyone can post to it.
- Secrets live only in environment variables: `.env.local` locally (git-ignored) and Vercel's settings when deployed. `.env.example` lists their names. Server code that reads a secret imports `server-only`.
- Design tokens live in `@theme` in `src/app/globals.css`. Components use tokens, never raw hex values, raw durations or magic numbers. Chamfer sizes are the exception: they live in `src/components/frames/tokens.ts`, because the geometry code does math with them.
- Frames come from `src/components/frames/`; panels, ID cards, tiles and code windows from `src/components/panels/`; page parts from `src/components/page/`. Pages never build one-off chamfers, clip-paths or decorations. Extend the library instead.
  - `Outline` (CSS borders plus one-device-pixel SVG diagonals) is the default frame: it is in the server HTML and needs no JavaScript.
  - The measured SVG `Frame` is for notches, tabs and bars, and for frames that draw themselves in.
- Design frames yourself in code. When the owner supplies SVG frame vectors, convert them into components with the process in `docs/PLAN.md` section 5.5.
- Build and check new visual components on `/lab` before pages use them.
- The 3D space (D37) lives in `src/components/space/` and stays mounted in the root layout. `world.ts` says what hangs where, `engine.ts` draws it, `forge.ts` cuts the chrome objects.
  - A new page gets a station in `world.ts`, a still from `scripts/space/build-posters.mjs`, and one object that is about that page.
  - Run the stills script again whenever the space or a page's first screen changes.
- Lab 3D (D35) lives in `src/components/three/`, shown on `/lab/3d` inside `HeroLab`.
  - Every scene has a server-rendered still that shows from the first paint, so the slot is never empty on a slow network. The 3D's first frame matches the still and replaces it (D36). The still stays for no JavaScript, no WebGL2 and reduced motion.
  - Use plain three.js with named imports, and keep imperative three.js code in plain modules (like `station.ts`); React only mounts it.
  - Draw lines as native WebGL lines (one device pixel). Use no post-processing, `flat` (no tone mapping) and the device's own pixel ratio, and draw frames only on demand.

## Design

The direction is D37, D41 and D42 in `docs/PLAN.md` (approved 2026-12-24): one 3D space behind every page, with a dossier of HUD panels (D26) in front of it. Futuristic and clean.

- **Only one thing on a screen is sharp.** The room is sharp while the camera flies and melts into soft, dim light once there is something to read.
- **Words never stand on a picture.** Text gets clear black behind it.
- **One live chrome object per page**, in one ring, and it is about that page. On inner pages the words are on the left and the object on the right.
- Every card and list must be understood at first glance.

- Four layers, in this contrast order:
  - **Backdrop:** the 3D space, out of focus and dim behind anything that is read.
  - **Structure:** title plates, section bars, panels with cut corners, tabs, ticks, barcodes and serials, in steel and `line-strong`.
  - **Content:** the operator's words, in panels, first in the reading order.
  - **Signal:** red.
- One focal element per screen, and at most one glow per page, on that element.
- At most one red button on any one screen (the owner's rule, 2026-12-06), and since D32 (2026-12-08) no button has a red fill at all. Small red lines, nodes and red text don't count. The header carries no red button, because it is on every screen. `npm run verify` checks this.
- Colors:
  - Near-black base, bone-white text, steel-grey hairlines.
  - Signal red is the brand accent, with set jobs: the primary action's signal square, the current page, signal lines and nodes, corner pieces, invalid fields.
  - Buttons (D32) are chamfered panels with a hairline frame and an optional index ("01"). The primary is a raised plate in a steel frame with one small red square; on hover a bone fill wipes in and the label turns void. The outline variant is the frame alone.
  - One accent family per screen. A project can set its own accent for its pages.
  - Hazard yellow is only for real warnings. Syntax colours appear only inside code windows.
- Shapes:
  - 45-degree cuts on frames, panels and filled shapes, never rounded corners.
  - Corner brackets mark keyboard focus. Under the pointer, anything clickable gets the target lock (`TargetLock`, D32): brackets that close in with one soft flicker, centred on what the eye reads, with no label.
  - Notches, tabs, ticks, bars and `//` stripes are allowed where a library component defines them, never improvised on a page.
- Readouts and the system voice:
  - Every readout shows real data: file IDs, counts, years, section numbers, the build and commit, the owner's base and local time.
  - No fake alarms or fake progress: no threat, trojan, breach, hack, virus, "downloading" or made-up percentages.
  - Fictional keywords (`src/content/keywords.ts`, D32, the owner's request) follow the grammar of the owner's AKIRA and Talos designs: `NAME.YEAR`, `NAME/MK-1`, `KEY: VALUE`, `NN//WORD`, short slogans. They are decoration: hidden from screen readers, never alarms, never made-up numbers (numbers in them are real counts and years).
  - The screen's margins carry the edge rails (`EdgeHud`, D32): on the right, a vertical slogan strip and a scroll gauge from 64rem (the left strip was removed at the owner's request, 2026-12-15), plus readouts (route, local time, archive count, class, slogan, dial) a step larger from 105rem. Beside the content, never over it.
- No textures: no grain, scanlines or noise. Dot fields and crosshairs are sparse vector marks, never 1px stripes.
- Rendering:
  - Straight hairlines are CSS borders.
  - Diagonals are SVG strokes one device pixel wide (`--hair`).
  - Check visual changes at 125% display scaling, the owner's setting, as well as at 100% (`npm run shots`).
- Type:
  - Jura for titles (thin, 300, widely spaced capitals) and for every sentence.
  - Orbitron for labels, buttons, numbers and the MA mark, never for big titles.
  - Martian Mono for code only.
  - Letters never change weight, width or colour under the pointer (the owner's rule, 2026-12-23). The frame, the line or the arrow answers instead.
  - Titles are fitted to their line at build time (`src/lib/type-fit.ts`). Other sizes come from the scale in `globals.css`. The font files come from `scripts/type/build.mjs`.
  - Judge type on the real page, on the background it stands on. Rejected for big titles: Michroma, Science Gothic, Orbitron, and a typeface drawn in code.
- Design at 360 px first. Every layout and frame must work from 360 px to wide desktop with no horizontal scroll. Page grids start from `grid-cols-1` so long content (code) never widens a phone layout.

## Motion

Motion has two layers, and each follows its own rules:

- **The control layer:** buttons, hovers, focus, menus, filters, tabs and form feedback.
  - It follows the Emil Kowalski design skills in `.claude/skills/`: ease-out, 150–250 ms, and at most 500 ms for dialogs and menus.
  - Actions repeated many times or started from the keyboard get no animation or near-instant animation.
  - Controls must feel immediate.
- **The cinematic layer:** the intro, scene transitions, frame draw-ins and entrances. It follows the immersion-first rules below.
- Where a skill conflicts with these rules, these rules win. For example, skills may say "remove the animation" or "keep everything under 300 ms".

1. **Immersion first.** A sequence lasts as long as the moment needs. The intro is the one every first-time visitor must sit through, so:
   - Any key, click or tap skips it.
   - It shows once per session.
   - Its length is the owner's call: about 5 s since 2026-12-08 (it was capped at 2 s before).
   - Every page and cut is born in one grammar (D31): line, shell, guide lines, data, red signal, lock. Elements must visibly come to life; headings lock in, they never type on.
2. **No dead time.** Anything longer than about 1 s must:
   - fast-forward on any input
   - switch to the new destination if the visitor picks one mid-transition
   - overlap with loading, using prefetch so it never waits on the network
   - show useful information, such as the destination, file ID or status
3. **Full the first time, shorter after.** A sequence plays in full the first time in a session and in a shorter form when it repeats.
4. **Properties.**
   - Anything that moves or loops animates only `transform` and `opacity`.
   - Signature effects may also animate paint-only properties: `clip-path`, SVG stroke and path, color, decoding text, and filters on small elements.
   - Never animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`). Use transforms or Motion layout animations instead.
   - One animation per property per element. A second animation on the same property sends both to the main thread. Arrive on one property and leave on another (`scale` and `transform`, `translate` and `transform`), let the container leave, or generate one whole-life animation (`choreography.ts`).
   - Nothing runs on the main thread while a sequence plays: no animations on SVG child elements, and no animation without a visible change. A frame waiting on one is dropped whole.
   - A large layer ends its animation only at a still moment: the browser redraws a layer when its animation ends.
5. **Performance.**
   - Motion stays smooth on a mid-range laptop and phone.
   - Profile every signature effect in the DevTools Performance panel before calling it done, and measure the sequences with `npm run scenes -- frames` and `cutframes` (Chrome's own frame verdicts on a production build).
   - Pause loops when they are off-screen or the tab is hidden.
   - Use `LazyMotion` with `m` components.
6. **Tokens.** All durations and easing curves come from `src/lib/motion.ts`. The cinematic sequences (cuts, intro, page assembly, ambient loops) are timed in `src/lib/choreography.ts`, which the root layout writes out as CSS custom properties; never hard-code their times in CSS.
7. **Reduced motion.** Respect `prefers-reduced-motion` and the site's FX toggle. In reduced mode:
   - There is no movement, parallax, scroll-linked motion or camera motion.
   - Transitions become short crossfades.
   - Decoding text shows its final text immediately.
   - Content and functionality stay the same.
8. **Flash safety.** Nothing flashes more than three times per second: `choreography.test.ts` counts the large flashes in every sequence. Glitch is limited to the cut's short page jitter and the headings' slice lock-in (D31). No full-screen flashes of saturated red.
9. **Content first.** The server HTML already contains the final content above the fold. Motion enhances content that is already there and never holds its only copy.

## Design skills

- `.claude/skills/` holds Emil Kowalski's skills and Impeccable. They are advisory, and when they conflict with this file, this file wins.
- Use Impeccable's craft floor. Its `quieter` and `distill` guidance applies inside the D26 direction: dense is intended, but every element sits in a layer and in the library, and decoration never outshines content. Its warnings about glow and fake data apply here.
- Only the identity choices are protected from "fixing":
  - the Jura and Orbitron type pairing (D41)
  - bracket labels that carry real metadata
  - 45-degree cuts and the HUD panel library
- Impeccable's automatic detector hook stays off. Run its detector manually only when asked.

## Accessibility

- Use semantic landmarks, one `h1` per page, logical heading order and a skip link.
- Use links for navigation and buttons for actions.
- Everything works with the keyboard. Every interactive element has a visible focus state: target-lock brackets or a clear outline.
- Contrast:
  - Text needs at least 4.5:1. Large text and UI shapes need at least 3:1.
  - Use signal red for large text and shapes. Small red text uses the lighter tint token.
- Mark decorative SVG, HUD readouts and system-voice text `aria-hidden`. Animated text exposes its final text to screen readers.
- Dialogs move focus inside, close on Esc and make the background inert.
- Meaningful images get useful `alt` text. Decorative images get `alt=""`.

## Performance

- Targets, measured on the mobile profile of the preview deployment:
  - LCP under 2.5 s
  - CLS under 0.1
  - INP under 200 ms
- Load fonts through `next/font`.
- Load images through `next/image` with `sizes`.
- Load 3D through a dynamic import, with a poster image as the fallback.

## Workflow

- Work phase by phase from `docs/PLAN.md` section 8. Each phase ends with a review point.
- Before every review point, run `lint`, `typecheck`, `test` and `build`, then `npm run verify` against the running build, and report failures honestly.
- Commit and push only what the owner has reviewed or asked for (their rule since 2026-12-06, which replaced the standing permission of 2026-11-30).
- Never force-push, rewrite published history, or delete branches or tags without asking.
- Chain several phases in one session when the checks stay green and quality holds.
- Make architecture and implementation decisions yourself and explain them. Record them in the decision log in `docs/PLAN.md`, and mark finished phases there.
- Ask the owner about identity, personal content and taste.

## Working with the owner

- The owner is a BSCS student becoming an AI-assisted design engineer, with a future interest in 3D web work. The goal is to understand enough to direct, review, debug and maintain the code.
- Generate complete, cohesive features. Don't force manual typing or split work into artificially tiny steps, and don't hand over large amounts of unexplained code.
- For each meaningful piece, explain:
  - what it does
  - the key concepts
  - how it fits the project
  - why the decisions were made
- Explain each new concept the first time it appears, such as Server versus Client Components or discriminated unions. Adjust the depth as the owner shows understanding.
- Encourage inspection and experiments. A prediction question or a small modification challenge is welcome when it helps, but not on every task.
- When debugging, name the cause, explain the fix, and say how to recognize the issue next time.
- Never silently remove behavior or overwrite working code. Challenge questionable ideas honestly, including the owner's.

## Running locally

From Phase 1 on:

- Run `npm install`, then `npm run dev`, then open http://localhost:3000.
- Checks: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- Browser checks need the site running (`npm run build` then `npm run start`): `npm run verify` for accessibility, layout and restraint, and `npm run shots` for screenshots at 100%, 125% and 150% in `.verify/shots/`. They drive Edge or Chrome; set `BROWSER_PATH` if neither is found.
- Scene review: open any page with `?scenes` for the scene console (replay, slow motion, pause, frame steps; local and preview builds only). `npm run scenes -- storyboard` and `-- cut /about full` save frozen storyboards in `.verify/scenes/`; `-- frames` and `-- cutframes` measure smoothness. `npm run dev` is slower than production by design: judge smoothness on `npm run build` plus `npm run start`.
- Film: `npm run film` records the running production site as a 1080p, 60 fps video in `.verify/film/` (about 25 minutes, and 5 GB of pictures to delete afterwards). Never record the screen in real time: it drops frames.
