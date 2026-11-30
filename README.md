# Muhammad Abdullah: Portfolio

This is my professional portfolio, presented as a dossier inside a futuristic, game-like interface. It has a boot sequence, a HUD, an archive of project files, and cinematic scene transitions. It shows six brand identity projects in cyberpunk, futuristic and gaming styles, and Nexus, a multithreaded HTTP server written in C++.

## Status

The site is being rebuilt with a new stack on the `next` branch. The live site still runs the first version, built in plain HTML, CSS and JavaScript and preserved under the git tag `vanilla-v0`. Progress is tracked phase by phase in [docs/PLAN.md](docs/PLAN.md).

## Stack

- Next.js (App Router) with React and TypeScript
- Tailwind CSS v4
- Motion for animation
- React Three Fiber for 3D (planned)
- Vercel for hosting

## Running locally

You need the current LTS version of Node.js. These commands work once the app is scaffolded in Phase 1:

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Documentation

- [docs/PLAN.md](docs/PLAN.md): the build plan, decision log, design rules and moodboard log
- [CLAUDE.md](CLAUDE.md): rules for AI assistants working on this repo
