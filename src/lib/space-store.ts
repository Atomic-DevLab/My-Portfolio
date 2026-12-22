/*
  The wire between the site and the space behind it (src/components/space).
  A scene cut says where the camera should go, and the phone menu when it
  should step back; SpaceStage, if the space is running, does it. Neither
  knows how the other works, and nothing ever waits for the space: without
  it, a cut and the menu work the same.
*/

export type Flight = {
  path: string;
  /** Milliseconds, from now: how long the camera flies. */
  duration: number;
  /** When the next page's screens start to form. */
  gather: number;
};

/** One kind of news: `tell` it, and everyone who `hears` it knows. */
function wire<News>() {
  const listeners = new Set<(news: News) => void>();
  return {
    tell: (news: News) => listeners.forEach((listener) => listener(news)),
    hear(listener: (news: News) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const flights = wire<Flight>();
const steps = wire<boolean>();

export const flyTo = flights.tell;
export const onFlight = flights.hear;

/** The menu opened (true) or closed (false). */
export const stepBack = steps.tell;
export const onStepBack = steps.hear;
