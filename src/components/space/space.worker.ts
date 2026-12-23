import { createHost } from "./host";
import type { FromSpace, ToSpace } from "./protocol";

/*
  The space's own thread. A worker cannot be held up by the page: while
  React builds the next page, the camera keeps flying.
*/
const scope = self as unknown as {
  postMessage: (message: FromSpace) => void;
  onmessage: ((event: MessageEvent<ToSpace>) => void) | null;
};

const receive = createHost((message) => scope.postMessage(message));
scope.onmessage = (event) => receive(event.data);
