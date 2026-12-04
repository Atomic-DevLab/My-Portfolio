# Portfolio: Project Rules

These rules replace all instructions from the vanilla HTML/CSS/JS phase, as of 2026-11-30. When they conflict, follow this order: the owner's direct instruction, then this file, then `docs/PLAN.md`.

- `docs/PLAN.md` holds the build plan, the decision log, the in-world glossary, the moodboard log and the reasoning behind these rules.
- `README.md` is the public description of the repo.
- The HTML, CSS and JS files at the root are the old vanilla site, preserved in the git tag `vanilla-v0`. Phase 1 removes them. Do not build on them or take design cues from them.

## Project

- This is the professional portfolio of **Muhammad Abdullah**. It contains six brand identity projects (cyberpunk, futuristic and gaming) and **Nexus**, a multithreaded HTTP server written in C++.
- Purpose: get the owner hired. Audience: recruiters, studios and clients.
- Experience: a dossier with the *feel* of a game. Motion and pacing create that feel: a short intro, cinematic scene transitions and frames drawing in. Game interface chrome never does. The site must not look like a game.
- Goals:
  - The main goal is the look: the owner's Subject 25 and Tactical Ink work, cyberpunk in subject and minimal in execution.
    - Crisp white hairlines on black, big extended type and lots of empty space.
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
- Approved for a later phase: three, @react-three/fiber and @react-three/drei (Phase 10).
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
- Every `page.tsx` wraps its content in `<Scene>`, so navigating to it plays the scene cut (D24 in `docs/PLAN.md`).
- Project images sit next to their content and are imported statically.
- Every page is statically generated. The contact Server Action is the only server code that runs at request time.
  - It never throws: every outcome becomes a form state (D25).
  - It re-checks every input with the shared schema, because anyone can post to it.
- Secrets live only in environment variables: `.env.local` locally (git-ignored) and Vercel's settings when deployed. `.env.example` lists their names. Server code that reads a secret imports `server-only`.
- Design tokens live in `@theme` in `src/app/globals.css`. Components use tokens, never raw hex values, raw durations or magic numbers. Chamfer sizes are the exception: they live in `src/components/frames/tokens.ts`, because the geometry code does math with them.
- Frames come from `src/components/frames/`. Pages never build one-off chamfers or clip-paths. Extend the frame system instead.
- Design frames yourself in code. When the owner supplies SVG frame vectors, convert them into components with the process in `docs/PLAN.md` section 5.5.
- Build and check new visual components on `/lab` before pages use them.

## Design

- **Planned change (D26, 2026-12-04).** The owner asked for a richer cyberpunk look: smaller futuristic type, more HUD elements from the moodboard, and one consistent page system. Phase 8.5 in `docs/PLAN.md` replaces this section's restraint rules and the protected Archivo display face. Until that phase starts, the rules below stand.
- Balance: cyberpunk in subject, minimal in execution, like the references (D20 in `docs/PLAN.md`).
- Colors:
  - Near-black base, bone-white text, steel-grey hairlines.
  - Only one accent color on screen at a time, used rarely. Signal red is the default, and a project can set its own accent.
  - Hazard yellow is only for real warnings.
  - No glow, except on one focal element at most.
- Shapes:
  - Small 45-degree chamfers on filled shapes and frames, never rounded corners.
  - Hairlines for structure. Corner brackets mark keyboard focus.
  - Notches, tabs, bars and `//` stripes are signature details, used once per page at most.
- Restraint, per screen:
  - At most one signature element and at most three mono labels. A repeated list, such as a card grid, counts once.
  - No textures: no grain, scanlines or noise.
  - No game widgets: no stat bars, no HUD readouts, and no status lights except for a real status.
  - No status jargon in the system voice: no uplink, deployment, paused, sector, override, neural or status.
- Rendering:
  - Straight hairlines are CSS borders.
  - Diagonals are SVG strokes snapped to device pixels.
  - No repeating 1px patterns.
  - Check visual changes at 125% display scaling, the owner's setting, as well as at 100% (`npm run shots`).
- Type: Archivo for display (extended width) and body text. Martian Mono only for real data (file IDs, years, categories) and decoding text.
- Design at 360 px first. Every layout and frame must work from 360 px to wide desktop with no horizontal scroll.

## Motion

Motion has two layers, and each follows its own rules:

- **The control layer:** buttons, hovers, focus, menus, filters, tabs and form feedback.
  - It follows the Emil Kowalski design skills in `.claude/skills/`: ease-out, 150–250 ms, and at most 500 ms for dialogs and menus.
  - Actions repeated many times or started from the keyboard get no animation or near-instant animation.
  - Controls must feel immediate.
- **The cinematic layer:** the intro, scene transitions, frame draw-ins and entrances. It follows the immersion-first rules below.
- Where a skill conflicts with these rules, these rules win. For example, skills may say "remove the animation" or "keep everything under 300 ms".

1. **Immersion first.** A sequence lasts as long as the moment needs. The only hard cap is the boot sequence:
   - It lasts under 2 s.
   - Any key, click or tap skips it.
   - It shows once per session.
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
5. **Performance.**
   - Motion stays smooth on a mid-range laptop and phone.
   - Profile every signature effect in the DevTools Performance panel before calling it done.
   - Pause loops when they are off-screen or the tab is hidden.
   - Use `LazyMotion` with `m` components.
6. **Tokens.** All durations and easing curves come from `src/lib/motion.ts`.
7. **Reduced motion.** Respect `prefers-reduced-motion` and the site's FX toggle. In reduced mode:
   - There is no movement, parallax, scroll-linked motion or camera motion.
   - Transitions become short crossfades.
   - Decoding text shows its final text immediately.
   - Content and functionality stay the same.
8. **Flash safety.** Nothing flashes more than three times per second. No glitch effects. No full-screen flashes of saturated red.
9. **Content first.** The server HTML already contains the final content above the fold. Motion enhances content that is already there and never holds its only copy.

## Design skills

- `.claude/skills/` holds Emil Kowalski's skills and Impeccable. They are advisory, and when they conflict with this file, this file wins.
- Use Impeccable's craft floor and its `quieter` and `distill` guidance to keep the balance. Its warnings about decoration, glow and monospace used as a costume apply here.
- Only the identity choices are protected from "fixing":
  - Archivo extended display type
  - bracket labels that carry real metadata
  - Martian Mono for real data
  - small 45-degree chamfers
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
- The owner granted standing permission to commit and push (2026-11-30). Commit after each finished phase or cohesive chunk and push it.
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
