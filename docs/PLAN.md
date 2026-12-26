# Portfolio v2: Structural Plan

Status: approved 2026-11-30. Every decision in section 1 is settled. Phases 0 to 7 are done. Phase 8 (the contact form) is done: you confirmed a real message from production on 2026-12-06. Phase 8.5 (the visual overhaul, D26 and D27) is done. Phase 8.6 (the cinematic motion layer) is done: after two reviews it became the assembly (D31), which you approved on 2026-12-08, and on 2026-12-09 the page's part of it became the birth (D33): nothing travels, every block comes to life in place. Phase 9 is done: released as `v1.0` on 2026-12-26 (D44). New projects and the copy pass follow as updates. Phase 10 (3D) grew into the space behind every page (D37), and its look was settled on 2026-12-24 (D41, D42). Since 2026-12-05, `main` (production) follows `next` at your request (D28). This file replaces the vanilla-era roadmap, which is now archived at `docs/archive/ROADMAP-vanilla.md`.

How the docs fit together:
- `CLAUDE.md` holds the rules. It is short and loaded in every session.
- This file holds the plan, the reasoning behind the rules, the decision log and the moodboard log.
- `README.md` is the public description of the repo.

## 0. At a glance

- **Main goal: the look.** Your references, used fully (D26, which replaces D20's minimal balance in Phase 8.5). That means a dossier built from HUD panels: crisp white and grey hairlines on black, big thin titles (D41), one live chrome object per page in a 3D space (D37, D42), real data in small mono labels, and red as the brand's signal. Pages are dense but ordered, and every page is built the same way. Whenever look and mechanics conflict, the look wins.
- **What it is.** Muhammad Abdullah's professional portfolio: a *dossier* with the feel of a game. The feel comes from motion and pacing, never from game interface chrome:
  - a short intro
  - an archive of project files
  - cinematic scene transitions
  - frames that draw themselves in

  Its signature is a library of custom HUD frames and panels, used the same way on every page.
- **Who it's for.** Recruiters, studios and clients. Immersion is the main goal of the visual layer, and clarity is the main goal of the content.
- **Stack.** Next.js (App Router) with React and TypeScript, Tailwind CSS v4 and Motion, deployed on Vercel. The 3D space is raw WebGL2 (D37).
- **Strategy.** The rebuild happens on the `next` branch, and the tag `vanilla-v0` preserves the vanilla site. Production deploys from `main`, which follows `next` when you ask (D28). The finished launch, after Phase 9, is tagged `v1.0`.
- **Build order.**
  1. Tokens
  2. Frames
  3. App shell
  4. Content
  5. Motion
  6. Transitions
  7. Contact
  8. Visual overhaul
  9. Motion rework
  10. Launch
  11. 3D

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
| D16 | Next.js 16.4 specifics | Scaffolded with Next.js 16.4.6, React 19.3 and Tailwind 4.3 (via the Turbopack plugin). `cacheComponents` and `partialPrefetching` are kept on. `ensureStatic = "navigation"` is set on the root layout. Unknown project slugs call `notFound()`, because `dynamicParams` breaks the build with Cache Components. The bundled docs in `node_modules/next/dist/docs/` outrank memory (`AGENTS.md`). | Both features become the default in the next major version, and this site is fully static. `ensureStatic` makes the build enforce "every page is static". Without it, an unknown slug streamed a 200 status with an empty shell, which is a soft 404. With it, the response is a real 404 marked `noindex`. **Known issue (fixed in Phase 7, D24):** that 404's not-found UI rendered in the browser rather than in the plain HTML. **Phase 7 impact:** Next.js keeps recently visited routes mounted but hidden (React `<Activity>`), so transitions must not rely on pages unmounting. |
| D17 | Design system (Phase 2) | Tailwind's default colors, font sizes and font families are switched off, so only tokens exist. Nine type roles named by purpose (`type-display` … `type-micro`). Browser surfaces are themed: selection, caret, scrollbars, underlines. The display size keeps "MUHAMMAD" at about 92% of the line from 320 px up, and the large roles wrap long words instead of overflowing. Bracket labels stay, even though Impeccable bans eyebrows above headings, but they must carry real metadata (category, file ID, status), never repeat the heading. | Measured contrast on void: bone 17.09, steel 6.00, line-strong 3.84, signal 4.68, signal-bright 6.63, hazard 15.62. Signal red turned out higher than estimated, so it is safe for normal text too. Small red text still prefers `accent-bright`. Workflow note: on Windows the dev server's file watcher can miss CSS edits, so visual checks run on a production build (`next start`). |
| D18 | Frame system (Phase 3) | `geometry.ts` holds pure functions (28 Vitest tests, values worked out by hand). Tier 1 `ChamferSurface` clips only a background layer, never content or focus. Its outlined variant shrinks the inner cut by `0.586px` so 45-degree edges match straight ones. Tier 2 `Frame` measures its box and draws SVG. `useElementSize` measures when React attaches the element, so frames are present on the first paint, then a ResizeObserver tracks changes. `TitleBar` uses a clip-path one line tall (`1lh`) plus container queries. Bars are 6 px. `@types/node` is on 24 (Vercel's runtime line). Vitest 5 config is `.mts`. | **Bugs caught in the lab:** frames only appeared one frame after the first paint, a `var()` inside an SVG `fill` attribute, and the title bar's skewed background clipping letters when the title wrapped. **Content fix:** the Nexus image shows the Notes Board REST demo, not the GitHub repo the old alt text described. Alt text corrected and the file renamed `rest-demo.png`. Visual checks use headless Edge screenshots at 320, 360 and 1440 px, kept outside the repo. |
| D19 | App shell and HUD (Phase 4) | Sticky header: an MA mark with the name stacked like an ID plate, a sector readout, and inline navigation from 768 px. Below 768 px, a full-screen pause menu: a native `<dialog>` opened with `showModal()`, which gives focus management, Esc and an inert background. Footer with its own navigation. `HudChrome` is one fixed, decorative layer: a viewport frame (phone and wide variants), a tick ridge, vertical readouts in the side gutters, film grain and scanlines (14%). The textures are hidden with `prefers-contrast: more` and forced colors, and the layer is never printed. `scroll-pt-header` keeps focus and anchors clear of the sticky header. `aria-current` is `page` on the exact page and `true` inside a section. | **Bug found by testing:** after Esc, Chromium sometimes closed the dialog without firing `close` (in about 1 of 3 automated runs, with or without the fade), so `aria-expanded` stayed `true`. The page was never left blocked. The fix derives the state from the dialog `open` attribute through a MutationObserver instead of the event. Verified with a DevTools Protocol harness on headless Edge (scratchpad, not in the repo) using real phone viewports and key presses: no sideways scroll at 320 and 360 px on 8 routes, correct landmarks, one `h1` per page, the full keyboard flow, and 28 Esc rounds without a stale state. |
| D20 | Balance: minimal cyberpunk (2026-12-01) | **Owner direction:** the site keeps a game's *feel* but must not look like a game; balance cyberpunk with minimalism, like the references. The static look becomes minimal (rules in section 2.2), and the game feel moves into motion and pacing (Phases 6 and 7). Phase 4.5 rebalances the existing system before Phase 5. The CLAUDE.md rule that shielded decoration from the design skills' warnings is removed, and Impeccable's `quieter` and `distill` guidance now applies. No skill was removed, because none caused this. | **Audit at the owner's real settings** (1536 × 864 at 125% scaling, zoomed device-pixel crops) found two causes: <br>1. **Rendering roughness.** Scanlines band unevenly, grain speckles the black, and 1px outlines built from two clip-path layers render soft and uneven, with jagged small corners. All of these look clean only at 100%. <br>2. **Stacked decoration.** A viewport frame with notches and bars, a tick ridge, vertical readouts, a sector readout, side tabs, status lights and a status line, plus sci-fi jargon. <br>**Underlying causes:** supporting references were weighted like the source of truth, "game-like" was read as interface chrome, and the skill-override rule. |
| D21 | Rebalance build (Phase 4.5) | **Crisp lines.** `Frame` rounds its stroke to whole device pixels, as browsers do for CSS borders. Straight segments render with `crispEdges` and only diagonals are anti-aliased (`toSegmentPaths`). Straight outlines are CSS borders. `ChamferSurface` is fill-only, so the two-layer clip-path outline is retired. `ImageFrame` is a crisp SVG frame with an even 6 px gap around the clipped image (`insetChamfer`). <br>**Tokens and components.** Chamfer sizes moved into `src/components/frames/tokens.ts` and became smaller (3 / 6 / 10 / 16 / 24), because the geometry code does math with them. The HUD layer, sector readout, stat bar, side tabs, hover brackets and status jargon were removed. `ViewportMarks` (four CSS-border corner marks, from 1024 px) is the only fixed decoration. The pause menu became `MobileMenu` (dialog `#site-menu`), and the footer is name, role and year. <br>**Tooling.** `scripts/verify/` holds the DevTools Protocol harness: `npm run verify` runs the checks and `npm run shots` takes captures at 1×, 1.25× and 1.5× into git-ignored `.verify/`. | The captures at the owner's settings showed the clip-path outlines and scanlines going soft or banded at 125%. CSS borders and `crispEdges` are snapped to the device grid; anti-aliased geometry is not. Moving the harness into the repo makes the checks repeatable by anyone. They used to live in a session scratchpad, which a restart wiped. The verify suite now fails on game-UI jargon, on fixed textures, and on more than three mono labels in view, so the balance cannot drift back unnoticed. |
| D22 | Content and pages (Phase 5) | **Content model.** Typed content in `src/lib/types.ts`. Case-study sections are a discriminated union (`text`, `image`, `gallery`), and the renderer's `unhandled(section: never)` makes a forgotten kind fail the build. One folder per real project: `nexus/` (copy migrated from vanilla) and `talos/` (your three pieces, resized to 2400 px from up to 11 MB). Five placeholder files share one cover and are marked `placeholder: true` and `PLACEHOLDER`. Home and About copy was migrated word for word from the vanilla site. <br>**Pages.** Archive filters come from the URL (`/work?type=software`) through `useSearchParams` inside `Suspense`, whose fallback is the full list, so the static HTML lists every file. Cards are one link each, with a 16:10 cropped cover whose alt is empty, because the title already names the project. The file page has a header, a `Role / Year / Tools` list, the cover preloaded (Next 16 `preload`), the sections, and a next-file link. A gallery's wide images span both columns, and its title bar is the page's one signature element. <br>**Redirects and checks.** Old `.html` URLs redirect permanently (308). `npm run verify` gained checks for the filter and the redirects. | The mono-label budget now counts a repeated list as one label. It exists to limit decoration density, and a card grid with one label per card is a single pattern. The Talos cover is Subject 25 rather than the banner, because a 4:1 banner cropped to 16:10 loses most of the artwork. The banner sits in the gallery at full width instead. |
| D23 | Motion foundations (Phase 6) | **Setup.** Motion 14.14 through `LazyMotion` (`domAnimation`, `strict`, light `m.*` components) and `MotionConfig`. The tokens in `src/lib/motion.ts` are kept identical to the CSS tokens by `motion.test.ts`. <br>**Motion toggle.** "Reduce motion" sits in the footer and the mobile menu (`aria-pressed`, constant label). It is saved in localStorage and mirrored as `data-motion` on `<html>` by an inline script before the first paint. Tailwind's `motion-safe:` is redefined to respect it, so CSS transitions obey the toggle too. <br>**Effects.** `Reveal` follows content first: blocks on screen at load are never hidden, and only below-the-fold blocks are hidden while off screen and then revealed (a `<noscript>` style keeps them visible without JavaScript). `Frame` draws its outline in (`pathLength`) with the bars fading in after, and appears already drawn in reduced mode. `DecodeText` decodes the file ID on file pages (one label per page; screen readers read the real text). **Target lock stays static:** brackets do not travel between focused controls, because the control-layer rule says keyboard actions get no animation. | Verified: <br>- Content first and every block revealed on four pages. <br>- CLS 0. <br>- The toggle persists through a reload and turns CSS transitions off. <br>- With the OS reduced-motion setting on, reveals do not move. <br>- 60 fps average with a 17 ms 95th-percentile frame on a 360 px phone with the CPU slowed 4×. <br>The suite gained a check that fails when a heading splits a word across lines. It was added after a screenshot showed "IMPLEMENTATIO / N" on About; that is now fixed by using two columns only from 1280 px. Lesson from the harness: a long-lived headless session stopped delivering animation frames, so frame rate is measured in a fresh browser. |
| D24 | Scene cuts and the intro (Phase 7) | **Native view transitions replace the curtain (section 6.3).** React 19.3's `<ViewTransition>` runs during every Next.js navigation with no setup. Each `page.tsx` wraps its content in `<Scene>` (`enter`/`exit` class `scene`, `default="none"`), and `transitions.css` animates the snapshots. A first visit to a section plays the full cut: the old page lifts away (200 ms), the new one wipes in from the top and settles (700 ms). A repeat visit plays a short rise (320 ms). Reduced motion plays a crossfade. Every case study counts as one section. A project cover carries a shared name (`cover-<slug>`), so it travels from its card to the case-study hero. The header is named too, so it stays still above the moving page. `SceneDirector` (client, renders nothing) marks `<html data-scene>` before each navigation, jumps a cut to its end on any input, passes a mid-cut click on to the link under the pointer, and moves focus to `<main>` when the focused element left with the old page. `TransitionProvider`, `TransitionLink`, `Shutter` and `template.tsx` were not needed. <br>**Intro.** Server-rendered markup plus an inline boot script (`src/lib/intro-script.ts`, a typed function turned into a string). The script marks `<html data-intro>` before the first paint, only on a session's first page, and switches states on a timer: play, then exit, then done. Any input skips. A FLIP animation flies the large mark (the header's own `BrandMark` at `zoom: 4`) onto the header mark while a black panel slides away. The header mark stays hidden until the flying one lands. Frames and the decoding label wait until the intro opens (`useIntroDone`). <br>**404 fix.** A `beforeFiles` rewrite sends `/work/<unknown slug>` to the static 404. It uses a negative lookahead over `src/content/projects/slugs.ts`, which the build checks against the projects. | **Why native:** the browser snapshots the old page, so it can animate out after the swap, which the App Router otherwise prevents. A cover can travel between pages. It needs no link interception or added delay. Animations run on the compositor. Browsers without support simply swap pages. <br>**Measured:** full cut 840 ms, short cut 432 ms, cuts end within 110 ms of a key press, intro done in 1.27 s. <br>**Back and forward swap instantly:** Next.js runs them outside a React transition, and phones' swipe-back already animates, so a cut would play twice. <br>**Two findings changed the build.** <br>1. The page is busy loading for its first ~900 ms on a cold visit to a phone with the CPU slowed 4×. That is exactly when the intro plays. So the outline is four CSS-border edges that grow with `scale`, and the fill is revealed by a cover sliding off with `translate`, all on the compositor and crisp. They replaced an SVG `stroke-dashoffset` draw, which repaints on the main thread. <br>2. A click during a cut lands on `<html>`, because the transition's overlay receives hit tests. The director re-targets it. <br>**Next.js detail:** pages kept in `<Activity>` re-run their effects when shown again, so `DecodeText` now remembers it played. Unknown slugs had returned an empty body because they were rendered on demand. |
| D25 | The contact form (Phase 8) | **Two paths, one Server Action.** `sendMessage` (`src/app/contact/actions.ts`) checks the fields, screens for spam and delivers. It never throws: every outcome is a state (idle, invalid, received, failed), and the browser adds "transmitting" while it waits. Without JavaScript the browser posts the form itself, and `useActionState` renders the result into the page. With JavaScript, `ContactForm` checks the fields with the same Zod schema first, then calls the action directly, so a dropped connection or a redeployed site becomes the failed state with the message kept, not an error page. <br>**Validation.** One schema in `src/lib/contact/form.ts`, from `zod/mini` (the same engine as full Zod, far less JavaScript). One clear message per field. Errors appear on submit, disappear as soon as a field is fixed, and are only replaced by a different message when the visitor leaves the field. Focus goes to the first invalid field, and to the confirmation heading after a send. <br>**Spam (D5).** A hidden honeypot field and a 3 s minimum fill time, measured in the browser as time since the form first appeared (not a clock time, so a wrong clock cannot trip it). Both fail open: a message without the time (no JavaScript) is not judged. A bot is shown the same success as a person. <br>**Delivery.** Resend's REST API through `fetch` (`src/lib/contact/deliver.ts`, `server-only`) instead of its SDK. An idempotency key built from the message makes a retried send arrive once, so the email text never includes the time. Secrets live in environment variables (`.env.example` lists them). Without them, local runs print the message in the terminal; on Vercel the form shows its failed state. <br>**Look.** The form sits in the page's one frame, with a system-voice label that follows the state (`[ COMMS // CHANNEL OPEN ]`, then Transmitting, Received or Not sent) and decodes on each change. Fields are square CSS-border boxes with the target-lock brackets on focus, 17 px text, and a signal-red border and message when invalid. | **Why call the action directly:** an action that fails on the network throws, and a thrown action replaces the page with the error screen, losing a long message. <br>**Why no SDK:** sending is one request, and the SDK brings two packages for features this site does not use (inbound mail parsing, webhooks). <br>**Verified** (`npm run verify`, 9 new checks): labels, the hidden honeypot, the browser rejecting an empty form without a request, errors clearing, the sending state, the confirmation and its focus, Send another message, the failed state while offline, and, without JavaScript, the server rejecting invalid input and the form still sending. Every check fills the honeypot, so verify never sends a real email. `/contact` stays fully static. <br>**Known limit:** no rate limit per sender, which would need a shared store. The honeypot, the fill time and Resend's own limits are enough for a portfolio; revisit if spam gets through. <br>**Owner action:** create the Resend key and set the variables on Vercel (Preview and Production), then send a test from the preview. |
| D26 | Direction change: a rich HUD (2026-12-04) | **Your review of the site:** the layout is inconsistent between pages, the type is too big (your name fills the screen), the face isn't futuristic, and the pages feel empty. You asked for the moodboard to be used fully, mainly the new references (the КИБЕРСИСТЕМ site and the T-012 sheets), for color beyond black and white used minimally, and for no placeholders. Motion gets its own rework later, with your ideas. <br>**Outcome:** Phase 8.5, a visual overhaul before the launch, then Phase 8.6 for motion. It replaces D20's restraint budgets and D3's display face. It keeps the rendering rules (crisp vectors, no textures), accessibility, the two voices, the content model and the architecture. Every page is built from one template and one component library (section 8, Phase 8.5). The reference shapes are generic, so they are drawn in code (D13) and need no license; the packs' logos and named marks are not used. | **Measured** at 1536 × 864 and 125%: <br>- The home name is 120 px over two lines (221 px tall). Every page title is 80 px and every section heading 40 px. The references' page titles are about 40 to 50 px. <br>- Five pages build five different headers, and their section layouts differ. <br>- Only Contact has a frame. <br>- The right half of the first screen is empty on Home, Work and About. <br>**Why before the launch:** the look is the main goal. Launching first and redesigning after would mean running Phase 9's audits twice. |
| D27 | The rich HUD, built (Phase 8.5) | **Answers (2026-12-04):** your GitHub is `github.com/Atomic-DevLab`; the footer and ID cards show Pakistan and your local time; I decided the rest. <br>**Type: Michroma, Saira, Martian Mono.** Rendered side by side with your text, Michroma (a Microgramma-style extended face) almost matches the T-012 sheet titles: thin, wide, squared, clean. My earlier pick, Tektur, looked heavier and more like a game logo. Saira is the body face, Martian Mono stays for data. New scale: the home name 64 px at most, page titles 44 px, section headings 20 px. <br>**Outlines in CSS.** `Outline` draws four CSS-border edges and one SVG diagonal per cut corner, sized by CSS variables, so frames are in the server HTML, crisp at 125%, and resizable per breakpoint. `--hair` gives the diagonals exactly one device pixel. <br>**The library** (`src/components/page/`, `panels/`, `frames/Marks.tsx`): `PageShell` (the one page template), `TitlePlate`, `SectionBar`, `CtaDivider`, `Backdrop`, `GridBackdrop`, `Panel`, `IdCard`, `SpecSheet`, `IconTile` with icons drawn on a 32-unit grid, `CodeWindow` and `CodeCover` with a small tested highlighter, `DataRows`, `LocalTime`, and marks (barcode from a tested generator, dot matrix, crosshairs, chevrons, hazard triangle, corner pieces). The header is the КИБЕРСИСТЕМ plate with a hanging tab and a red call to action; the footer is the T-012 data strip with the real version and commit. <br>**Content.** The five placeholder files are hidden until their real content exists. **The Dossier** (this site, MA-008) is a real third file. Software files get code covers, which also replaces the Nexus screenshot you removed. Talos, capabilities, tools and the log are written from real facts, for you to correct. <br>**Removed.** `TitleBar` (you rejected the filled slanted bars), `ViewportMarks` (the crosshair grid replaces them), the three-mono-label budget and the jargon list. | **Checks.** `npm run verify` now requires, on every route: a title plate (except Home), one h1 within the type scale, no placeholder text, no fake alarms, every decorative SVG hidden from screen readers, one shared container width, and no sideways scroll. All pass, at 60 fps with a 17 ms 95th-percentile frame on a throttled phone. <br>**Bugs found by looking.** <br>- The frame colour leaked into its content, so titles rendered grey. Tones now colour the lines only. <br>- A phone grid column grew to the code window's longest line and pushed the page sideways. Page grids now start from `grid-cols-1`, and code scrolls inside its window. <br>- The header grid row stretched to the tab's height. It is fixed at 56 px and the tab overflows it. <br>- Bone text on signal red, the first hover design, was only 3.6:1. Hover now inverts the label to void (4.7:1), covered by a unit test. <br>**Motion note.** Outline frames are static: the draw-in now runs only on the SVG `Frame` (the mobile menu). Phase 8.6 can draw outlines in with CSS transforms, on the compositor. |
| D28 | Production follows `next` (2026-12-05) | You merged Phase 8 into `main` (pull request #1) and asked for Phase 8.5 there too, so production serves the new site before the Phase 9 pass. `next` is merged into `main` with a regular merge, never a force-push. `v1.0` is tagged when Phase 9 is done. | Two production gaps until then: <br>- The contact form sends from production only once `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are set for Production on Vercel. Until then it shows its "not sent" state. <br>- Phase 9's metadata (Open Graph images, sitemap, favicons) is not built yet. <br>`/lab` stays a 404 in production. |
| D29 | The cinematic motion layer (Phase 8.6, 2026-12-07) | **Your direction (2026-12-06):** a big motion phase with multiple screens and elements like the showreel you added (`MoodBoard/2026-12-06 23-16-48.mp4`), with flashy, game-inspired transitions. After your first look: "very very short", so every sequence was roughly doubled. <br>**Taken from the showreel: its motion language, not its look.** Screens boot from a marker and a line, unfold, flash once and type on; data columns sweep in; satellite screens tilt in 3D depth; hard cuts; slow blinks. Not taken: the game's logos, brands and screens, and its fake alarms ("HACKED", "UNAUTHORIZED ACCESS"). Every readout is real: the destination's number, title, route and place, your local time, the build. <br>**Scene cuts.** A cut starts at the click: glitch bars, ten data columns closing from the centre, then the destination's screen boots with three satellite screens. It holds until the new page is in (the view transition starts, reported by React's `onEnter`), and for at least 1.7 s, so the screen is readable and a slow page never shows the old one. Then the screen folds and the columns open onto the new page. The full cut takes 2.4 s on a section's first visit; the short cut, a tag on a line, takes 1 s after that. Any input still ends a cut at once. Back and forward stay instant. <br>**Intro.** The same screen boots over the closed columns with your mark, then the mark flies into the header as the columns open: 1.74 s, leaving room under the 2 s cap for late timers. <br>**Page boot.** As a page is revealed, its frames trace themselves in, the title plate slides in, section lines draw out and the ID card is swept. Data packets travel along the backdrop's traces while it is on screen. Decoration only. <br>**One timing source.** `src/lib/choreography.ts` holds every time, the layout writes it out as CSS variables, and its tests hold the caps, readability and flash safety. <br>**Cheap state changes.** The cut marks its state on the overlay element, not on `<html>`, and lines the page snapshots up by retiming their running animations (Web Animations API), so the browser never restyles the whole page at the click while React renders the new one. | **Rules changed:** glitch is allowed as the cut's thin bars and a short page jitter (D20 had ruled it out), and the cinematic layer is openly game-inspired. The resting pages stay as you approved them. **Kept:** at most three large flashes in any second (tested), no full-screen red, and reduced motion gets crossfades with no overlay. **Performance:** the columns, screens and page boot move by transform and opacity; the screen's unfold and type-on are small clip-paths. On a phone with the CPU slowed 4x in a headless browser, the cut measures 36 fps on the main thread, mostly React rendering the new page while the columns keep moving on the compositor. Worth checking on your phone. |
| D30 | Formation (2026-12-07, superseded by D31) | **Your review of D29:** the centre box is fine; the red dot columns look like an exact copy of Cyberpunk 2077's interface and don't match the layout; the motion reads as generic; and it lags ("no compromises"). Your idea: the landing page's own elements are born in the left and right curve spaces. <br>**Built:** the page forming on tilted planes in the side spaces around the box, structure first, data next, red last; headings typing on behind a block cursor, paragraphs scanning in. A scene console (`?scenes` in local and preview builds: replay, slow motion, pause, frame steps) and `npm run scenes` (frozen storyboards, frame measurement), so scenes can be reviewed fast and tests come after approval. | **The lag, measured:** a view transition freezes the screen for 60 to 140 ms while the browser captures the pages, and the D29 cut was moving then; root-level restyles mid-motion; clip-path animations on the main thread; and 48 headless browsers left running by the screenshot tool (fixed). <br>**Kept in D31:** the side-space planes, the console, the one-timeline intro, the still beat. **Replaced:** type-on (you disliked it) and the short timings. |
| D31 | The assembly (2026-12-08) | **Your review of D30:** the transitions looked basic and quick ("no need for quick"); the elements looked as if they were "just there all the way"; no typed-on headings; and every page must use the new language. New reference: "Three FUIs / Platonic Dialogs" (section 2.1), whose panels boot from a sliver to an empty shell, reach out with construction lines and nodes, then fill. <br>**One grammar for every sequence:** line, shell, guide lines, data, red signal, lock. <br>**Intro (4.86 s, once per session, any input skips):** a node holds still while the browser starts up; the horizon grows from it; the box unfolds on the line, its brackets lock on, it boots; guide lines grow at the content's edges; the page is born on dim glass planes standing in the side spaces (frames unfold from their centre lines, headings lock in, paragraphs scan in, rows populate, red last); the box folds, the mark flies into the header, the planes swing flat and lock with one short jolt. <br>**Cuts:** at the click the old page jitters and dims while two covers close over it to a seam; the destination's box boots on the seam (full) or its tag flicks on (short). `SceneDirector` holds the link's own navigation back and the cut navigates itself at the push (1.44 s), when nothing on screen moves, with the transition type "cut", so the page snapshots never animate. Then the covers open and the new page is born the same way, faster. Full cut 3.3 s, short 2.1 s. A key fast-forwards; a link pressed mid-cut becomes the new destination; a click on the current page cancels. <br>**Every page:** planes are marked on Home, About, Contact, the case studies (left and right) and Work; the title plate hangs above (`top`) and wide content rises (`bottom`). <br>**Headings never type on:** `SliceText` locks them in from two masked copies that slide in from opposite sides and snap into place, then the real text takes over. Screen readers hear the heading once. <br>**Changed behaviour:** a card's cover no longer travels to its case study during a cut (the covers hide the swap); it still would for a navigation without one. | **Smoothness, measured with Chrome's own frame verdicts** (`npm run scenes -- frames` and `cutframes`, GPU, 125%): the intro drops 0 to 5 frames of about 260, never more than 2 in a row; a cut's visible parts never more than 2 in a row. Four rules came out of the measurements (CLAUDE.md, Motion): <br>- one animation per property per element: a second one sends both to the main thread, so planes, glass and brackets each get one whole-life animation, with keyframes generated by `choreography.ts`; <br>- nothing on the main thread during a sequence: the backdrop's packets (SVG shapes) and the intro's clock (a change no one could see) made every frame wait on it; <br>- big layers end their animations only at still moments, because the browser redraws a layer when its animation ends; <br>- the browser's startup stall lasts up to 470 ms, so the intro holds a still node for 560 ms. <br>**Rules changed (your call):** the 2 s intro cap is lifted; glitch is now the cut's page jitter and the headings' slice lock-in. |
| D32 | Less red, more FUI (2026-12-08) | **Your review:** the plain hairlines with a red node (after the hero's buttons and on every section bar) look basic; the filled red buttons use too much red; hovering needs a marker; wide screens are empty at the sides; fewer `+` marks; and fictional futuristic keywords should fill empty space, in your own style. <br>**Built:** <br>- **Buttons:** chamfered panels with a crisp hairline frame (the `Outline` parts, now exported as `OutlineArt`) and an index ("01"), after the numbered slabs in the "Three FUIs" reference. The primary is a raised plate in a steel frame with one small red square; on hover a bone fill wipes in and the label turns void. No button has a red fill. Hovers that turned frames red (cards, tiles, the next-file link, Comms) now turn bone. <br>- **Target lock:** one fixed layer for the whole site. Under the pointer, anything clickable gets four bone brackets that close in with one soft flicker and glide between targets. After your review: no label, and centred on what the eye reads (a bare link is framed around its text, icons and visible marks, not its whole box). Keyboard focus keeps its own brackets. <br>- **Section bars:** the line and red node became open space, then a bracket tag with the section's real count (`03//FILES`, `04//MODULES`, `SRC: SITE.TS`) and chevrons. A dotted leader in between was tried and removed at your review. The hero's red line became a `‹ ////// ›` track. <br>- **Edge rails:** from 64rem, a vertical keyword strip in each gutter between ticks, and a scroll gauge that tracks real scroll position (a CSS scroll-driven animation); from 105rem, also the route, your local time, the archive count, a class, a slogan and a dial, a step larger to fill the margins. Fixed beside the content, above a cut's covers. A scattered-keyword version replaced them for one review; you preferred the rails and had them back, expanded. <br>- **Keywords:** `src/content/keywords.ts`, in the grammar of your AKIRA and Project Talos designs (`DOSSIER.SYS`, `OPERATOR/MK-1`, `ORIGIN: PAKISTAN_SECTOR`, `THE HUMAN IN THE INTERFACE`). Yours to edit. <br>- **Grid:** the `+` marks every 224 px instead of 160 (about half as many). | **Rules changed (your calls):** fictional keywords are allowed as decoration in the structure layer, never alarms or made-up numbers; red no longer fills buttons. **Not readable:** the two Behance references (Anmask, Mitashi) refused automated access (HTTP 403); screenshots in `MoodBoard/` would let them inform the next pass. |
| D33 | The birth (2026-12-09) | **Your review of D31/D32:** the cut screens are right ("perfect": the intro box, the full cut's box, the short cut's tag), but what follows looked cheap, "like pre-used templates", "like a game": the title plate dropped from the top, the side blocks swung in from the sides and snapped into place, "attaching like puzzles". You wanted an interface coming to life, premium and soft like the showreel, and a first entry that takes a little more time. Three.js was considered and rejected: it changes how things are drawn, not how they move, the content must stay HTML, and it would cost about 150 KB and a GPU start-up at load; it stays for Phase 10. <br>**The showreel, re-studied frame by frame:** panels never travel. A seed becomes a bar, the bar an empty shell, then data fills row by row (the biomonitor panel: one row at 34.40 s, five at 34.55 s, all at 34.85 s). Only the camera moves; soft focus and glow that fades make it soft. The cut box already worked that way, which is why it read right. <br>**Built: nothing travels.** Each block of the first screen is born where it lives, in reading order (`--born`, 120 ms apart): target brackets find it; its top edge draws from the corner, lit, with a soft halo, then cools to steel; the fill extrudes down from that line with the sides, and the bottom edge and cut corners close it; headings shimmer in as soft slices and pull into focus (an out-of-focus copy fading out as the sharp text fades in); paragraphs come up under a soft-edged scan; rows draw their line lit, then their text powers on; red warms up last. The backdrop fades up behind. Light ramps with one soft dip instead of on/off flicker; curves are a critically damped spring and an exponential glide, drawn as CSS `linear()` easing; the cascade's beat is fixed but uneven (`place`). Blocks below the fold are born the same way as they scroll into view (`Reveal`, `data-reveal="wait"` then `"born"`), and section bars too. <br>**Timing (your calls):** a first visit and the intro's page 1.8 s, a repeat or a reload 0.9 s, a scroll birth 0.9 s. The intro's box is unchanged; it folds at 2.8 s and the page is born between its guide lines: 4.8 s in all. Full cut 3.6 s, short cut 2.0 s. The planes, their glass and their jolt are gone. | **Rules changed (your calls):** a transient light on an edge as it is born (it only fades out; at rest the page keeps its one glow); a soft focus pull on headings. <br>**Performance:** everything moves by transform or opacity. Chrome cannot run an animated blur on the compositor (it "may move pixels"), so the blur is static and only its opacity moves; corners without a cut no longer animate alone (no visible change sends an animation to the main thread); a section whose blocks are born on scroll is not faded (same reason). Every page's birth now runs on the compositor except the backdrop's packets, which never run during a cut. A camera move on the whole page and a scale on the backdrop were built and measured: both are huge layers and cost runs of dropped frames, so they were removed. <br>**Measured** (production build, 1536 × 864 at 125%, Chrome's frame verdicts, your apps running): the page birth after a cut, 0 dropped frames in 10 of 10 runs (About, Work); single dropped frames in the cut's cover, as before; one cover run of 6 and two intro runs (2 and 7 frames, at the box's fold) dropped in a row, which the previous build did not show in its own 5 runs. Worth checking on your machine. |
| D34 | Production metadata and load speed (Phase 9, 2026-12-10) | **Your call:** skip the portrait, the other projects and the copy read-through for now, and start on whatever comes first; the decisions (domain, analytics) were left to me. <br>**Share images** (what a link shows on LinkedIn, X, Discord or in a message): one card per page in the dossier's look, the bracket label, the title in a hairline box with a cut corner, the bone plate with the page number, the lead, and a footer of real data with one red square. `src/app/_og/card.tsx`, rendered at build time by Next.js (Satori) from each page's plate. The plates moved to `src/content/pages.ts`, so a page and its card read the same data. Satori reads TTF, not the site's woff2, so static Michroma, Saira and Martian Mono files sit in `src/app/_og/fonts` with their licences (SIL Open Font License, which allows bundling); it cannot read variable fonts or draw text outlines, so the card has no backdrop word. Colours are read from the tokens in `globals.css`. <br>**Icons:** the MA mark (bone, one cut corner, Martian Mono) for the browser tab (`icon.tsx`), a phone's home screen (`apple-icon.tsx`) and `favicon.ico`, which replaces the scaffold's default. The `.ico` is the 32 px icon wrapped as an icon file: regenerate it when you design the real mark (D11). <br>**Search:** `sitemap.xml` and `robots.txt` from content (a new project is listed automatically; `/lab` is kept out). Every page has full share tags and a canonical address (`src/lib/metadata.ts`). The base address comes from Vercel at build time (`src/lib/site-url.ts`): production uses the production domain, so a custom domain later needs no code change. All of it is built ahead; nothing runs per request. <br>**Load speed (Largest Contentful Paint, LCP: when the main content is visible).** The first audit showed the page birth hiding content from the browser: a paragraph, an image or the backdrop word counts only once it is drawn without transparency, and they faded in from transparent, so LCP landed at 4 to 6 s on a phone. New rule: content is never transparent at the start; it is drawn from the first frame and revealed by covers of the page's black (paragraphs and framed images scan in from under them), and the backdrop is there from the first frame. The first file on Work loads its image early. <br>**Intro:** the page is now born a beat after the box folds (at 2.96 s), not in the same frame; the fold's dropped frames are gone. The intro is 5.0 s. <br>**Deferred (my call):** a custom domain (it costs money and lives in your accounts) and Vercel's analytics (two more dependencies and a dashboard switch); either can be added later without touching the site. | **Lighthouse 13.8** (production build, first visit with the intro): mobile performance 91 (Home), 93 (Work), 91 (About), 82 (Contact, the form's JavaScript), 91 (a file); desktop 100 on all five; accessibility, best practices and SEO 100 on every page, mobile and desktop. LCP about 1 s on a phone (Work 2.5 s, its first image), 0.3 s on desktop; layout shift 0. Targets met: at least 95 for accessibility, best practices and SEO, 90 desktop and 80 mobile performance. <br>**Motion, measured after:** the cut to About passes (5 of 5 runs, single dropped frames only); the intro's fold is clean, with dips only at start-up while the page loads (no long main-thread tasks: the graphics side, with your apps running). Open: the cut to a project page drops 2 frames in a row while the covers close (3 of 3 runs); that phase is unchanged and was not measured before. `npm run verify` passes (294 checks). <br>**Test browsers:** a fresh Edge profile downloads about 840 MB of components (its on-device AI model among them), and runs stopped mid-way left their throwaway profiles and processes behind until the disk filled (2026-12-10); the stray browsers had also skewed earlier frame measurements. `scripts/verify/cdp.mjs` now launches Edge with component downloads off: 19 MB a profile. |
| D35 | The Station Point: the 3D layer (Phase 10, 2026-12-15) | **Your brief:** "something extraordinary ... cyberpunk has never seen before", worked out by a swarm of agents (you meant agents swarming, not a swarm as the visual). A first sketch (a hairline stroke swarm forming an abstract polyhedron, "the Core") was rejected as "trash, not consistent with the rest of the website": a generic object with no meaning, faint noise across the whole stage, and shown on a page of its own. <br>**Research (four agents: award-winning 3D heroes, 3D inside film and game FUI, line-art rendering technique, fresh directions beyond the cyberpunk clichés):** in the best FUI work the 3D object is the subject and the flat interface describes it with drafting marks; one event, then stillness; only the camera moves. Three of the four agents proposed the same idea on their own. <br>**Built:** your PROJECT TALOS shattered mark, traced from `Redbubble Cover-01.png` into 35 polygons (219 vertices) by `scripts/three/trace-talos-mark.mjs`, becomes an anamorphic sculpture: every shard sits on its own tilted plane at its own depth, but each corner stays on the ray from one viewpoint (the station point) through its spot on the flat mark. From there it is the mark exactly; from anywhere else it comes apart into planes hung in depth. The home card (`StationCard`: the ID card's frame and real data, with the portrait row replaced) holds it. The construction follows the grammar: hairlines, with projection lines tying each shard to its place on the mark; the faces fill in a sweep; the camera settles into the station point as a critically damped spring; the brackets lock and one fragment turns signal red. About 3 s, then stillness. The pointer lets the camera look up to 19° off, and the mark opens into depth. Real readouts only: 35 shards, 219 vertices, the camera's live angle. <br>**Also (same day, your review):** the cut's guide lines now fold into the seam with the box instead of lingering over the new page (intro and full cut), and the left edge rail's designation strip is gone. | **Rendering:** three 0.187 and React Three Fiber 9.8 (drei installed, unused so far): WebGL2, native lines (exactly one device pixel, the site's `--hair`), no post-processing, no tone mapping (the token colours stay exact), the device's own pixel ratio, 4 draw calls, frames only on demand (none at rest). three.js loads on demand, never in the page's first download. The imperative scene code is a plain module (`station.ts`) that React mounts, which the React Compiler's rules require. <br>**Lifecycle:** the still (an SVG of the locked mark, framed the same way) is in the server HTML: shown without JavaScript, without WebGL2 and in reduced motion, and hidden from the first paint once the intro script has run, so it never flashes. The 3D loads only after the intro and any scene cut have ended, plus 1.6 s (its GPU start-up costs one 100 ms frame, so never during a sequence), and it holds still while a cut runs. Its timing lives in `choreography.ts` (`station`). <br>**Tested:** every corner, front and back, projects from the station point onto the flat mark within 1e-6 (`anamorph.test.ts`). **Measured** (production build, 1536 × 864 at 125%): the intro 0 dropped frames in 3 of 3 runs; the cut from Home as before (single frames in the cover only); the 3D's own construction 1 long frame (its start-up) in 248, 95th percentile 16.9 ms. `npm run verify` passes. <br>**Lab:** `/lab/3d` shows each concept inside the real home hero (`HeroLab`); `/lab/3d/baseline` is the hero before D35. |
| D36 | The Station Point loads fast (2026-12-15) | **Your report:** the live site took 5 to 8 seconds to load. **Measured on the live site** (a first visit, your connection, about 40 KB/s): your name painted at 1.3 s, but the page's JavaScript finished at about 5 s, the intro ended at 6.6 s, and the 3D file (246 KB) only then started, so the home card stayed empty until 14.7 s. <br>**Fixed:** (1) the scene is plain three.js with named imports: 133 KB instead of 246 KB, because React Three Fiber pulls in all of three (both packages removed); (2) the still of the locked mark shows from the first paint, powered on with the card's parts, so the card is never empty; the 3D's first frame matches it exactly and replaces it, then the camera slips off the station point, the faces power down to their hairlines with the projection lines, and it comes back, fills again in the sweep and locks (about 4 s). | **Measured** (production build, the same slow connection simulated): the mark shows at 2.4 s with the page's first paint (it was 14.7 s); the 3D file downloads in 3.4 s instead of 6.4 s. The intro 0 dropped frames in 3 of 3 runs, the cut from Home unchanged, `npm run verify` passes. <br>**Still slow on a slow connection:** the page's own JavaScript (about 250 KB: React, Next.js, Motion) takes several seconds at 40 KB/s, and the intro waits for it; trimming it is a separate job. <br>**Fixed after your review (same day):** the mark looked stretched: without React Three Fiber nothing set the camera's aspect ratio, so the 3D drew the mark about 1.45 times too wide for its card. The camera now takes the canvas's shape, and a test checks that the mark's edges, seen from the station point, land exactly on the still's frame at three card sizes. |
| D37 | One 3D space behind every page (2026-12-22) | **Your verdict on the site before it:** "still not futuristic"; the flowing screens of the showreel were closer. **Built:** the site's own screens float in one continuous 3D space that the camera never leaves. Every page has a place in it (a station), and a link flies the camera there. You approved it: "exactly the vision". Subject 25 left the home page; a live black-chrome head took its place (Khronos "SciFiHelmet", CC0). | Separate pages with a cut between them could not feel like one world. **Raw WebGL2 on a worker thread** (`src/components/space/`), because the page's own work then cannot make it stutter, and because it needs far less code than three.js. Each page has a still picture for the first paint, no WebGL2, no JavaScript, data saving and reduced motion. three.js is now only on `/lab/3d`. |
| D38 | Pages set like posters (2026-12-22) | Text composed around big titles, and a typeface drawn in code for the site. **Rejected:** "very inconsistent and looks very bad". Its scripts are gone. | Drawing a typeface is a trade of its own; a finished one is always the better start. |
| D39 | Titles set like a film's (2026-12-23) | One line as wide as the page, with the facts on the line below. Titles are fitted from a table of measured letter widths at build time (`src/lib/type-fit.ts`). **Your rule:** letters never get bolder under the pointer; the frame, the line or the arrow answers instead. | A title fitted at build time is right in the first paint, with no script and no jump. |
| D40 | Orbitron (2026-12-23) | Orbitron replaced the drawn typeface everywhere. In the big titles it was **rejected** too ("the big fonts are still not it"); it stays for labels, buttons and numbers. `harfbuzzjs` and `wawoff2` are dev dependencies: they measure and pack the fonts, and visitors never download them. | It is a clear instrument face at small sizes. At big sizes its weight fought the room behind it. |
| D41 | Only one thing is sharp (2026-12-23) | **The bottleneck:** the room was sharp behind everything, so only very heavy letters survived on it, and four typefaces solved the wrong problem. **Now:** the room is sharp while the camera flies and melts into soft, dim light once there is something to read. Big letters are thin (Jura 300, widely spaced) on clear black. Words never stand on a picture. | Your report: text "getting mixed up" with the background, and cards that made no sense at first glance. |
| D42 | One stage and one chrome object on every page (2026-12-24, approved and live the same day) | **Every inner page's first screen is a stage** (`Stage`): all that is read or used on the left, one ring on the right with the page's own live object. The objects are cut in code (`forge.ts`, nothing to download): the Talos mark, a server for Nexus, the MA monogram on About, a clock with your real local time on Contact. The head stands on Home and The Dossier. On Work the object changes to the file under the pointer or the keyboard focus. Share images, stills and error pages match. The About portrait (someone else's art) and the old project covers are gone. <br>**The film:** `npm run film` records a video of the production site. | One object per page says what the page is about before a word is read. **The film** runs the site under a controlled clock, 1/60 s per picture, so no computer is too slow for it: a screen recording drops frames. <br>**Measured** (production build, 1536 x 730 at 125%): 60 fps with no dropped frame in every page change, at rest and while scrolling. **Fixed on the way:** phones could scroll sideways because of the objects' stills. <br>**Open:** SVG logos of your other brands (each can become an object), and a picture of you for About. |
| D43 | Films cut to a song, and stills (2026-12-25) | **Your brief:** a video of the site cut to your own song, 1080p and 60 fps, as smooth as the site. <br>**How:** `scripts/film/` listens to the song (`listen.mjs`), records the real site under a controlled clock from a storyboard counted in beats (`song.mjs`, `song2.mjs`, `song3.mjs`, and `song2-tall.mjs` for phones), and cuts pictures and sound together (`cut.mjs`, `mp4.mjs`). `stills.mjs` sets single pictures in the same light. `src/components/space/film.ts` gives the film a camera of its own in the 3D space, and `extras.ts` more objects. <br>**Kept out of the live site:** both work only in a build made with `FILM=1`. Any other build leaves their code out and keeps a few checks for a shot that is never there. The songs, videos and pictures stay out of the repository. | The space has the light and the objects already, so the film shows the real site and nothing drawn for it. A build flag keeps one engine instead of a copy that would drift from it. <br>**Learned:** after a drop viewers want new ideas, but each work still needs 3 to 4 seconds; light, lens and pieces answer the drums better than fast cuts. |
| D44 | Release `v1.0` (2026-12-26) | **Your call:** clean up and release now, and add the rest of the content as updates. <br>**Cleaned up:** the stand-in portrait (someone else's artwork) is deleted; the ID card, which only the lab shows, carries the MA mark in its place. The project rules name the three projects the site really has, and say again that nothing is committed without your review. The version in the footer is 1.0.0. | The site was already live and complete with three true files, so the tag no longer waits for projects that have no date. <br>**Still open:** the deleted portrait remains in the repository's history, because published history is never rewritten without asking. |
| D15 | Impeccable and Taste Skill | **Impeccable** (Paul Bakaus, Apache 2.0, v4.12.1) installed into `.claude/skills/impeccable` with its hooks off. Its detector program downloads from GitHub releases, checked against bundled checksums, only when it is run. **Taste Skill** (Leonxlnx, MIT, 2.5.1) not installed. | Impeccable's director workflow (shape, critique, audit, polish, typeset) fits a site with a strong point of view. Two of its detector rules (glow shadows, monospace used for a technical feel) are overridden by our design rules. Taste Skill is built for company sites and its house rules override everything: no captions under images, one section per screen, real photographs, full-colour icons. It would fight the dossier look on every UI task. |

## 2. Creative direction

### 2.1 Moodboard log

Reviewed on 2026-11-30, 2026-12-04, 2026-12-06, 2026-12-08, 2026-12-09 and 2026-12-15 (no new files since 2026-12-09). When you add images or videos, I add rows here, so this table also records what has been reviewed. The 2026-12-04 rows are the main references for Phase 8.5 (D26); the video is the reference for Phase 8.6 (D29).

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
| `Screenshot 2026-12-04 213246.png` | КИБЕРСИСТЕМ (an IT studio's site), services hero | Large low-contrast wireframe polygons behind a centred title. Chunky red angular corner pieces. A CTA divider: a line with small red squares and a red button with a slanted end in the middle. A header plate whose bottom edge steps down 45° around the centred navigation, over a red base line |
| `Screenshot 2026-12-04 213351.png` | КИБЕРСИСТЕМ, contact form and footer | Inputs as red hairline boxes with one cut corner. A filled red send button. A section header: `//////////` and the title on a line that steps up 45°. A dark grey footer plate under a red line |
| `Screenshot 2026-12-04 213415.png` | КИБЕРСИСТЕМ, home hero | A left-aligned title at a moderate size. A code window in a frame with a folder tab, a red dot matrix behind it and a barcode under it. A crosshair grid across the background. Service cards with line icons in a hairline grid |
| `Screenshot 2026-12-04 213446.png` | КИБЕРСИСТЕМ, team cards and form | Portrait cards with a red frame, a corner cut with a second parallel diagonal, and a name row with a small barcode. The CTA divider again |
| `Screenshot 2026-12-04 214649.png` | T-012 vector pack, Text Boxes sheet | Panel variants: cut corners, a filled corner triangle, `::` dot clusters, side ticks, a data tab on the top edge, an octagonal panel with top and bottom tabs. An ID card with a vertical side strip, a barcode and a serial. The sheet's own title plate (a hairline box and a white plate with a `^ 007` counter) and its footer strip |
| `Screenshot 2026-12-04 214834.png` | T-012, H.U.D Elements sheet | Corner bracket sets, crosshairs, reticle rings, hatched squares, chevrons `>>`, tag bars, connector lines with nodes, dot matrices, barcodes, a hexagon cluster, triangle glyphs, data rows |
| `Screenshot 2026-12-04 215009.png` | T-012, Icons sheet | Icons in framed tiles with crosshair corners and a numbered tag (`001`) under each |
| `Screenshot 2026-12-04 215047.png` | T-012, HUD composition | A symmetric HUD around one glowing red focal element, with mirrored side panels, tick rulers at the top and bottom, and rings. Not taken: the fake alarms ("Trojan detected", "Downloading…") |
| `2026-12-06 23-16-48.mp4` | A 97 s screen recording of a game UI showreel: Cyberpunk 2077's interface, by its UI designer | The motion language for Phase 8.6 (D29): screens that boot from a marker and a line, unfold, flash once and type on; data columns; satellite screens tilted in 3D depth; hard cuts; slow blinks. Not taken: the game's logos, brands and screens, its fake alarms, its full-screen red. Re-studied frame by frame on 2026-12-09 (D33): panels are born in place (a seed, a bar, an empty shell, then data row by row) and only the camera moves; the softness is focus and fading glow |
| "Three FUIs / Platonic Dialogs" (external, 2026-12-08: Behance gallery 227991259, Vimeo 1092742038; frames studied from the designer's own site, opacity.ru) | Three film-style interface sequences: grey glass panels in 3D space, a loading readout, construction lines, exploded layers | The motion language for D31: a panel boots from a sliver to an empty shell, target brackets and guide lines with nodes reach out, then the content resolves and the camera settles. Not taken: its blue glass look, its shapes and its type |

Optional: add a `MoodBoard/NOTES.md` with one line per image saying what you like about it, for example "the connector lines" or "only the typography". Then I work from your intent instead of guessing.

### 2.2 Design rules from the board

**Since D37 to D42** the pages stand in one 3D space. Where the rules below differ, these win:
- **One thing is sharp.** The room melts into soft, dim light behind anything that is read. Words never stand on a picture.
- **One stage per inner page:** words on the left, one ring with the page's own chrome object on the right.
- **Type:** Jura for titles (300, widely spaced) and sentences, Orbitron for labels, buttons and numbers, Martian Mono for code only. Letters never change weight or colour under the pointer.

**The direction (D26, built in D27).** A dossier built from HUD panels, after the T-012 sheets and the КИБЕРСИСТЕМ site: futuristic and clean, dense but ordered. It replaces D20's minimal balance, whose rules are kept in git history. The game feel still comes from motion and pacing.

- **Layers.** Every page has four, in this contrast order:
  - *Backdrop*: the crosshair grid, the giant outlined word, traces and dot fields, never brighter than `line`.
  - *Structure*: the title plate, section bars, panels with cut corners, tabs, ticks, barcodes and serials.
  - *Content*: your words, in panels, first in the reading order.
  - *Signal*: red.
- **Composition.**
  - One page template (`PageShell`): backdrop, title plate, sections opened by section bars, a closing call to action. One container, one 12-column grid, three spacing tokens.
  - One focal element per screen, and at most one glow per page.
  - At most one red button on any one screen (your rule, 2026-12-06). Small red lines, nodes and red text don't count, and the sticky header has no red button.
- **Color.**
  - Near-black base, bone text, steel and grey hairlines.
  - Red is the brand accent, with set jobs: the primary action, the current page, signal lines and nodes, corner pieces, invalid fields. Filled red buttons use `signal-deep` for contrast.
  - One accent family per screen (D2). Hazard yellow only for real warnings. Syntax colours only in code windows.
- **Shape.** 45-degree cuts, never rounded corners. Corner brackets mark keyboard focus. Tabs, ticks, notches and `//` stripes appear where a library component defines them.
- **Readouts.** Real data only: file IDs, counts, years, section numbers, the build and commit, your base and local time. No fake alarms or fake progress.
- **Texture.** None: no grain, scanlines or noise. Dot fields and crosshairs are sparse vector marks.
- **Rendering.**
  - Straight hairlines are CSS borders. Diagonals are SVG strokes one device pixel wide.
  - Check every visual change at 125% display scaling, as well as 100%.
- **Voice.** There are two voices, and they never mix.
  - The *system voice* is in-world names and real data. It is hidden from screen readers.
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
| first visit | Intro | The MA mark and the name | The mark draws itself in and the page appears. Under 1.5 s, can be skipped, once per session |
| `/` | The dossier's cover | Name, role, one-line pitch, featured files | The giant extended name and one quiet label. A 3D nano-gel object comes later (Phase 10) |
| `/work` | Archive | Seven files in a grid, with category filters | Frames draw in on entry, and filter tabs have a sliding indicator |
| `/work/[slug]` | File | Header with file ID and specs, then brief, process, result and gallery | Each file has its own accent color and one title bar. Chapters reveal on scroll, and a link leads to the next file |
| `/about` | Operator profile | Bio, capabilities, tools, timeline | A portrait in a hairline frame |
| `/contact` | Comms | A form plus direct channels | Clear form states: sending, sent, failed |
| 404 and errors | File not found | A way back to the archive | A calm, clear screen |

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
| Forms | Server Actions, Zod (`zod/mini`), Resend (REST API, no SDK) | A validated contact form that delivers email | Phase 8 |
| 3D | Raw WebGL2 on a worker thread; three only on `/lab/3d` | The space behind every page (D37) | Phase 10 |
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
    layout.tsx          root: <html>, fonts, providers, header, footer, grid, boot scripts, intro
    globals.css         Tailwind import, @theme tokens, type roles
    hud.css             outline edges and cuts, the header tab, the title plate (D27)
    transitions.css     view transitions between pages and the intro (D24, D29, D31)
    boot.css            the overlay's parts, the cut's overlay, the page birth (D33),
                        scroll births, ambient loops (D31)
    page.tsx            /              title screen
    not-found.tsx       404            FILE NOT FOUND
    error.tsx           runtime errors SYSTEM FAULT
    work/
      page.tsx          /work          archive
      [slug]/page.tsx   /work/:slug    file, statically generated from content
    about/page.tsx      /about         operator profile
    contact/
      page.tsx          /contact       comms
      actions.ts        sendMessage, the form's Server Action (D25)
    lab/page.tsx        component lab: visible locally and on previews, 404 in production
    sitemap.ts          every page, from content (D34)
    robots.ts           crawl rules and the sitemap's address (D34)
    opengraph-image.tsx share images: here for Home and the default, and one per page
                        folder (work, about, contact, work/[slug]) (D34)
    icon.tsx, apple-icon.tsx, favicon.ico   the MA mark as app icons (D34)
    _og/                card.tsx (the share card), mark.tsx (the icon), fonts/ (TTF, OFL)
  components/
    frames/             Outline (CSS frames), Frame (measured SVG), Chamfer, CornerBrackets,
                        ImageFrame, Marks (barcode, dot matrix, crosshairs, chevrons, corner
                        pieces), geometry.ts and barcode.ts with tests
    page/               PageShell (the page template), Stage (an inner page's first screen, D42),
                        PageHead, PosterTitle, SectionBar, IndexRow, CtaDivider, Backdrop
    panels/             Panel, IdCard, IconTile and icons, CodeWindow and CodeCover, DataRows
    hud/                SiteHeader, SiteFooter, Wordmark, BrandMark, NavLinks, MobileMenu,
                        GridBackdrop, LocalTime, Intro
    motion/             MotionProvider, Reveal, DecodeText, MotionToggle (frame draw-in lives in Frame),
                        Scene (wraps every page), SceneDirector, SceneHud (the cut's overlay),
                        Scaffold (guide lines), SliceText (headings that lock in),
                        SceneConsole (the review tool, local and preview builds), AmbientRegion
    ui/                 Button, Label, Tag, Field (TextField, TextAreaField)
    contact/            ContactForm
    project/            FileCard, Archive, FileSections
    space/              the 3D space (D37): world.ts (what hangs where), engine.ts (draws it),
                        director.ts (the camera), forge.ts (the chrome objects, D42), figure.ts
                        (their metal), SpaceStage (mounts it), posters/ (the stills)
    three/              the Station Point (D35), now only on /lab/3d
  content/
    site.ts             name, role line, base and time zone, GitHub, navigation, build info
    about.ts            the About copy, facts, tools and log
    capabilities.ts     what the owner does, each backed by a file
    contact.ts          the contact page's words and channels
    pages.ts            each page's title plate, shared with its share image (D34)
    projects/
      index.ts          ordered list and lookup helpers
      slugs.ts          every slug as plain data, for the 404 rewrite in next.config.ts
      talos/            index.ts plus its images (MA-001)
      nexus/            index.ts, with a code cover (MA-007)
      dossier/          this site as a case study (MA-008)
  lib/
    types.ts            Project, Section, Cover, CodeSample, ImageAsset
    highlight.ts        the code windows' syntax highlighter (pure, tested)
    motion.ts           easing curves, durations, the crossfade; re-exports the choreography
    choreography.ts     every cinematic timing: cuts, intro, page birth, ambient, the spring
                        curves and the generated keyframes (pure, tested)
    metadata.ts         a page's metadata with full share tags (D34)
    site-url.ts         the site's public address, from Vercel at build time (D34)
    cut-store.ts        the cut's state: cover, push, reveal; it navigates at the push
    cut-targets.ts      what the cut's screen says about each page (pure, tested)
    motion-preference.ts  the Reduce motion setting
    scenes.ts           which cut a navigation plays (pure, tested)
    intro-script.ts     the intro's boot script; intro-gate.ts lets entrances wait for it
    contact/            form.ts (the shared Zod schema and states), message.ts (spam screen,
                        email text), deliver.ts (Resend, server-only), with tests
    cn.ts               className helper
    hooks/              useElementSize and similar hooks
public/                 favicon and other static files only
docs/
  PLAN.md               this file
  archive/              the vanilla-era roadmap
scripts/
  verify/               browser checks, screenshots and scene review (npm run verify, shots, scenes)
  film/                 records videos of the site (npm run film, D42) and films cut to a song (D43)
  space/, type/         make the space's stills and share pictures, and the font files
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

### 5.2 Implementation tiers

Since D27, most frames are `Outline`: four CSS-border edges plus an SVG diagonal per cut corner, sized by CSS variables. It needs no measuring, so it is in the server HTML. The two tiers below remain for filled shapes and for frames with notches, tabs, bars or a draw-in.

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

- **Immersion first.** The experience is the point, so there's no time limit on scene transitions. The intro stands between a first-time visitor and everything else, so it plays once per session and any input skips it. It was capped at 2 s until 2026-12-08, when you asked for slower, fuller sequences (D31); it now runs 5.0 s (D33, D34).
- **No dead time.**
  - A long sequence feels cinematic when it carries information and responds to input. When it does neither, it feels like a loading screen.
  - Games keep long transitions from feeling slow by letting any input fast-forward them, switching straight to a newly chosen destination, and doing the loading behind the animation.
- **Full the first time, shorter after.** Games play a cinematic once and shorten it on repeats. The first impression stays big, and a recruiter browsing seven files isn't slowed down.
- **Which properties to animate.**
  - `transform` and `opacity` run on the GPU compositor without recalculating layout or repainting.
  - Paint-only properties cost more but are fine on small areas.
  - Layout properties force the browser to recompute the page on every frame. They are the usual cause of janky animation.
- **FX toggle.** Heavy motion is part of the site's identity, so the site has its own settings switch, as games do. It works alongside the operating system's reduced-motion setting.
- **Flash safety.** More than three flashes per second can trigger seizures (WCAG 2.3.1), so this limit is never broken: `choreography.test.ts` counts the large flashes in every sequence. Glitch is limited to the cut's short page jitter and the headings' brief slice shimmer (D31, softened in D33), and nothing turns the whole screen red.
- **Bundle size.** Motion's `LazyMotion` loads only the features we use, and the lightweight `m` component keeps the initial JavaScript small.

### 6.2 Effects

| Effect | What the visitor sees | Technique | Reduced motion |
|---|---|---|---|
| Reveal | Blocks below the fold are born as they scroll into view, the same way as the first screen, in a grid one after another (D33) | `Reveal` flips `data-reveal` from "wait" to "born" when the block is seen; CSS runs the birth at its own pace | A short crossfade |
| FrameDraw | Frame outlines draw themselves: the SVG `Frame` (the mobile menu), and in a page's birth every `Outline` frame: its top edge draws lit and cools, its fill extrudes down from it with the sides, its bottom edge and cut corners close it (D33) | SVG `pathLength`; CSS-border edges and the fill growing with `scale`; the light is a static halo whose opacity fades | The frame appears already drawn |
| DecodeText | One label per page at most decodes from random glyphs | Text swaps in fixed-width mono, with space reserved | The final text appears immediately |
| TargetLock | Small brackets lock onto the keyboard-focused control | CSS borders, shown on `:focus-visible` with no travel (D23: keyboard actions get no animation) | Unchanged |
| Scene cut | At the click the old page jitters and dims while two covers close over it to a seam. The destination's box unfolds on the seam and boots (full), or its tag flicks on (short). With the screen still, the new page is requested; then the box folds, the covers open and the page is born. Full on a section's first visit (3.6 s), short after (2.0 s) | `SceneDirector` holds the link's navigation; `cut-store` navigates at the push with the transition type "cut", so no snapshot animates; the overlay (`SceneHud`) has its own view-transition name. Transform and opacity only, timed by `choreography.ts` (D31) | A short crossfade, no overlay, nothing moves |
| Intro | A node, then the horizon; the box unfolds on it and boots, the mark traces and fills, the name locks in; guide lines mark the content's edges; the box folds, the mark flies into the header, the veil lifts and, a beat later, the page is born in place between the guides (5.0 s, D33, D34) | One CSS timeline from the first paint, a Web Animation for the mark's flight (D31); the page birth at the intro's pace (D33) | The finished box, shown still, then a fade |
| Page birth | Each page comes to life in place, block by block in reading order: target brackets find a block, its frame draws lit and extrudes, headings shimmer and pull into focus, paragraphs and framed images come up from under a soft-edged black cover, rows fill one by one, red last, in front of a backdrop that is there from the first frame. 1.8 s on a first visit, 0.9 s on a repeat (D33, D34) | CSS animations under `<html data-boot="full\|short">` (the pace) or the intro, held back by `--boot-delay`; spring curves as CSS `linear()`; transform and opacity only, blurs static | None: everything is already there |
| Ambient packets | Small data packets travel along the backdrop's traces now and then | Translate keyframes in the traces' SVG units, running only while the backdrop is on screen (`AmbientRegion`), and never during a sequence: SVG shapes move on the main thread (D31) | None |

DecodeText gives screen readers the final text and hides the scrambling glyphs with `aria-hidden`.

### 6.3 Page transitions in the App Router

The App Router replaces the old page immediately, so exit animations (`AnimatePresence` on a route change) don't work reliably. The first plan was a "curtain": intercept every link, close a shutter, navigate, then open it. Phase 7 checked the native alternative and chose it instead (D24):

1. React 19.3's `<ViewTransition>` hooks into the browser's View Transitions API, and Next.js runs every navigation as a React transition. The browser snapshots the old page, swaps the DOM, and animates the old snapshot out and the live new page in. The old page can leave *after* the swap, which the curtain could only fake.
2. Each `page.tsx` wraps its content in `<Scene>`. Wrapping a layout would not work, because layouts persist and never enter or exit. Pages that Next.js keeps hidden in `<Activity>` count as entering and exiting too.
3. Since D31, `SceneDirector` holds a link's own navigation back (`preventDefault` before `next/link` sees the click) and starts the cut (`src/lib/cut-store.ts`): the covers close and the destination's box boots. At the push, when nothing on screen moves, the cut calls `router.push` with the transition type "cut"; for that type `<Scene>` sets no class, so the page snapshots never animate, and the browser's capture freeze lands on a still frame. When the new path has rendered, the director reports it and the cut reveals the page. Reduced motion marks `<html data-scene="reduced">` and lets the link navigate: a crossfade. Links need no wrapper, and Ctrl-click and Cmd-click open new tabs as usual.
4. Any key, click, wheel or touch fast-forwards a running cut: the page is requested at once and shown finished. A link pressed mid-cut (the header stays live above the overlay) becomes the new destination; the current page's link cancels the cut.
5. The browser's back and forward buttons swap pages instantly. Next.js runs them outside a React transition, and phones' swipe-back gestures already animate.
6. Next.js scrolls to the top. If the focused element left with the old page, focus moves to `<main>`, so the next Tab starts at the top of the new page.

Browsers without view transitions simply swap pages, so the site still works everywhere (progressive enhancement).

### 6.4 Showing the boot sequence without a flash

The server can't know whether this browser has already seen the boot sequence, because that is stored in `sessionStorage`. A tiny inline script in `<head>` runs before the first paint. On a session's first page it adds `data-intro` to `<html>`, and CSS shows the overlay only while that attribute is present. The overlay is hidden by default, so without JavaScript it never appears.

This prevents two flashes:
- returning visitors briefly seeing the boot screen
- first-time visitors briefly seeing the page before it

The same script runs the intro's timeline and listens for the skip, so the intro never waits for React to load. A CSS failsafe hides the overlay after 6 s even if the script stops.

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

### Phase 4.5: Rebalance (minimal cyberpunk)

Status: done on 2026-12-03 (D21). `npm run verify` passes, including the restraint checks, and the 125% captures show even, crisp hairlines. It came before Phase 5, so the content pages are built on the calmer system.

**Audit of the Phase 4 build: keep, refine or remove**

| Element | Verdict | Change |
|---|---|---|
| Palette, tokens, contrast | Keep | Unchanged |
| Extended Archivo display type | Keep | One weight step lighter below display: title 700, heading 650, subheading 600 |
| Martian Mono micro type | Refine | Real data only (file IDs, years, categories), at most three labels per screen |
| Bracket labels | Keep | Real metadata only |
| Film grain and scanlines | Remove | Vector only |
| Viewport frame, tick ridge, vertical readouts | Remove | Replaced by four small corner marks on wide screens, the only fixed decoration left |
| Sector readout, footer status line, menu status lines | Remove | No status jargon |
| Button side tabs, brackets on hover | Remove | Hover brightens the border. Brackets mark keyboard focus only, and are smaller |
| Outline buttons and tags | Refine | Plain rectangles with CSS borders, crisp at any scaling. Chamfers stay on filled shapes |
| Two-layer clip-path outline | Remove | It renders soft at 125%. Outlines become CSS borders, or SVG strokes for diagonals |
| Frame strokes | Refine | Snapped to device pixels: true 1-device-pixel hairlines at 100%, 125% and 150% |
| Status lights, hazard tag demo | Remove | One status light allowed later for a real status, such as "Available for work" |
| Stat bars | Remove | Facts are written as text |
| Title bar (Subject 25, Talos) | Keep | The signature element, once per page at most |
| Frame system | Keep | Notched and tabbed frames once per page at most. Default panels are plain |
| Image frame corner dots | Remove | — |
| Mobile menu | Refine | A plain "Menu" with large links and quiet in-world names. No status lines and no "you are here" text; `aria-current` and the red marker remain |
| Footer | Refine | Name, role and year. Its navigation goes, because it repeats the header |

**Tasks**
1. **Tooling in the repo.** Move the verification harness into `scripts/verify/`:
   - the DevTools Protocol driver
   - the Phase 4 accessibility suite
   - captures at 1×, 1.25× and 1.5× with zoomed crops

   Screenshots go to a git-ignored folder. The session scratchpad that held these is temporary.
2. **Rendering fixes.**
   - Delete the grain and scanlines.
   - Snap Frame strokes to device pixels.
   - Switch straight outlines to CSS borders.
   - Retire the two-layer clip-path outline.
3. **Decoration.** Apply the audit table to the HUD layer, header, footer, menu, buttons, tags, image frame and lab.
4. **Copy pass.** Remove the status jargon. The harness fails if banned words appear in the rendered pages: uplink, deployment, paused, sector, override, neural, status.
5. **Before-and-after captures** for you, at your real settings.

**Done when:**
- No textures remain, and every hairline is even and crisp in zoomed captures at 1×, 1.25× and 1.5×.
- Each screen has at most one signature element and at most three mono labels.
- The banned-words check passes.
- Every Phase 4 accessibility check still passes.
- You approve the before-and-after captures.

**You'll learn:** device pixel ratio and why 1px lines blur at 125%, why browsers snap borders but not SVG, and restraint as a design skill.

### Phase 5: Content and pages

Status: done on 2026-12-03 (D22). Real copy is in for Nexus, Home and About. Project Talos uses your artwork with placeholder copy, and five brand files are placeholders. The 404 for an unknown file rendered its message only in the browser; Phase 7 fixed that (D24).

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

Status: done on 2026-12-03 (D23). Every motion check in `npm run verify` passes.

- Add `MotionProvider` (`LazyMotion` and `MotionConfig`) and the motion tokens.
- Add the motion toggle to the menu and the footer. It is saved per visitor and combined with the operating system's setting.
- Build the effects from section 6.2 and apply them to the pages.

**Done when:**
- Each effect is in the lab.
- Each effect works with reduced motion on and off, both from the operating system and from the FX toggle.
- CLS stays near 0.
- Animations stay smooth on your laptop and on a phone.

**You'll learn:** Motion variants, `whileInView`, `layoutId`, `useScroll`, client boundaries, and performance profiling.

### Phase 7: Scene transitions and boot sequence

Status: done on 2026-12-03 (D24). Every check in the done-when list is in `npm run verify` and passes. Native view transitions replaced the planned curtain components (section 6.3). Back and forward swap instantly by design. The unknown-file 404 from D16 is fixed.

- Build `TransitionProvider`, `TransitionLink`, `Shutter`, and the enter animations in `template.tsx`.
- Build the intro (the MA mark drawing itself in, under 1.5 s) with the no-flash script.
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

Status: built and verified on 2026-12-04 (D25). The last two done-when checks are in `npm run verify` and pass. The first one, a real email from the preview deployment, needs your Resend key (see D25, Owner action).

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

### Phase 8.5: Visual overhaul (rich HUD)

Status: done on 2026-12-04 (D27). Every done-when check is in `npm run verify` and passes, except the last one, which is yours: approving the look on the preview. Your answers: GitHub confirmed, Pakistan and local time shown, the rest decided (D27). One plan change: the type is Michroma with Saira, not Tektur, after a rendered comparison. Motion is out of scope (Phase 8.6).

**What you asked for**
- Make the pages consistent.
- Smaller type, in a cyberpunk, futuristic face, that doesn't fill the screen.
- More elements, because the pages feel empty. Make real use of the moodboard, mainly the new references: the КИБЕРСИСТЕМ site and the T-012 sheets.
- Color beyond black and white, used minimally.
- No placeholders: write appropriate text instead.
- A separate motion rework later, with your ideas.

**What's wrong now** (measured at 1536 × 864 and 125%)

| Problem | Evidence |
|---|---|
| The type is too big | The home name is 120 px over two lines (221 px tall). Every page title is 80 px and every section heading 40 px. The references' page titles are about 40 to 50 px |
| Every page is built differently | Five pages have five different headers: <br>- Home: the name with buttons <br>- Work: a title and a lead <br>- Files: a label, a title and a spec row <br>- About: a title with a white lead <br>- Contact: a title with a frame <br>Labels appear on some pages only. The section layouts differ too: a heading column that is mostly empty (About, files), a card grid (Work), a 7 + 4 split (Contact). Each page picks its own gaps |
| Empty | After D20 the only decoration left is four corner marks and the hairlines. The right half of the first screen is empty on Home, Work and About, and the background is flat black everywhere. Only Contact has a frame, so it looks like a different site |
| The face isn't futuristic | Archivo extended is a clean grotesk that reads as editorial. The references use squared, cut-corner techno faces |
| Unfinished content shows | Five "Brand project" cards with empty images, the Talos copy and the contact channels all say PLACEHOLDER |

**The direction: a dossier built from HUD panels**

Every page is a composed HUD, like the T-012 sheets and the КИБЕРСИСТЕМ pages, in four layers:

1. **Backdrop.** A crosshair grid, large wireframe shapes and dot matrices. It is decoration at the lowest contrast, never brighter than the `line` color, so it never competes with text.
2. **Structure.** The title plate, section bars, and panels with cut corners, tabs, ticks, barcodes and serials, in steel and line-strong hairlines.
3. **Content.** Your words, in panels, in a readable body face, in bone and steel. This is what a recruiter reads, and it stays first in the reading order.
4. **Signal.** Red, for actions, the current page, corner pieces, nodes and errors. One glowing focal element per page at most.

The game feel still comes from motion (Phase 8.6). The static look stops being minimal and becomes dense but ordered, like the references.

**Moodboard → component → where it's used**

| Reference | Element | Becomes | Used on |
|---|---|---|---|
| T-012 sheet header | A hairline title box with a cut end, and a white plate with a `^ 007` counter and a mark | `TitlePlate`: the page header, with the h1 inside and the page number in the plate | Every page |
| T-012 sheet footer | A white tag, columns of small data, a mark | `SiteFooter` as a data strip: name, role, the real version and commit, the motion toggle, the mark | Every page |
| КИБЕРСИСТЕМ header | A dark plate whose bottom edge steps down 45° around the centred navigation, a red base line, a red button on the right | `SiteHeader`, rebuilt, with a red "Contact" button | Every page |
| КИБЕРСИСТЕМ section header | `//////////` and a title on a line that steps 45° | `SectionBar`, which opens every section | Every page |
| КИБЕРСИСТЕМ call to action | A line with small red squares and a red button in the middle | `CtaDivider` | The end of every page |
| T-012 Text Boxes | Cut corners, a filled corner triangle, `::` dot clusters, side ticks, a data tab on the top edge, an octagonal panel with top and bottom tabs | `Panel` variants, built on `Frame` | Text sections, data, forms |
| T-012 ID card | A vertical side strip with rotated text, a chamfered image slot, a barcode and a serial | `IdCard` | The Home hero, About, and each file's spec sheet |
| КИБЕРСИСТЕМ team cards | A red frame, a corner cut with a second parallel diagonal, a name row with a small barcode | `ProjectCard`, rebuilt | Home, Work |
| КИБЕРСИСТЕМ code window | A frame with a folder tab, code inside, a red dot matrix behind, a barcode under | `CodeWindow`, showing real code | Nexus (C++) and the Dossier file (TypeScript) |
| КИБЕРСИСТЕМ services, T-012 Icons | Line icons in a hairline grid; icons in framed tiles with crosshair corners and a number tag (`001`) | `IconTile`, with 8 to 12 icons drawn in our style | Home ("What I do"), About (capabilities) |
| КИБЕРСИСТЕМ hero | Huge low-contrast wireframe polygons, chunky red angular corner pieces | `Backdrop` wireframes (a different shape per page; on Home, an outline of the MA monogram) and `CornerPiece` | Every page's first screen |
| КИБЕРСИСТЕМ background, T-012 sheets, RX-0 | Crosshair marks on a grid, `+` marks at the corners of the content | The `Backdrop` crosshair grid, which replaces `ViewportMarks` | Every page |
| T-012 HUD elements | Corner bracket sets, chevrons `>>`, tag bars, hatched squares, reticle rings, connector lines with nodes, dot matrices, barcodes | `Brackets`, `Chevrons`, `TagBar`, `Hatch`, `Reticle`, `NodeLine`, `DotMatrix`, `Barcode` | Inside panels and backdrops, as each page below lists |
| КИБЕРСИСТЕМ form | Inputs as hairline boxes with one cut corner, a filled red send button with a slanted end | `TextField` and `TextAreaField` with SVG frames, and a red primary `Button` | Contact |
| T-012 HUD composition | Mirrored side elements around one glowing focal element, tick rulers | The Home hero's composition, and the one-glow rule | Home |
| Subject 25 (yours) | Dated log entries, connector lines | `Log` on About; connector lines between panels on wide screens | About, file pages |
| AKIRA (yours) | A red bar with a slanted end, vertical side text | The ID card's side strip and the section bars' red marks | Every page |
| Talos banner (yours) | A title bar with slanted stripes | `TitleBar`, kept, on galleries | File pages |
| cyberpunk.net | `/// .MODULE` labels | Section bar labels | Every page |
| SurveilTrack | Tabs and chips | The archive filters as a HUD tab bar | Work |

The shapes are generic, so I draw them in code (D13). That keeps them crisp at any scaling, colored by tokens, and ready to animate in Phase 8.6. The references' logos and named marks (Blackbox Grafx, T-012, КИБЕРСИСТЕМ) are not used.

**Type: smaller, in a futuristic face**

The new scale (the largest size on a wide screen, the smallest on a phone):

| Role | Now | New |
|---|---|---|
| Display (the home name) | 120 px | at most 64 px (about 34 px at 360 px) |
| Title (each page's h1, in the title plate) | 80 px | at most 48 px (about 30 px) |
| Heading (section bars) | 40 px | 24 px |
| Subheading (panel titles) | 22 px | 18 px |
| Body | 17 px | 16 or 17 px, settled with the face |
| Label and micro (mono) | 12 and 11 px | Unchanged |

There are three pairings to choose from. I'll set all three on `/lab` with the site's real text at these sizes, and you pick:

| Option | Display and headings | Body | Data | Character |
|---|---|---|---|---|
| **A (recommended)** | Tektur (variable weight and width) | Chakra Petch | Martian Mono | Both faces cut their corners at 45°, the same angle as our frames, so the type and the frames read as one system. Sharp, technical and readable |
| B | Orbitron | Exo 2 | Martian Mono | Classic sci-fi: the most recognizably futuristic, and also the most common |
| C | Michroma | Archivo (normal width) | Martian Mono | Wide and calm, the closest to the T-012 sheet titles, and the least change to body text |

All are free under the SIL Open Font License and load through `next/font`, at about today's download size.

**Color: still minimal, now as a system**

| Token | Value | Use |
|---|---|---|
| `void`, `panel`, `panel-raised` | Unchanged | Base and panels. `panel-raised` also fills the header and footer plates |
| `bone`, `steel` | Unchanged | Text |
| `line`, `line-strong` | Unchanged | The backdrop (`line`) and the structure (`line-strong`) |
| `signal` | `#e5322d`, unchanged | The brand accent: the current page, signalling outlines, corner pieces, nodes, invalid fields |
| `signal-deep` (new) | About `#c41f1b` | Filled red buttons with bone text, at 4.9:1. Bone on today's red is only 3.6:1, too low for button text |
| `signal-bright` | Unchanged | Small red text |
| File accents | Talos red; Nexus phosphor green (proposed) | On a file's own pages its accent replaces red, so each file still feels like its own level (D2) |
| `hazard` | Unchanged | Real warnings only: the 404 and error pages |
| Syntax colors (new, three or four) | Muted green, amber, cyan, red | Only inside code windows |

The rules: one accent family per screen, and one glow per page at most, on its focal element.

**One page system**

- **Layout.** One container (90 rem, as now), a 12-column grid with fixed gaps, and three spacing tokens: between sections, between blocks, and inside panels. No other vertical spacing values.
- **Template.** Every page runs in the same order:
  1. the header
  2. the `TitlePlate`: bracket label, h1, page number, one-line lead
  3. the sections, each opened by a `SectionBar`, with their content in panels
  4. the `CtaDivider`
  5. the footer

  The `Backdrop` sits behind the first screen.
- **No one-offs.** Pages only use library components. A new need extends the library and is built on `/lab` first, as frames are today.

Wireframes (desktop; on a phone every row stacks):

```
HOME
┌[MA] MUHAMMAD ABDULLAH ────╲___  WORK   ABOUT   CONTACT  ___╱──── [ CONTACT ▶ ]┐  header plate, red base line
 +               +                +                +                +           +  crosshair grid (backdrop)
 ▛▀                     wireframe outline of the MA monogram                   ▀▜  red corner pieces
   [ DOSSIER // M.ABDULLAH ]                      ┌▌╲ ID CARD ──────────────────┐
   MUHAMMAD                                       │▌ ┌────────┐  OPERATOR      │ ::::
   ABDULLAH                         64 px max     │▌ │   MA   │  M. ABDULLAH   │ ::::
   DESIGN ENGINEER                                │▌ └────────┘  DESIGN ENG.   │
   Building software. Designing experiences.      │▌ ║│║║│║║│   FILES 03      │
   [ EXPLORE MY WORK ▶ ]■─────────────────        └─────────────────────────────┘
 ▙▄                                                                             ▄▟
   ////////// WHAT I DO ───────╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔
   ┼───────────────┼  ┼───────────────┼  ┼───────────────┼   icon tiles: branding,
   │     [icon]    │  │     [icon]    │  │     [icon]    │   interfaces, systems; each
   │ 001  BRANDING │  │ 002 INTERFACES│  │ 003  SYSTEMS  │   links to the file that shows it
   ┼───────────────┼  ┼───────────────┼  ┼───────────────┼
   ////////// SELECTED FILES ──╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔
   ┌────────────╲╲┐  ┌────────────╲╲┐  ┌────────────╲╲┐   file cards: a double corner
   │    cover     │  │    cover     │  │    cover     │   cut, a title and barcode row
   ├──────────────┤  ├──────────────┤  ├──────────────┤
   │ TALOS  ║│║║│ │  │ NEXUS  ║│║║│ │  │ DOSSIER ║│║║ │
   └──────────────┘  └──────────────┘  └──────────────┘
   ──────────────────────■ [ OPEN A CHANNEL ▶ ] ■──────────────────────   CTA divider
┌[ DOSSIER // M.ABDULLAH ]│ OPERATOR · ROLE │ BUILD 0.1.0 · bd063b5 │ ◻ REDUCE MOTION │ MA┐  footer strip

INNER PAGE HEADER (Work, About, Contact, files)
┌───────────────────────────────────────────────╲    ┌────────────────────────╲
│ [ ARCHIVE // 03 FILES ]                         ╲   │ ^ [ 001 ]  │  [MA]  ::: │  bone plate: page
│ WORK                                48 px max   ╱   │            │        ::: │  number and mark
└───────────────────────────────────────────────╱    └────────────────────────╱
  A one-line lead, then the sections.

FILE (case study)
  title plate: [ FILE MA-007 // SOFTWARE // 2026 ]  NEXUS          plate: ^ 007
  ┌▌ ID SHEET ───────────────┐  ┌───────────────────────────────────────────┐
  │▌M │ ROLE   Personal      │  │                                           │
  │▌A │ YEAR   2026          │  │   cover, in the image frame with          │
  │▌- │ TOOLS  C++, sockets  │  │   corner brackets                         │
  │▌0 │ TYPE   Software      │  │                                           │
  │▌7 │ ║│║║│║  SERIAL       │  └───────────────────────────────────────────┘
  └──────────────────────────┘
  ////////// 01 // THE PROBLEM ───╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔   numbered sections, with an index
  ┌ text panel ─────────────────────────────╲          rail on wide screens
  ////////// 02 // HOW I BUILT IT ─╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔
  ┌ text panel ─────────────┐  ┌▔▔▔▔╲ code window: real code from the project ┐
  ////////// 03 // THE RESULT ────╱▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔
  ┌ NEXT FILE ───────────────────────────────────────── PROJECT TALOS  >> ┐

ABOUT
  title plate: [ OPERATOR // PROFILE ]  ABOUT                       plate: ^ 002
  ┌ ID CARD: portrait or MA mark ┐  ┌ lead and intro, in a text panel ─────────╲
  ////////// CAPABILITIES ──╱▔▔▔    four icon tiles, 001 to 004
  ////////// HOW I WORK ────╱▔▔▔    your four sections as panels, two by two
  ////////// TOOLS ─────────╱▔▔▔    tag chips in groups: design, front end, systems
  ////////// LOG ───────────╱▔▔▔    dated entries, as in Subject 25: real milestones only

CONTACT
  title plate: [ COMMS // CHANNEL OPEN ]  CONTACT                   plate: ^ 003
  ////////// SEND A MESSAGE ──╱▔▔▔
  ┌ Name ──────────╲┐  ┌ Message ───────────────────────╲┐
  ┌ Email ─────────╲┐  │                                 │
  [ SEND MESSAGE ▶ ]    └─────────────────────────────────┘
  ////////// OTHER CHANNELS ──╱▔▔▔   channel panels
```

**On a phone (360 px)**
- The header holds the mark, the name and a Menu button; the red Contact button moves into the menu.
- The title plate stacks, with the bone plate as a tab under the title.
- Panels go full width, icon tiles two per row, file cards one per row.
- The backdrop keeps the crosshairs and corner pieces and drops the large wireframes.

**Page by page**
- **Home.** As drawn above. The ID card is the focal element and carries the page's one glow. It holds the MA mark now and the 3D piece later (Phase 10).
- **Work.** A HUD tab bar for the filters with the file count, the new file cards, and the CTA divider.
- **File pages.**
  - An ID spec sheet beside the cover.
  - Numbered section bars, with the text in panels.
  - A code window on Nexus and on the Dossier file.
  - The gallery keeps its Talos title bar.
  - A large "next file" panel with chevrons.
- **About.** The ID card, capability tiles, your four sections as panels, the tools, and a log of real milestones.
- **Contact.** The Phase 8 form, restyled after КИБЕРСИСТЕМ: chamfered field boxes and a red send button. The states and checks stay the same. The channels sit in panels.
- **404 and error.**
  - A large `404` in the display face.
  - A hazard triangle: this is a real warning, so yellow is right here.
  - The in-world line `FILE NOT FOUND // ACCESS PATH INVALID`, and the way back.
  - Static, with no glitch (flash safety).
- **Lab.** A new "Elements" section shows every library piece.

**Content: removing every placeholder**

| Placeholder | Plan |
|---|---|
| Five files, "Brand project 02" to "06" | I won't invent projects: a recruiter or client would ask about them, and none have images. Recommended: hide them until you send the real ones (images plus two or three lines each), and add a real third file now: **The Dossier**, this website, as a design-engineering case study (the frame system, motion, the contact form). The archive then shows three true files |
| The Project Talos copy | I write it from your three pieces. You correct the facts I can't see: the tools, the year, and what Talos is |
| The contact channels | GitHub: `github.com/Atomic-DevLab`, if that's your public profile. LinkedIn and a public email only if you send them. Otherwise the list shows GitHub, and the form is the email channel |
| The new text the layout needs | Capabilities, tools and a log, written from your real projects and your About copy, in your voice, for you to review |
| The Nexus cover (you removed the screenshot on 2026-12-04) | Your new image, or a cover I render from a real code window in the new style |

**Rules that change.** These replace section 2.2 and CLAUDE.md's Design section when the phase starts.

| Now (D20) | New (D26) |
|---|---|
| Minimal: lots of empty space, at most one signature element per page | Dense but ordered, in the four layers above. One focal element per screen; content stays first in the reading order |
| At most three mono labels per screen | No fixed count. Every mono label carries real data or an in-world name |
| No HUD readouts or stat bars; banned words (status, sector, override…) | Readouts are allowed when the data is real: file IDs, counts, years, section numbers, the version and commit, and the local time if you want it. Fake alarms and fake progress stay banned: threat, trojan, breach, hack, virus, "downloading", made-up percentages |
| Notches, tabs, bars and `//` stripes once per page | Allowed wherever a library component defines them, never improvised on a page |
| Red used rarely | Red is the brand accent, with the jobs in the color table |
| Archivo extended, protected as identity | The face you pick in step 2 |
| No glow, except on one focal element | Unchanged |
| No textures: grain, scanlines, noise | Unchanged, because they render badly at 125% (the D20 audit). Dot matrices and crosshairs are allowed: sparse vector marks, never 1 px stripes |
| Rendering: CSS borders for straight lines, snapped SVG for diagonals, crisp at 125% | Unchanged |
| Accessibility, content first, the two voices | Unchanged. All decoration stays hidden from screen readers |

**Steps**
1. **Answers and rules.** You answer the questions below. I update CLAUDE.md, section 2.2 and the glossary.
2. **Type specimen on `/lab`.** The three pairings, with real text at the new sizes. **Review point A:** you pick the face.
3. **Tokens.** The type scale, the spacing tokens and the new colors, with a contrast test for every text and fill pair.
4. **Element library on `/lab`.** Every component in the table, at 360, 768 and 1440 px and crisp at 125%. Unit tests cover the new geometry: stepped edges, double cuts and the barcode generator.
5. **Shell and Home.** The header, footer, `TitlePlate`, `SectionBar`, `Backdrop`, `CtaDivider`, the page template, and the rebuilt Home. **Review point B:** you check `/lab` and Home on the preview before the other pages follow the same pattern.
6. **The other pages.** Work, both file pages and the new Dossier file, About, Contact, 404 and error.
7. **Content.** The placeholders resolved as you decide, and the new copy written.
8. **Checks and docs.** The verify suite updated (below), screenshots at 100%, 125% and 150%, performance checked, and D26 marked done. **Review point C:** the whole site.

The existing motion keeps working (scene cuts, the intro, frame draw-in, the decoding label) but gets no new work. The intro flies the mark into the header, so the new header keeps the same mark element.

Effort: about three working sessions. The first covers type, tokens and the element library; the second the shell, Home, Work and the file pages; the third About, Contact, 404, the content and the checks. Review points A to C fall between them.

**Changes to `npm run verify`**
- Removed: the three-mono-label budget and the jargon list.
- Added:
  - every page has the title plate and exactly one h1
  - no page's text contains "PLACEHOLDER"
  - at 1536 px the display stays at or under 64 px, and titles at or under 48 px
  - every page shares one container width
  - no fake-alarm words appear
  - every decorative SVG is hidden from screen readers
- Kept: no sideways scroll (320 px, 360 px, and 1536 px at 125%), landmarks, the keyboard flow, scene cuts, the intro, the contact form, and no words split across lines.

**Out of scope:** motion (Phase 8.6), 3D (Phase 10), and the metadata, Open Graph images and launch (Phase 9).

**Decisions for you**
1. **Font pairing:** A (recommended), B or C. Or wait for the `/lab` specimen in step 2.
2. **The five brand placeholders:** hide them and add the Dossier file (recommended), or send the real projects now.
3. **Contact channels:** is `github.com/Atomic-DevLab` your public GitHub? Do you have a LinkedIn URL? A public email address, or the form only?
4. **Location and local time:** show a city and your local time in the footer (real data), or leave them out?
5. **Portrait:** a photo or avatar in the ID card, or the MA mark?
6. **File accents:** Nexus in phosphor green, or red everywhere?
7. **Talos facts:** the tools you used, the year, and one sentence on what Talos is.

**Done when:**
- Every page is built from the same shell and library: header, title plate, section bars, panels, CTA divider and footer, with one container and one spacing rhythm.
- No first screen is only type, at 1536 × 864 (125%) or at 360 × 780.
- No page shows placeholder text.
- The type stays within the new scale.
- Every check passes, the hairlines are crisp in zoomed 125% captures, CLS stays near 0, and the frame-rate check holds.
- You approve the look on the preview.

**You'll learn:** building a design system (tokens, a component library and a page template), font pairing and type scales, SVG geometry for HUD shapes, and contrast as a tool for hierarchy.

### Phase 8.6: Motion rework

Status: done, approved on 2026-12-08. Built three times: the showreel's language (D29), formation in the side spaces (D30), then the assembly after the "Three FUIs" reference (D31): one grammar for the intro, the cuts and every page's birth, measured smooth with Chrome's own frame verdicts. On 2026-12-09 the page's part was rebuilt as the birth (D33), which you approved with its timing (1.8 s, 0.9 s on repeats): nothing travels; blocks come to life in place, and blocks below the fold are born as they are seen.

**Done when:**
- Every cut, the intro and the page boot are timed from `src/lib/choreography.ts`, and its tests pass: the caps, readability and flash safety.
- `npm run verify` passes: the full cut shows the destination's box and swaps pages only once the screen is still, no snapshot animates in a cut, the short cut shows its tag, no overlay is left behind, any key fast-forwards a cut, reduced motion crossfades with no overlay, and the intro ends with its timeline.
- `npm run scenes -- frames` and `cutframes` show no visible run of dropped frames.
- You approve the motion on your computer and your phone.

Not built from the earlier candidates: reticles and rings turning, a reading-progress rail on file pages, and new hover feedback. They can follow if you want them.

### Phase 9: Production pass and v1.0 launch

Status: done (D34, D44). Done by 2026-12-10: the share images, icons, sitemap and robots, full share tags on every page, the Lighthouse targets (all met), and the redirects (built in Phase 1). Released as `v1.0` on 2026-12-26 (D44), at your request, with the three projects it has. Next, as updates: the copy pass, project links, more projects, a résumé and contact channels. Deferred: a custom domain and analytics.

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

Status: done and live (D35, D36, 2026-12-15). The Station Point: your PROJECT TALOS mark as an anamorphic sculpture in the home card. It is built from 35 shards hung in depth that line up into the mark from one viewpoint only; the camera settles there and locks, and the pointer opens it into depth.

- Since D37 the home page shows the 3D space instead, and the Station Point is only on `/lab/3d`. The space, its objects and its look: D37 to D42.
- How it was chosen, built and measured: D35. The rejected first direction (Field Lines, a hairline swarm forming "the Core") and the four research reports that replaced it are summarised there.
- Where it lives: `src/components/three/station-point/` (the scene, its still, the geometry and its test), `src/components/panels/StationCard.tsx` (the home card), `scripts/three/trace-talos-mark.mjs` (the shards from the cover art). New 3D concepts start on `/lab/3d` inside `HeroLab`.
- Open, each your call:
  - The subject: the Talos mark is a project's mark. A new dossier emblem can replace it: trace a new vector with the same script.
  - More 3D, only if wanted: the same treatment for project marks, or "Thermoptic" for the 404 (a body you see only because it bends the grid lines).

**You'll learn:** the Three.js scene graph, declarative 3D with React Three Fiber, cameras and projection (the anamorphosis is one line of maths: a corner moved along its ray keeps its place on screen), shaders, the render loop on demand, and GPU performance.

### Later, only if wanted

Each of these would be a separate decision and is not part of v1:
- Opt-in sound design, off by default.
- A custom reticle cursor on desktop.
- A "files accessed 3/7" progress counter.
- Arrow-key menu navigation.
- Easter eggs.

## 9. Guardrails

- **The fiction wraps the content and never replaces it.** Project and About copy stays plain and specific, and URLs, titles and headings stay in plain English. Otherwise the site looks impressive and says nothing.
- **Restraint keeps the balance (D20).** Each screen gets at most one signature element and at most three mono labels. No textures, no game widgets, no status jargon. The game feel comes from motion and pacing.
- **No skill bars.** Percentage skill bars such as "React 80%" are a known portfolio anti-pattern, because the numbers mean nothing. Facts are written as text.
- **3D comes last.** It is the most expensive part and the least essential. Frames, type and motion carry most of the impression. 3D adds to a site that already works.

## 10. Working agreement

- I make the architecture and implementation decisions, explain them, and record them in section 1. You step in whenever you have an opinion.
- I ask you about identity, personal content and taste.
- I build each phase in chunks you can review, and explain the important concepts and decisions rather than every line.
- You review in the browser and on the preview URL. Nothing is committed or pushed without your explicit approval.
- I check `MoodBoard/` again at the start of each design-heavy phase (2, 3, 6, 7 and 10), and whenever you say it has changed.
- This plan is a living document. Settled decisions go into section 1, and finished phases get checked off.
