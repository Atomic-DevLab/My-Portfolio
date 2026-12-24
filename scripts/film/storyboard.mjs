/*
  The film's storyboard: what a visitor does, second by second. The site
  answers as it always does; nothing here draws anything.
*/

/** 1536 x 864 at 125%: exactly 1920 x 1080 pixels, a common laptop. */
export const PICTURE = {
  width: 1536,
  height: 864,
  scale: 1.25,
  /** When the film plays: ten past ten in the evening, in Pakistan. */
  epoch: Date.UTC(2026, 11, 24, 17, 9, 10),
};

/** A hand's movement, or a calm camera's: no start and no stop is seen. */
const calm = (u) => u * u * u * (u * (u * 6 - 15) + 10);
/** A page's: a browser scrolls by whole pixels, so it never creeps. */
const glide = (u) => (1 - Math.cos(Math.PI * u)) / 2;
const mix = (a, b, u) => a + (b - a) * u;

export async function play(film) {
  const { page, pointer } = film;
  const { width, height } = PICTURE;
  /** Where the hand is, without its small drift. */
  const hand = { x: width * 0.42, y: height * 0.46 };

  /** Where something is in the window now. */
  const find = (selector, part = 0.5) =>
    page.eval(`(() => {
      const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
      const box = all.find((one) => one.checkVisibility()).getBoundingClientRect();
      return { x: box.x + box.width * ${part}, y: box.y + box.height / 2 };
    })()`);
  /** How far to scroll until something stands at `at` of the window. */
  const reach = (selector, at = 0.2) =>
    page.eval(`(() => {
      const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
      const one = all.find((one) => one.checkVisibility());
      let top = 0;
      for (let el = one; el; el = el.offsetParent) top += el.offsetTop;
      const end = document.documentElement.scrollHeight - innerHeight;
      return Math.max(0, Math.min(end, top - innerHeight * ${at}));
    })()`);

  const bottom = () =>
    page.eval("document.documentElement.scrollHeight - innerHeight");

  /** `seconds` in which the hand goes somewhere, straight or in a curve
   *  towards `via`, and the page scrolls. */
  async function act(seconds, { to, via, scroll } = {}) {
    const from = { ...hand };
    const point = (one) => ({ x: one.x ?? one[0], y: one.y ?? one[1] });
    const goal = to ? point(to) : from;
    const bend = via
      ? point(via)
      : { x: (from.x + goal.x) / 2, y: (from.y + goal.y) / 2 };
    const start = scroll === undefined ? 0 : await page.eval("scrollY");
    await film.run(seconds, (u, time) => {
      const go = calm(u);
      const along = (axis) =>
        mix(
          mix(from[axis], bend[axis], go),
          mix(bend[axis], goal[axis], go),
          go,
        );
      hand.x = along("x");
      hand.y = along("y");
      // A hand is never quite still, and the room answers to it.
      pointer.x = hand.x + Math.sin(time * 0.9) * 5;
      pointer.y = hand.y + Math.sin(time * 1.3 + 1) * 3;
      if (scroll !== undefined) film.scrollTo(mix(start, scroll, glide(u)));
    });
  }
  const at = (x, y) => [width * x, height * y];
  /** To a link, and through it. The flight belongs to the site. */
  async function follow(selector, seconds, { part, land = at(0.6, 0.5) } = {}) {
    await act(seconds, { to: await find(selector, part) });
    await film.press();
    film.released();
    await act(0.5);
    await act(3.3, { to: land });
  }

  // 1. The intro, and the page it opens on.
  await film.run(5.2);
  pointer.on = true;
  await act(1.7, { to: at(0.66, 0.4) });
  await act(1.6, { to: at(0.34, 0.56) });

  // 2. Down the home page.
  await act(2, {
    to: at(0.4, 0.62),
    scroll: await reach("#what-i-do", 0.16),
  });
  await act(0.7);
  await act(3.4, {
    to: at(0.3, 0.6),
    scroll: await reach("#selected-files", 0.12),
  });
  await act(1.5, { to: at(0.82, 0.55) });

  // 3. The archive: every file's object, live.
  await follow('header a[href="/work"]', 0.9, { land: at(0.62, 0.62) });
  await act(0.7, { to: await find('main a[href="/work/nexus"]', 0.7) });
  await act(1.9);
  await act(0.45, { to: await find('main a[href="/work/the-dossier"]', 0.7) });
  await act(1.7);
  // Around the rows between, not over them.
  await act(1, {
    to: await find('main a[href="/work/project-talos"]', 0.6),
    via: at(0.95, 0.61),
  });
  await act(1.5);

  // 4. Project Talos.
  await follow('main a[href="/work/project-talos"]', 0.2, {
    part: 0.6,
    land: at(0.8, 0.36),
  });
  await act(1, { to: at(0.56, 0.6) });
  await act(2.2, {
    scroll: await reach("main figure", 0.17),
    to: at(0.3, 0.45),
  });
  await act(1.5, { to: at(0.74, 0.4) });
  await act(2.6, { scroll: await bottom(), to: at(0.45, 0.62) });

  // 5. Nexus.
  await follow('main a[href="/work/nexus"]', 0.6, {
    part: 0.4,
    land: at(0.78, 0.66),
  });
  await act(1.1, { to: at(0.9, 0.4) });
  await act(4.4, { scroll: await reach("main pre", 0.32), to: at(0.6, 0.5) });
  await act(0.3);

  // 6. About, 7. Contact.
  await follow('header a[href="/about"]', 0.8, { land: at(0.5, 0.7) });
  await act(1.8, { to: at(0.92, 0.42) });
  await follow('header a[href="/contact"]', 0.8, { land: at(0.55, 0.35) });
  await act(1.8, { to: at(0.85, 0.6) });

  // 8. And home, to the name.
  await follow('header a[href="/"]', 0.9, { land: at(0.62, 0.42) });
  await act(2.4, { to: at(0.48, 0.5) });
}
