import { MAX_FAILED_POLLS, POLL_INTERVAL_MS } from "../constants/game.js";
import { TEXT } from "../constants/text.js";
import { createToast } from "./toast.js";

// Runs tick() every second until the returned stop function runs, like the Poller of the vanilla app.
// When tick() throws a few times in a row it shows one "connection lost" toast, and one when it is back.
export function startPolling(tick, setToast) {
  let isStopped = false;
  let failedPolls = 0;
  let timer = null;

  const run = async () => {
    try {
      await tick();
      if (failedPolls >= MAX_FAILED_POLLS && !isStopped) {
        setToast(createToast(TEXT.TOAST_CONNECTION_BACK));
      }
      failedPolls = 0;
    } catch {
      failedPolls += 1;
      if (failedPolls === MAX_FAILED_POLLS && !isStopped) {
        setToast(createToast(TEXT.TOAST_CONNECTION_LOST, "error"));
      }
    }
    if (!isStopped) {
      timer = setTimeout(run, POLL_INTERVAL_MS);
    }
  };

  timer = setTimeout(run, POLL_INTERVAL_MS);
  return () => {
    isStopped = true;
    clearTimeout(timer);
  };
}
