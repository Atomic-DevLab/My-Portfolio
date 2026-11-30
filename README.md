# My Portfolio

## Project overview

This is the owner's portfolio, temporarily named "My Portfolio." It will showcase cyberpunk, futuristic, and gaming brand identities. The visual direction is dark, cold, and minimal, with section labels such as `[ BRANDING // GAMING ]`. Use placeholder content and imagery until the owner supplies real material. Follow references in the `design` folder when available.

The planned portfolio includes Home, Work, a project case study, About, and Contact. For now, it features one project: **MultiThreaded-HTTP-Server**, a multithreaded HTTP server written in C++. More projects can be added later when available.

Use no emojis in the site's content or design.

## Owner's goals

The owner is a BSCS student working toward an international remote software career, with a design-engineering focus and an eventual 3D edge. The main goal is to become an effective AI-assisted engineer: able to understand, review, direct, modify, debug, and maintain generated software—not to become a fast typist or memorize every detail before progressing.

Use AI to accelerate boilerplate and cohesive, self-contained implementation. Keep changes manageable and explain meaningful chunks: what they do, important syntax and concepts, how the pieces connect, and why key decisions were made. Encourage inspection and useful experiments; predictions and small challenges are welcome when they help, but do not turn every task into a quiz or require manual coding exercises.

Be an honest technical mentor. Identify root causes when debugging, explain fixes, point out trade-offs and questionable practices, and do not silently remove existing behavior. Avoid overengineering, unnecessary theory, and unexplained code dumps. Adjust explanation depth as the owner gains familiarity.

## Technical and design constraints

- Start with plain HTML, CSS, and JavaScript. No site frameworks, libraries, or build tools.
- Use JavaScript ES modules (`import` / `export`) when JavaScript is introduced.
- Keep the site responsive and accessible: semantic HTML, useful image alt text, real buttons for actions, and visible keyboard focus.
- Animate only `transform` and `opacity`; respect `prefers-reduced-motion`.
- Keep implementation as simple as possible while maintaining clean, reusable code.
- The owner must explicitly approve any Git commit or push. Never commit or push without that approval.

## Running locally

Use a simple static HTTP server; no build step is needed. In VS Code, the Live Server extension can serve the site; right-click an HTML page and choose **Open with Live Server**. Alternatively, if Python is installed, run `py -m http.server 8000` from the project folder, then open `http://localhost:8000`. JavaScript ES modules must be tested through a local server, not directly from a `file://` URL; browsers block module imports in that context.

## Collaboration and continuity

This README is the durable project and learning context for any AI assistant continuing the work. Read it and `CLAUDE.md` before making project changes. Keep this file up to date when the project state, learning preferences, or important decisions change.

Make practical progress feature by feature. Do not pause for approval after every small edit; pause at meaningful review points or when a decision belongs to the owner. Never assume approval of a plan or folder structure is approval to implement every planned feature at once.

## Learning path

1. **HTML and CSS foundations:** Build the pages with semantic structure, shared styles, color/font variables, responsive layouts, and keyboard focus.
2. **Project data and Work grid:** Keep project data in one module, render cards from it, and add filters using state, rendering, and event delegation.
3. **URL-driven case study:** Read a project ID from the query string and show a useful not-found state for unknown IDs.
4. **Visual interactions:** Add restrained hover effects, a glitch effect, and scroll reveals with `IntersectionObserver`; account for reduced motion.
5. **Page transitions:** Consider FLIP, the Web Animations API, and the History API after ordinary navigation works reliably.
6. **Contact and launch readiness:** Add validation, loading/success/error states, and a POST integration with a form service chosen by the owner. Add lazy-loaded images and assess accessibility, responsiveness, and performance.

Build the first version in vanilla technologies. Later, introduce TypeScript, React, Next.js, Three.js, or other tools when they are relevant; mastering every detail of vanilla development is not a prerequisite.

## Current status

