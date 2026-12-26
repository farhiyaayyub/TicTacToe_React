import { MAX_FAILED_POLLS, POLL_INTERVAL_MS } from "../constants/game.js";
import { TEXT } from "../constants/text.js";
import { createToast } from "./toast.js";

// Calls load() every second and passes the data to onData, until the returned stop function runs.
// After a few failed calls in a row it shows one "connection lost" toast, and one when it is back.
export function startPolling(load, onData, setToast) {
  let isStopped = false;
  let failedPolls = 0;
  let timer = null;

  const tick = async () => {
    const result = await load();
    if (isStopped) {
      return;
    }
    if (result.ok) {
      if (failedPolls >= MAX_FAILED_POLLS) {
        setToast(createToast(TEXT.TOAST_CONNECTION_BACK));
      }
      failedPolls = 0;
      onData(result.data);
    } else {
      failedPolls += 1;
      if (failedPolls === MAX_FAILED_POLLS) {
        setToast(createToast(TEXT.TOAST_CONNECTION_LOST, "error"));
      }
    }
    timer = setTimeout(tick, POLL_INTERVAL_MS);
  };

  timer = setTimeout(tick, POLL_INTERVAL_MS);
  return () => {
    isStopped = true;
    clearTimeout(timer);
  };
}
