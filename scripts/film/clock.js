/*
  The film's clock (record.mjs). It runs in the page before any of its own
  code, and takes the place of everything a page can tell the time with:
  timers, animation frames, dates, and the position of every CSS and Web
  animation. Time then stands still, and only moves when the recorder says
  so, by exactly one film frame. However long a picture takes to draw or to
  save, the next one shows the page 1/60 of a second later. So nothing in a
  film can stutter, and nothing in it is faked: it is the site itself.

  FILM_EPOCH is replaced by the date and time the film plays at.
*/
(() => {
  if (window !== window.top) return;
  const real = {
    frame: window.requestAnimationFrame.bind(window),
    later: window.setTimeout.bind(window),
    clear: window.clearTimeout.bind(window),
    fetch: window.fetch.bind(window),
    Date: window.Date,
  };
  /** The film's time, in ms since the page was opened. */
  let now = 0;

  /* --- What tells the time ---------------------------------------------- */
  performance.now = () => now;
  const today = () => Math.floor(FILM_EPOCH + now);
  window.Date = class extends real.Date {
    constructor(...given) {
      if (given.length) super(...given);
      else super(today());
    }
    static now() {
      return today();
    }
  };

  /* --- What waits for a time -------------------------------------------- */
  const timers = new Map();
  let nextId = 1e7;
  const fire = (id) => {
    const timer = timers.get(id);
    if (!timer || timer.at > now) return;
    if (timer.every === undefined) timers.delete(id);
    else timer.at += Math.max(1, timer.every);
    try {
      timer.run(...timer.given);
    } catch (error) {
      console.error(error);
    }
  };
  const wait = (run, ms, given, repeat) => {
    const id = nextId++;
    const pause = Math.max(0, Number(ms) || 0);
    timers.set(id, {
      run,
      given,
      at: now + pause,
      every: repeat ? pause : undefined,
    });
    // "As soon as you can" is not a time: the film need not move on for it.
    if (pause < 1) real.later(() => fire(id));
    return id;
  };
  window.setTimeout = (run, ms, ...given) => wait(run, ms, given, false);
  window.setInterval = (run, ms, ...given) => wait(run, ms, given, true);
  window.clearTimeout = window.clearInterval = (id) => {
    if (!timers.delete(id)) real.clear(id);
  };
  window.requestIdleCallback = (run) =>
    wait(() => run({ didTimeout: false, timeRemaining: () => 10 }), 0, []);
  window.cancelIdleCallback = window.clearTimeout;

  let frames = new Map();
  window.requestAnimationFrame = (run) => {
    const id = nextId++;
    frames.set(id, run);
    return id;
  };
  window.cancelAnimationFrame = (id) => void frames.delete(id);

  /* --- Animations -------------------------------------------------------- */
  /** When each one started, in the film's time. */
  const started = new WeakMap();

  /** Puts every animation where it is at this moment of the film. The ones
   *  that follow the scroll are left to it. */
  function place() {
    for (const animation of document.getAnimations()) {
      if (animation.timeline !== document.timeline) continue;
      if (animation.playState === "finished") continue;
      let start = started.get(animation);
      if (start === undefined) {
        // Paused by the site itself: not ours to move.
        if (animation.playState === "paused") continue;
        // The intro's mark flies on the intro's own time (intro-script.ts).
        const mark = animation.effect?.target?.closest?.("[data-intro-mark]");
        start = mark && !(animation instanceof CSSAnimation) ? 0 : now;
        started.set(animation, start);
        animation.pause();
      }
      const end = animation.effect?.getComputedTiming().endTime ?? 0;
      const at = now - start;
      // Finishing it, not just stopping at its end: the site may listen.
      if (at >= end) animation.finish();
      else animation.currentTime = at;
    }
  }

  /* --- Loading: the film waits for it ------------------------------------ */
  let loading = 0;
  window.fetch = async (...given) => {
    loading += 1;
    try {
      const answer = await real.fetch(...given);
      const copy = answer.clone();
      loading += 1;
      void copy
        .arrayBuffer()
        .catch(() => {})
        .finally(() => (loading -= 1));
      return answer;
    } finally {
      loading -= 1;
    }
  };
  const missing = () =>
    [...document.images].some((image) => {
      if (image.complete || !image.checkVisibility()) return false;
      const box = image.getBoundingClientRect();
      return box.width > 0 && box.bottom > -400 && box.top < innerHeight + 400;
    });

  /* --- One film frame ----------------------------------------------------- */
  const drawn = () => new Promise((done) => real.frame(done));
  const breath = () => new Promise((done) => real.later(done));

  function move(ms) {
    const until = now + ms;
    for (;;) {
      let next;
      for (const [id, timer] of timers)
        if (timer.at <= until && (!next || timer.at < next[1].at))
          next = [id, timer];
      if (!next) break;
      now = Math.max(now, next[1].at);
      fire(next[0]);
    }
    now = until;
    const due = frames;
    frames = new Map();
    for (const run of due.values()) {
      try {
        run(now);
      } catch (error) {
        console.error(error);
      }
    }
    place();
  }

  /** What the site did about it in the meantime starts now, from its
   *  beginning; then the picture is drawn. */
  async function settle() {
    await drawn();
    await breath();
    place();
    await drawn();
    await breath();
    place();
    await drawn();
  }

  window.film = {
    /** Moves the film on by `ms`, with the page scrolled to `y`. */
    async step(ms, y) {
      if (y !== undefined && Math.abs(scrollY - y) > 0.01) {
        scrollTo({ top: y, behavior: "instant" });
        await drawn();
      }
      await new Promise((done) =>
        real.frame(() => {
          move(ms);
          done();
        }),
      );
      await settle();
      return window.film.state();
    },
    /**
     * One picture of a film that directs its own shots (song.mjs). `moments`
     * are the times its shutter sees, each `ms` after the one before, with
     * the space's camera at that moment (src/components/space/film.ts).
     */
    async shoot({ moments, y, words }) {
      if (y !== undefined && Math.abs(scrollY - y) > 0.01) {
        scrollTo({ top: y, behavior: "instant" });
        await drawn();
      }
      const { style } = document.documentElement;
      style.setProperty("--film-words", String(words ?? 1));
      await new Promise((done) =>
        real.frame(() => {
          moments.forEach(({ ms, shot }, i) => {
            window.spaceShot = shot ?? null;
            // Never a long step: the site's springs would feel it.
            const steps = Math.max(1, Math.ceil(ms / 12));
            for (let k = 0; k < steps; k++) move(ms / steps);
            window.filmExpose?.(i, moments.length);
          });
          done();
        }),
      );
      await settle();
      return window.film.state();
    },
    settle,
    state: () => ({
      now,
      loading: loading > 0 || missing() || document.readyState !== "complete",
      space: document.documentElement.dataset.space === "on",
      errors: window.film.errors,
    }),
    errors: [],
  };
  addEventListener("error", (event) => window.film.errors.push(event.message));

  // From the first paint until the recorder takes over, time stands still.
  (function hold() {
    if (now === 0) {
      place();
      real.frame(hold);
    }
  })();
})();