- The proposed folder structure was approved. Current files are still at the project root for HTML, with styles in `css` and scripts/data in `js`.
- Level 1 is complete: the Home, Work, project case study, About, and Contact pages share a header, navigation, footer, design tokens, and responsive styles. The displayed portfolio name is temporarily "My Portfolio."
- Level 2 is complete. `work.html` loads project records from `js/projects.js`, renders cards with `js/work.js`, and provides All, Branding, and Software filters.
- Level 3 is complete. Each project card opens `project.html?id=<project-id>`, and `js/project.js` finds the matching record using `URLSearchParams`, renders the case study, and shows a clear not-found state for missing or unknown IDs. The owner has verified the expected behavior.
- Roadmap Step 1 is complete: the site is deployed on Vercel and available on a public link.
- Roadmap Step 2 is complete: `js/projects.js` includes richer per-project fields (`role`, `year`, `tools`, `problem`, `process`, `result`, `images`) for all projects, and `js/project.js` renders those details (with fallbacks) instead of the same generic case-study text. The portfolio currently features one project: MultiThreaded-HTTP-Server.
- Roadmap Step 3 is complete for the current scope: real copy has been added to the Home hero (`index.html`), About page (`about.html`), Work intro (`work.html`), and the MultiThreaded-HTTP-Server case-study data (including its image in the card/case-study visual). The Contact page still uses placeholder contact details and does not yet have a form (Step 5).
- Roadmap Step 4 is implemented and ready for browser review: one restrained hero glitch, hover/focus feedback, and IntersectionObserver scroll reveals are present. Only `transform` and `opacity` are animated, and all effects reduce to static content with `prefers-reduced-motion: reduce`.
- The project grid and case-study pages are generated from data rather than duplicated in HTML. Interactions (Step 4) and contact form submission (Step 5) are later steps.
- The Work page was initially opened from disk and its modules were blocked by the browser. The owner installed VS Code Live Server and confirmed the page works when served over HTTP. JavaScript ES modules must be tested through a local server, not `file://`.
- The skip link is intentionally visually moved above the viewport until it receives keyboard focus. After reloading, press `Tab` before clicking elsewhere to reveal it. Clicking empty space moves focus away, so the link stays hidden; this is expected behavior.
- The current breakpoint is `38rem`. At or below it, the logo and navigation stack vertically; the navigation links remain in a row where they fit and wrap onto another row if needed.
- No commits or pushes should be made without the owner's explicit approval.

## Current files

- `index.html` — Home page (hero and intro; placeholder copy until real content is provided).
- `css/styles.css` — shared design tokens, layout, and component styles (including case-study and image gallery styles).
- `work.html` — Work page with project filters, live count, and a dynamic grid mount point.
- `js/projects.js` — project records and per-project case-study fields (`role`, `year`, `tools`, `problem`, `process`, `result`, `images`).
- `js/work.js` — project card rendering, filter state, and case-study links.
- `js/motion.js` — scroll reveals and reduced-motion-aware motion setup.
- `project.html` — case-study page shell with a dynamic content mount.
- `js/project.js` — URL parameter lookup, dynamic case-study rendering, and not-found state.
- `about.html`, `contact.html` — supporting static pages (placeholder content; contact is a mailto link, not yet a form).
- `ROADMAP.md` — planned steps from live deployment through v1 and beyond.
- `CLAUDE.md` — assistant-specific project and collaboration instructions.
- `README.md` — project context, learning goals, current status, and next steps.

## Next practical step

**Roadmap Step 3: Real content** — continue or wrap up for the current scope (one project).

1. **Review the new copy** in Live Server: Home hero, Work intro, MultiThreaded-HTTP-Server case study (card thumbnail, case-study visual, details, and Problem/Process/Result), and About page sections. Adjust wording if anything doesn’t read the way you want.
2. **Decide what to do with [contact.html](D:/Talos/contact.html):** it still has placeholder text and `hello@example.com`. You can provide a real email/link and final copy now (part of content), or move to **Step 5** to build the full contact form (fields, validation, form service, loading/success/error states).
3. **Add more projects later** by appending records to `js/projects.js` (with `role`, `year`, `tools`, `problem`, `process`, `result`, `images`) when you have work to show.

After Step 3 is sufficiently complete for the pages you’ll show, the next build step is **Step 4 (motion)** per `ROADMAP.md`: hover/focus effects, scroll reveal, and glitch text on the hero — only `transform`/`opacity`, and all respecting `prefers-reduced-motion`. No commits or pushes without the owner's explicit approval.
