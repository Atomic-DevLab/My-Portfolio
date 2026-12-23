// What every part of the checks shares: the address, the pages and the
// window shapes.
export const BASE = process.env.VERIFY_URL ?? "http://localhost:3000";

export const ROUTES = [
  "/",
  "/work",
  "/work/nexus",
  "/work/the-dossier",
  "/work/project-talos",
  "/about",
  "/contact",
  "/lab",
  "/work/fake",
  "/nope",
];

/** Two phones, a tablet, a small laptop, and the owner's screen at 125%. */
export const LAYOUTS = {
  320: { width: 320, height: 780, mobile: true, scale: 3 },
  360: { width: 360, height: 780, mobile: true, scale: 3 },
  768: { width: 768, height: 1024, mobile: true, scale: 2 },
  1024: { width: 1024, height: 700, mobile: false, scale: 1 },
  1536: { width: 1536, height: 864, mobile: false, scale: 1.25 },
};

/** Headless browsers run behind the choreography's times, several at once
 *  most of all: every timed check allows for this much, in ms. */
export const MARGIN = 900;

export const MENU = "dialog#site-menu";
export const MENU_BUTTON = '[aria-controls="site-menu"]';

export const resize = (page, { width, height, ...rest }) =>
  page.viewport(width, height, rest);

/** Asks for reduced motion, or stops asking. */
export const reduceMotion = (page, on = true) =>
  page.send("Emulation.setEmulatedMedia", {
    features: on ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [],
  });

/** Collects the page's exceptions and console errors, from now on. */
export function errors(page) {
  let found = [];
  page.on("Runtime.exceptionThrown", ({ exceptionDetails }) =>
    found.push(
      exceptionDetails.exception?.description ?? exceptionDetails.text,
    ),
  );
  page.on("Runtime.consoleAPICalled", ({ type, args }) => {
    if (type === "error")
      found.push(args.map((arg) => arg.value ?? arg.description).join(" "));
  });
  return () => {
    const taken = found.map((text) => String(text).slice(0, 200));
    found = [];
    return taken;
  };
}

/** Ends the page's birth at once: it is looked at as it rests. */
export const FORM = `(() => {
  for (const animation of document.getAnimations()) {
    const { iterations } = animation.effect?.getTiming() ?? {};
    // Not the ones that follow the scroll: they have no end to go to.
    if (iterations !== Infinity && animation.timeline === document.timeline) animation.finish();
  }
})()`;
