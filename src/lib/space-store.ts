/*
  The wire between the site and the space behind it (src/components/space).
  A scene cut says where the camera should go, the phone menu when it should
  step back, and the archive which file is the current one; SpaceStage, if
  the space is running, does it. None of them knows how the others work, and
  nothing ever waits for the space: without it, they all work the same.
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
const files = wire<string>();
/** The archive's current file: the space may start after it was chosen. */
let file: string | null = null;

export const flyTo = flights.tell;
export const onFlight = flights.hear;

/** The menu opened (true) or closed (false). */
export const stepBack = steps.tell;
export const onStepBack = steps.hear;

/** The archive's current file changed: the path of its page. */
export function showFile(path: string) {
  file = path;
  files.tell(path);
}
export const onFile = files.hear;
export const currentFile = () => file;
