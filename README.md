# Muhammad Abdullah: Portfolio

This is my professional portfolio, presented as a dossier inside one continuous 3D space. It has a boot sequence, an archive of project files, a live chrome object for every page, and camera flights between pages. It shows Project Talos, a cyberpunk brand identity; Nexus, a multithreaded HTTP server written in C++; and the site itself. More brand identity projects are on the way.

## Status

The site is live at [talos-portfolio.vercel.app](https://talos-portfolio.vercel.app). Work happens on the `next` branch, and `main` is what is live. The first version, built in plain HTML, CSS and JavaScript, is preserved under the git tag `vanilla-v0`. Progress is tracked phase by phase in [docs/PLAN.md](docs/PLAN.md).

## Stack

- Next.js (App Router) with React and TypeScript
- Tailwind CSS v4
- Motion for animation
- Raw WebGL2 on a worker thread for the 3D space
- Vercel for hosting

## Running locally

You need the current LTS version of Node.js.

```
npm install
npm run dev
```

Then open http://localhost:3000.

The contact form sends email through [Resend](https://resend.com). Its settings are listed in [.env.example](.env.example). Without them, the form still works locally and prints each message in the terminal instead of sending it.

## Checks

```
npm run lint
npm run typecheck
npm run test
npm run build
```

Browser checks run against the production build. Start it with `npm run start`, then in a second terminal:

- `npm run verify`: accessibility, layout and design-restraint checks in a headless browser
- `npm run shots`: screenshots at 100%, 125% and 150% display scaling, saved in `.verify/shots/`
- `npm run film`: records a 1080p, 60 fps video of the site, saved in `.verify/film/`

All three use Edge or Chrome. Set `BROWSER_PATH` if neither is found.

## Documentation

- [docs/PLAN.md](docs/PLAN.md): the build plan, decision log, design rules and moodboard log
- [CLAUDE.md](CLAUDE.md): rules for AI assistants working on this repo
