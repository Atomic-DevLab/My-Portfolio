import { Engine } from "./engine";
import type { FromSpace, ToSpace } from "./protocol";

/** Runs an engine from messages: in the worker, or on the page without one. */
export function createHost(reply: (message: FromSpace) => void) {
  let engine: Engine | null = null;
  return (message: ToSpace) => {
    if (message.type === "start") {
      try {
        engine = new Engine(message, reply);
      } catch (error) {
        reply({ type: "failed", reason: String(error) });
      }
      return;
    }
    engine?.receive(message);
  };
}
